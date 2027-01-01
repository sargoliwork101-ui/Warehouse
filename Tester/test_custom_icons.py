# -*- coding: utf-8 -*-
"""آیکون‌های SVG سفارشی: sanitizer، API ادمین و بستهٔ آفلاین."""
import io
import json
import os
import shutil
import subprocess
import sys
import unittest
from pathlib import Path

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = Path(HERE).resolve().parent
sys.path.insert(0, HERE)
sys.path.insert(0, str(ROOT))

try:
    from test_integration_flows import FlowBase, DEPS_OK
    from fake_mysql import FakeConnection, create_schema
    from server.core import db_migrations
    from server.core.auth_utils import hash_password
    DEPS_OK = True
except Exception:  # pragma: no cover - محیط بدون وابستگی
    FlowBase = object
    DEPS_OK = False


SAFE_SVG = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M3 3L21 21" /></svg>'''
UNSAFE_SVG = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" onload="alert(1)">
<script>alert(1)</script><image href="https://example.invalid/x.png" />
<g transform="translate(1 2)"><path d="M2 2L20 20" onclick="alert(1)" /></g>
</svg>'''


class CustomIconSanitizerTest(unittest.TestCase):
    def test_safe_shapes_remain_and_active_content_is_removed(self):
        from server.core.custom_icons import sanitize_svg
        svg, shape = sanitize_svg(UNSAFE_SVG)
        self.assertIn('<path', svg)
        self.assertIn('currentColor', svg)
        self.assertNotIn('<script', svg)
        self.assertNotIn('<image', svg)
        self.assertNotIn('onload', svg)
        self.assertNotIn('onclick', svg)
        self.assertNotIn('href', svg)
        self.assertNotIn('https://', svg)
        self.assertTrue(shape.get('nodes'))

    def test_doctype_and_non_svg_are_rejected(self):
        from server.core.custom_icons import sanitize_svg
        attacks = (
            '<!DOCTYPE svg [<!ENTITY xxe SYSTEM "file:///etc/passwd">]>' + SAFE_SVG,
            '<html><script>alert(1)</script></html>',
        )
        for raw in attacks:
            with self.subTest(raw=raw[:30]):
                with self.assertRaises(ValueError):
                    sanitize_svg(raw)

    def test_custom_reference_is_strict(self):
        from server.core.custom_icons import icon_id_from_ref
        self.assertEqual(icon_id_from_ref('custom:' + 'a' * 32), 'a' * 32)
        for value in ('a' * 32, 'custom:../x', 'custom:' + 'A' * 32, 'custom:abc'):
            with self.subTest(value=value):
                with self.assertRaises(ValueError):
                    icon_id_from_ref(value)


@unittest.skipIf(not DEPS_OK, 'Flask یا mysql-connector نصب نیست')
class CustomIconApiTest(FlowBase):
    def upload(self, raw=SAFE_SVG, filename='custom.svg'):
        if isinstance(raw, str):
            raw = raw.encode('utf-8')
        return self.client.post(
            '/api/icons/upload',
            data={'file': (io.BytesIO(raw), filename)},
            headers=self.headers,
            content_type='multipart/form-data',
        )

    def test_admin_can_upload_list_and_delete_custom_svg(self):
        response = self.upload()
        self.assertEqual(response.status_code, 200, response.get_json())
        icon = response.get_json()['icon']
        self.assertTrue(icon['name'].startswith('custom:'))
        self.assertTrue(icon['shape']['nodes'])
        listed = self.get('/api/icons')
        self.assertEqual(listed.status_code, 200, listed.get_json())
        self.assertEqual(len(listed.get_json()), 1)
        self.assertEqual(listed.get_json()[0]['id'], icon['id'])
        deleted = self.client.delete(f"/api/icons/{icon['id']}", headers=self.headers)
        self.assertEqual(deleted.status_code, 200, deleted.get_json())
        self.assertEqual(self.get('/api/icons').get_json(), [])

    def test_upload_sanitizes_before_storage(self):
        response = self.upload(UNSAFE_SVG)
        self.assertEqual(response.status_code, 200, response.get_json())
        icon_id = response.get_json()['icon']['id']
        stored = self.db.raw.execute(
            'SELECT svg_text FROM custom_icons WHERE id=?', (icon_id,)
        ).fetchone()[0]
        self.assertNotIn('<script', stored)
        self.assertNotIn('onload', stored)
        self.assertNotIn('onclick', stored)
        self.assertNotIn('https://', stored)
        self.assertIn('<path', stored)

    def test_invalid_and_oversized_uploads_are_rejected(self):
        from server.core.custom_icons import MAX_SVG_BYTES
        invalid = self.upload('<html></html>', 'not-svg.svg')
        self.assertEqual(invalid.status_code, 400, invalid.get_json())
        oversized = self.upload(SAFE_SVG.encode() + b' ' * (MAX_SVG_BYTES + 1), 'large.svg')
        self.assertEqual(oversized.status_code, 413, oversized.get_json())
        self.assertEqual(self.db.raw.execute('SELECT COUNT(*) FROM custom_icons').fetchone()[0], 0)

    def test_non_admin_cannot_upload_or_delete(self):
        icon = self.upload().get_json()['icon']
        self.db.raw.execute(
            "INSERT INTO users (username, password, role, full_name, permissions) VALUES (?, ?, ?, ?, ?)",
            ('operator', hash_password('secret'), 'operator', 'اپراتور', '{}'),
        )
        self.db.commit()
        login = self.client.post('/api/login', json={'username': 'operator', 'password': 'secret'})
        self.assertEqual(login.status_code, 200, login.get_json())
        headers = {'Authorization': f"Bearer {login.get_json()['token']}"}
        forbidden_upload = self.client.post(
            '/api/icons/upload', data={'file': (io.BytesIO(SAFE_SVG.encode()), 'other.svg')},
            headers=headers, content_type='multipart/form-data',
        )
        self.assertEqual(forbidden_upload.status_code, 403, forbidden_upload.get_json())
        forbidden_delete = self.client.delete(f"/api/icons/{icon['id']}", headers=headers)
        self.assertEqual(forbidden_delete.status_code, 403, forbidden_delete.get_json())
        self.assertEqual(self.db.raw.execute('SELECT COUNT(*) FROM custom_icons').fetchone()[0], 1)

    def test_delete_rejects_icon_still_used_by_configuration(self):
        icon = self.upload().get_json()['icon']
        config = self.get('/api/settings/config').get_json()
        category = next(key for key in config if key != 'General')
        config[category]['icon'] = icon['name']
        saved = self.post('/api/settings/config', config)
        self.assertEqual(saved.status_code, 200, saved.get_json())
        deleted = self.client.delete(f"/api/icons/{icon['id']}", headers=self.headers)
        self.assertEqual(deleted.status_code, 409, deleted.get_json())
        self.assertEqual(self.db.raw.execute('SELECT COUNT(*) FROM custom_icons').fetchone()[0], 1)


class CustomIconMigrationTest(unittest.TestCase):
    def test_migration_is_registered_and_idempotent(self):
        from server.core import db_migrations
        self.assertIn('016_custom_icons', [name for name, _fn in db_migrations.MIGRATIONS])
        db = FakeConnection()
        try:
            create_schema(db)
            db_migrations._migration_016_custom_icons(db, is_mysql=False)
            db_migrations._migration_016_custom_icons(db, is_mysql=False)
            tables = {row[0] for row in db.raw.execute(
                "SELECT name FROM sqlite_master WHERE type='table'")}
            self.assertIn('custom_icons', tables)
        finally:
            db.close()


class CustomIconAssetTest(unittest.TestCase):
    def test_custom_icon_module_is_loaded_and_packaged_offline(self):
        index = (ROOT / 'index.html').read_text(encoding='utf-8')
        assets = (ROOT / 'requirements' / 'offline-assets.txt').read_text(encoding='utf-8')
        self.assertIn('/static/js/core/custom-icons.js', index)
        self.assertIn('static/compiled/core/custom-icons.js', assets)
        self.assertTrue((ROOT / 'static' / 'compiled' / 'core' / 'custom-icons.js').is_file())

    def test_picker_and_shared_renderer_have_custom_svg_paths(self):
        picker = (ROOT / 'static' / 'js' / 'admin' / 'icon-picker.jsx').read_text(encoding='utf-8')
        renderer = (ROOT / 'static' / 'js' / 'core' / 'icon-svg.jsx').read_text(encoding='utf-8')
        catalog = (ROOT / 'static' / 'js' / 'core' / 'icon-catalog.js').read_text(encoding='utf-8')
        self.assertIn('data-icon-upload', picker)
        self.assertIn('CustomIcons', picker)
        self.assertIn('CustomIcons', renderer)
        self.assertIn('CustomIcons', catalog)


@unittest.skipIf(shutil.which('node') is None, 'Node.js نصب نیست')
class CustomIconFrontendRuntimeTest(unittest.TestCase):
    def test_print_renderer_and_admin_controls(self):
        script = r"""
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const ROOT = process.argv[1];
const id = 'a'.repeat(32);
const ref = 'custom:' + id;
const icon = { id, name: ref, label: 'نشان تست', svg: '<svg/>', shape: {
  viewBox: '0 0 24 24', nodes: [{ tag: 'path', attrs: { d: 'M3 3L21 21' }, children: [] }],
} };
const window = { lucide: { icons: {} }, IconSymbols: {}, IconSymbolWords: {}, IconFieldMap: [], IconCategoryMap: [] };
const ctx = { window, console, setTimeout, clearTimeout,
  fetchAPI: async () => ({ ok: true, data: [icon], status: 200 }),
  sessionStorage: { removeItem() {} } };
vm.createContext(ctx);
for (const file of ['static/js/core/custom-icons.js', 'static/js/core/icon-catalog.js']) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, file), 'utf8'), ctx);
}
const createElement = (type, props, ...children) => ({ type, props: props || {}, children });
ctx.React = {
  createElement,
  useState: initial => [initial, () => {}],
  useEffect: () => {}, useMemo: fn => fn(), useRef: value => ({ current: value }),
};
const flatten = (node, out = []) => {
  if (node === null || node === undefined || typeof node === 'boolean') return out;
  if (Array.isArray(node)) { node.forEach(item => flatten(item, out)); return out; }
  if (typeof node !== 'object') return out;
  out.push(node); flatten(node.children, out); return out;
};
(async () => {
  await window.CustomIcons.load();
  const markup = window.IconCatalog.svgMarkup(ref, 12);
  if (!markup.includes('<path') || /script|href|https:/i.test(markup)) throw new Error('print SVG is not safe');
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'static/compiled/core/icon-svg.js'), 'utf8'), ctx);
  const rendered = flatten(window.IconSvg({ name: ref, className: 'icon' }));
  if (!rendered.some(node => node.type === 'svg' && node.props['data-custom-icon'] === 'true')
      || !rendered.some(node => node.type === 'path')) throw new Error('React custom renderer failed');
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'static/compiled/admin/icon-picker.js'), 'utf8'), ctx);
  const renderPicker = canManage => flatten(window.IconPicker({
    open: true, current: '', canManage, onSelect() {}, onClose() {},
  }));
  const operator = renderPicker(false);
  if (!operator.some(node => node.props && node.props['data-custom-icon-option'] === id)) throw new Error('custom icon missing from picker');
  if (operator.some(node => node.props && (node.props['data-icon-upload'] || node.props['data-icon-delete']))) throw new Error('operator sees management controls');
  const admin = renderPicker(true);
  if (!admin.some(node => node.props && node.props['data-icon-upload'])
      || !admin.some(node => node.props && node.props['data-icon-delete'])) throw new Error('admin controls missing');
  console.log(JSON.stringify({ print: true, react: true, operator: true, admin: true }));
})().catch(error => { console.error(error.stack || error); process.exit(1); });
"""
        result = subprocess.run(
            ['node', '-e', script, str(ROOT)], capture_output=True, text=True,
            cwd=str(ROOT), timeout=180,
        )
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertIn('"print":true', result.stdout)


if __name__ == '__main__':
    unittest.main()
