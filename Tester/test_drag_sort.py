# -*- coding: utf-8 -*-
"""
@file  Tester/test_drag_sort.py
@brief ۰.۱۹۶ — ماژول مشترک کشیدن و جابه‌جا کردن (core/drag-sort.js) و استفادهٔ همهٔ فهرست‌ها از آن

سه چیز آزموده می‌شود:
  ۱) منطق خالص بازچینی (`moveItem`) و جهت راست‌به‌چپ (`passedMiddle`) با اجرای واقعی Node.
  ۲) ساختار ماژول: استایل جای‌خالی خط‌چین، پراپ‌های درگ، نام‌گذاری کلاس‌ها.
  ۳) اینکه هیچ فهرستی هندلر خصوصی و قدیمی برای خودش نمانده و همه از `window.DragSort` می‌خوانند.
"""
import json
import os
import shutil
import subprocess
import unittest
from pathlib import Path

ROOT = Path(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MODULE = ROOT / 'static' / 'js' / 'core' / 'drag-sort.js'
INDEX = ROOT / 'index.html'
ASSETS = ROOT / 'requirements' / 'offline-assets.txt'

CONSUMERS = {
    'admin/warehouses.js': ['locationDrag.props', 'DragSort.moveItem'],
    'admin/logic.js': ['categoryDrag', 'itemDrag', 'cardDrag'],
    'admin/page.jsx': ['dragCategoryProps', 'dragCardProps', 'dragItemProps'],
    'projects/logic.js': ['bomDragProps'],
    'projects/bom.js': ['bomDragProps'],
}


def read(relative: str) -> str:
    return (ROOT / 'static' / 'js' / relative).read_text(encoding='utf-8')


def node_available() -> bool:
    return shutil.which('node') is not None


def run_module(script_body: str) -> dict:
    """ماژول را در Node با حداقل شبیه‌سازی مرورگر اجرا و نتیجهٔ خواسته‌شده را برمی‌گرداند."""
    harness = """
const document = {
  documentElement: { dir: 'rtl' },
  body: { dir: 'rtl' },
  getElementById: () => null,
  createElement: () => ({ id: '', textContent: '' }),
  head: { appendChild: () => {} },
};
const React = { useRef: (v) => ({ current: v }), useState: (v) => [v, () => {}] };
const window = { React };
const module_ = { exports: {} };
""" + MODULE.read_text(encoding='utf-8') + """
const DragSort = window.DragSort;
""" + script_body
    result = subprocess.run(['node', '-e', harness], capture_output=True, text=True, timeout=60)
    if result.returncode != 0:
        raise AssertionError(result.stderr.strip()[:600])
    return json.loads(result.stdout.strip().splitlines()[-1])


class DragSortModuleTest(unittest.TestCase):
    def test_module_file_exists_with_expected_api(self):
        source = MODULE.read_text(encoding='utf-8')
        for part in ('moveItem', 'useSortable', 'ensureStyles'):
            self.assertIn(part, source)
        self.assertIn('window.DragSort', source)

    def test_dragged_item_looks_like_a_dashed_placeholder(self):
        """جای فرود باید روشن باشد: قلمِ کشیده‌شده خط‌چین و بقیه با قلم‌گیری نازک."""
        source = MODULE.read_text(encoding='utf-8')
        self.assertIn('drag-sort-dragging', source)
        self.assertIn('dashed', source)
        self.assertIn('drag-sort-over', source)
        self.assertIn('drag-sort-item', source)

    def test_module_is_loaded_before_consumers_and_offline(self):
        html = INDEX.read_text(encoding='utf-8')
        self.assertIn('/static/js/core/drag-sort.js', html)
        self.assertLess(html.index('core/drag-sort.js'), html.index('admin/warehouses.js'))
        self.assertLess(html.index('core/drag-sort.js'), html.index('projects/bom.js'))
        self.assertIn('static/compiled/core/drag-sort.js', ASSETS.read_text(encoding='utf-8'))

    def test_every_list_uses_the_shared_module(self):
        for relative, needles in CONSUMERS.items():
            source = read(relative)
            for needle in needles:
                self.assertIn(needle, source, f'{relative} باید از ماژول مشترک استفاده کند')

    def test_old_private_handlers_are_gone(self):
        """هیچ فهرستی نباید هندلر خصوصی قدیمی داشته باشد؛ وگرنه رفتارها دوباره جدا می‌شوند."""
        forbidden = {
            'admin/warehouses.js': ['dragFrom.current', 'drag-item-active'],
            'admin/logic.js': ['handleItemDragStart', 'handleCardDragEnter', 'dragItemIdx'],
            'projects/logic.js': ['const onDrop = (e, index)'],
        }
        for relative, needles in forbidden.items():
            source = read(relative)
            for needle in needles:
                self.assertNotIn(needle, source, f'{relative} نباید «{needle}» قدیمی را داشته باشد')


@unittest.skipUnless(node_available(), 'Node.js نصب نیست؛ آزمون اجرای واقعی ماژول رد شد.')
class DragSortRuntimeTest(unittest.TestCase):
    def test_move_item_reorders_without_mutating(self):
        out = run_module("""
const source = [1, 2, 3, 4];
const moved = DragSort.moveItem(source, 0, 2);
console.log(JSON.stringify({moved, source}));
""")
        self.assertEqual(out['moved'], [2, 3, 1, 4])
        self.assertEqual(out['source'], [1, 2, 3, 4], 'فهرست ورودی نباید تغییر کند')

    def test_move_item_ignores_bad_indexes(self):
        out = run_module("""
const rows = ['a', 'b', 'c'];
console.log(JSON.stringify({
  same: DragSort.moveItem(rows, 1, 1),
  negative: DragSort.moveItem(rows, -1, 2),
  beyond: DragSort.moveItem(rows, 0, 9),
  notList: DragSort.moveItem(null, 0, 1),
}));
""")
        self.assertEqual(out['same'], ['a', 'b', 'c'])
        self.assertEqual(out['negative'], ['a', 'b', 'c'])
        self.assertEqual(out['beyond'], ['a', 'b', 'c'])
        self.assertEqual(out['notList'], [])

    def test_chip_axis_follows_right_to_left_direction(self):
        """در چیپ‌های افقی راست‌به‌چپ، عبور از نیمهٔ چپ یعنی «بعدی» و در عمودی نیمهٔ پایین."""
        out = run_module("""
const chip = { getBoundingClientRect: () => ({ left: 100, width: 80, top: 10, height: 30 }) };
const row = { getBoundingClientRect: () => ({ left: 100, width: 400, top: 10, height: 30 }) };
const column = { getBoundingClientRect: () => ({ left: 100, width: 100, top: 10, height: 200 }) };
console.log(JSON.stringify({
  chipLeftHalf: DragSort.passedMiddle({ clientX: 120, clientY: 20 }, chip),
  chipRightHalf: DragSort.passedMiddle({ clientX: 170, clientY: 20 }, chip),
  rowLeftHalf: DragSort.passedMiddle({ clientX: 150, clientY: 20 }, row),
  rowUnderMiddle: DragSort.passedMiddle({ clientX: 120, clientY: 160 }, column),
  rowAboveMiddle: DragSort.passedMiddle({ clientX: 120, clientY: 20 }, column),
}));
""")
        self.assertTrue(out['chipLeftHalf'], 'نیمهٔ چپ چیپ در RTL یعنی جای بعدی')
        self.assertFalse(out['chipRightHalf'])
        self.assertTrue(out['rowLeftHalf'], 'در ردیف افقی بلند، سمت چپ یعنی بعدی')
        self.assertTrue(out['rowUnderMiddle'], 'در عمودی، پایین‌تر از وسط یعنی بعدی')
        self.assertFalse(out['rowAboveMiddle'], 'بالاتر از وسط یعنی هنوز جابه‌جا نشو')

    def test_dragging_props_are_attached_per_item(self):
        out = run_module("""
const list = { props: null };
const fakeReact = { useRef: () => ({ current: -1 }), useState: () => [-1, () => {}] };
const sortable = DragSort.useSortable({ onMove: () => {}, onEnd: () => {} });
const props = sortable.props(2, 'chip');
console.log(JSON.stringify({
  draggable: props.draggable,
  hasHandlers: ['onDragStart', 'onDragEnter', 'onDragOver', 'onDrop', 'onDragEnd'].every(k => typeof props[k] === 'function'),
  className: props.className,
  listClass: sortable.listClassName('wrap'),
}));
""")
        self.assertTrue(out['draggable'])
        self.assertTrue(out['hasHandlers'])
        self.assertIn('drag-sort-item', out['className'])
        self.assertIn('chip', out['className'])
        self.assertIn('drag-sort-list', out['listClass'])


if __name__ == '__main__':
    unittest.main()
