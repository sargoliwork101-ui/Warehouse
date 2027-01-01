# -*- coding: utf-8 -*-
"""Regression tests for the approved Entry -> Projects project-action scenario."""
import shutil
import subprocess
import unittest
from pathlib import Path

from test_integration_flows import FlowBase

ROOT = Path(__file__).resolve().parents[1]


class ProjectActionScenarioTest(unittest.TestCase):
    def read(self, *parts):
        return ROOT.joinpath(*parts).read_text(encoding='utf-8')

    def test_entry_edit_and_project_actions_use_the_projects_page(self):
        entry = self.read('static', 'js', 'entry', 'page.jsx')
        rows = self.read('static', 'js', 'entry', 'project-receive.js')
        app = self.read('static', 'js', 'core', 'main-application.js')
        self.assertIn('onEdit={projectEntry.edit}', entry)
        self.assertIn("onProjectAction(project, 'bom')", rows)
        self.assertIn("onProjectAction(project, 'duplicate')", rows)
        self.assertIn("onProjectAction(project, 'delete')", rows)
        self.assertIn('openProject={openProject}', app)
        self.assertIn('projectRequest={projectRequest}', app)

    def test_projects_page_consumes_each_requested_action_once(self):
        page = self.read('static', 'js', 'projects', 'page.js')
        self.assertIn('handleOpenBOM', page)
        self.assertIn('handleDeleteProject', page)
        self.assertIn('handleDuplicateProject', page)
        self.assertIn('handledRequest', page)
        self.assertIn('onProjectRequestHandled', page)

    def test_projects_card_requests_the_entry_tab_instead_of_opening_its_modal(self):
        cards = self.read('static', 'js', 'projects', 'list.js')
        app = self.read('static', 'js', 'core', 'main-application.js')
        self.assertIn("onProjectEntryRequest(p.id, 'stock')", cards)
        self.assertNotIn('window.openProjectStockEntry(p)', cards)
        self.assertIn('<window.ProjectsStockEntry', cards, 'the independent header action must remain')
        self.assertIn('entryProjectRequest={entryProjectRequest}', app)
        self.assertIn('onProjectEntryRequest={openProjectEntry}', app)

    def test_entry_consumes_stock_request_and_uses_the_inline_receipt(self):
        entry = self.read('static', 'js', 'entry', 'page.jsx')
        rows = self.read('static', 'js', 'entry', 'project-receive.js')
        self.assertIn('projectRequest: props.entryProjectRequest', entry)
        self.assertIn('onSearchCode', entry)
        self.assertIn('openRequest={projectEntry.openRequest}', entry)
        self.assertIn('/projects/${projectRequest.projectId}/details', rows)
        self.assertIn('setOpenId(openRequest.projectId)', rows)
        self.assertIn('data-testid="entry-project-stock-inline"', rows)
        self.assertIn('onReceive={projectEntry.receive}', entry)

    @unittest.skipIf(shutil.which('node') is None, 'Node.js نصب نیست')
    def test_reverse_navigation_opens_inline_form_and_reuses_receipt_api(self):
        if not (ROOT / 'node_modules' / 'jsdom').is_dir():
            self.skipTest('jsdom نصب نیست')
        proc = subprocess.run(
            ['node', str(ROOT / 'Tester' / 'ui_project_entry_navigation.js')],
            cwd=str(ROOT), capture_output=True, text=True, timeout=120,
        )
        self.assertEqual(proc.returncode, 0, f'خروجی: {proc.stdout}\n{proc.stderr}')
        self.assertIn('PROJECT_ENTRY_NAVIGATION_OK', proc.stdout)

    def test_large_stock_dialog_uses_project_configuration_and_existing_receipt_api(self):
        source = self.read('static', 'js', 'entry', 'project-stock.jsx')
        rows = self.read('static', 'js', 'entry', 'project-receive.js')
        self.assertIn('EntryProjectStock', source)
        self.assertIn('useProjectForm', source)
        self.assertIn('selectedProjectConfig', source)
        self.assertIn('entry-overlay-dialog', source)
        self.assertIn('data-testid="entry-project-stock-dialog"', source)
        self.assertIn('stockProject', rows)
        self.assertIn('onReceive', source)
        self.assertNotIn('/projects/save_details', source)

    def test_stock_dialog_and_navigation_are_shipped_offline(self):
        index = self.read('index.html')
        assets = self.read('requirements', 'offline-assets.txt')
        self.assertIn('/static/js/entry/project-stock.jsx', index)
        self.assertIn('static/compiled/entry/project-stock.js', assets)
        self.assertTrue((ROOT / 'static/compiled/entry/project-stock.js').is_file())


class ProjectReceiptBomSafetyTest(FlowBase):
    def test_receipt_preserves_bom_and_project_attributes(self):
        self.assertEqual(self.add_part().status_code, 200)
        part_id = self.get('/api/parts').get_json()[0]['id']
        project_id = self.create_project('پروژهٔ ایمنی BOM').get_json()['id']
        response = self.post('/api/projects/save_details', {
            'project_id': project_id,
            'bom': [{'part_id': part_id, 'required_qty': 2}],
            'costs': [], 'conversion_rate': 0, 'part_profit': 0,
            'total_price_usd': 0, 'total_count': 2, 'production_count': 1,
            'components': [],
        })
        self.assertEqual(response.status_code, 200, response.get_json())
        before = self.get(f'/api/projects/{project_id}/details').get_json()
        receipt = self.post(f'/api/projects/{project_id}/stock_in', {'quantity': 3})
        self.assertEqual(receipt.status_code, 200, receipt.get_json())
        after = self.get(f'/api/projects/{project_id}/details').get_json()
        self.assertEqual(after['bom'], before['bom'])
        self.assertEqual(after['project']['attributes'], before['project']['attributes'])
        self.assertEqual(after['project']['stock_quantity'], 3)


if __name__ == '__main__':
    unittest.main()
