"""Print preview column controls and offline Excel export."""
import io, json, os, subprocess, sys, unittest, zipfile
from pathlib import Path
sys.path.insert(0, os.path.dirname(__file__))
from test_integration_flows import FlowBase
ROOT = Path(__file__).resolve().parent.parent

class PrintPreviewExportTest(FlowBase):
    def test_excel_is_valid_xlsx_with_text_and_numeric_cells(self):
        rows = [['کد', 'تعداد', 'نهایی'], ['=1+1', 4, 0], ['<قطعه>', 3, None]]
        res = self.post('/api/projects/purchase-xlsx', {'rows':rows})
        self.assertEqual(res.status_code, 200)
        with zipfile.ZipFile(io.BytesIO(res.data)) as z:
            xml = z.read('xl/worksheets/sheet1.xml').decode()
            self.assertIn('=1+1', xml)
            self.assertNotIn('<f>', xml)
            self.assertIn('&lt;قطعه&gt;', xml)
            self.assertIn('<v>0</v>', xml)
            self.assertIn('rightToLeft="1"', xml)

    def test_excel_uses_formatting_and_preserves_values(self):
        from xml.etree import ElementTree as ET
        rows = [['لیست خرید قطعات کسری پروژه'], ['پروژه', 'پروژه نمونه', 'تعداد تولید', 1],
                ['نرخ دلار', 100000], ['ردیف', 'نام', 'تعداد نهایی'], [1, '=x', 0], [2, 'قطعه', None]]
        result = self.post('/api/projects/purchase-xlsx', {'rows': rows})
        self.assertEqual(result.status_code, 200)
        with zipfile.ZipFile(io.BytesIO(result.data)) as archive:
            styles = archive.read('xl/styles.xml').decode()
            sheet = archive.read('xl/worksheets/sheet1.xml').decode()
            self.assertIn('Vazirmatn', styles)
            self.assertIn('<fills', styles)
            self.assertIn('FF', styles)
            root = ET.fromstring(sheet)
            ns = {'x':'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
            self.assertEqual(root.find(".//x:c[@r='B5']",ns).get('t'), 'inlineStr')
            self.assertEqual(root.find(".//x:c[@r='C5']/x:v",ns).text, '0')
            self.assertTrue(root.find('.//x:pane',ns) is not None)
            self.assertTrue(root.find('.//x:cols',ns) is not None)
            self.assertTrue(root.find('.//x:mergeCells',ns) is not None)
            self.assertNotEqual(root.find(".//x:c[@r='A1']",ns).get('s'), root.find(".//x:c[@r='A4']",ns).get('s'))

    def test_excel_explicitly_applies_styles_for_spreadsheet_compatibility(self):
        from xml.etree import ElementTree as ET
        rows = [['لیست خرید'], ['پروژه', 'آزمایش'], ['نرخ', 1000], ['ردیف', 'نام'], [1, 'قطعه']]
        result = self.post('/api/projects/purchase-xlsx', {'rows': rows})
        with zipfile.ZipFile(io.BytesIO(result.data)) as archive:
            root = ET.fromstring(archive.read('xl/styles.xml'))
            ns = {'x':'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
            xfs = root.find('x:cellXfs', ns)
            for index in (1, 2, 3, 4, 5, 6, 7, 8, 9):
                with self.subTest(style=index):
                    for flag in ('applyFill', 'applyFont', 'applyBorder'):
                        self.assertEqual(xfs[index].get(flag), '1', flag)

    def test_dollar_unit_price_keeps_six_decimal_format(self):
        from xml.etree import ElementTree as ET
        rows = [['لیست خرید'], ['پروژه','تست'], ['نرخ',1000], ['ردیف'] * 13,
                [1, 'CODE', 'قطعه', 'مشخصات', 'فروشنده', 'A1', 5, 2, 3, 4, 0, 0.3969, 115490]]
        result = self.post('/api/projects/purchase-xlsx', {'rows': rows})
        with zipfile.ZipFile(io.BytesIO(result.data)) as archive:
            ns = {'x':'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
            sheet = ET.fromstring(archive.read('xl/worksheets/sheet1.xml'))
            styles = ET.fromstring(archive.read('xl/styles.xml'))
            xfs = styles.find('x:cellXfs', ns)
            usd = sheet.find(".//x:c[@r='L5']", ns)
            toman = sheet.find(".//x:c[@r='M5']", ns)
            self.assertEqual(xfs[int(usd.get('s'))].get('numFmtId'), '164')
            self.assertEqual(xfs[int(toman.get('s'))].get('numFmtId'), '165')
            self.assertEqual(usd.find('x:v', ns).text, '0.3969')
            self.assertEqual(sheet.find(".//x:c[@r='K5']/x:v", ns).text, '0')

    def test_purchase_metadata_fits_and_all_values_are_preserved(self):
        from xml.etree import ElementTree as ET
        rows = [['لیست خرید'], ['پروژه','تست', 'تعداد تولید',2],
                ['نرخ دلار مبنای محاسبه (تومان)', 290980], ['ردیف']*13,
                [1, 'CODE', 'نام', 'مشخصات', 'فروشنده', 'A1', 5, 2, 3, 4, 0, .3969, 115490],
                [2, 'CODE2', 'نام', 'مشخصات', 'فروشنده', 'A2', 5, 2, 3, 4, None, .053429, 15547]]
        original = json.loads(json.dumps(rows))
        from server.core.purchase_excel import build_purchase_xlsx
        build_purchase_xlsx(rows)
        self.assertEqual(rows, original)
        res = self.post('/api/projects/purchase-xlsx', {'rows': rows})
        self.assertEqual(rows, original)
        with zipfile.ZipFile(io.BytesIO(res.data)) as archive:
            ns={'x':'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
            root=ET.fromstring(archive.read('xl/worksheets/sheet1.xml'))
            merges={item.get('ref') for item in root.findall('.//x:mergeCell', ns)}
            self.assertTrue({'A1:M1', 'A3:C3', 'D3:E3'} <= merges)
            self.assertEqual(root.find(".//x:c[@r='D3']/x:v",ns).text,'290980')
            self.assertEqual(root.find(".//x:c[@r='K5']/x:v",ns).text,'0')
            self.assertIsNone(root.find(".//x:c[@r='K6']/x:v",ns))
            styles=ET.fromstring(archive.read('xl/styles.xml')).find('x:cellXfs',ns)
            for ref in ('L5', 'L6'):
                cell=root.find(f".//x:c[@r='{ref}']",ns)
                self.assertEqual(styles[int(cell.get('s'))].get('numFmtId'),'164')
            # The numeric and text cells alternate together on even data rows.
            numeric=root.find(".//x:c[@r='L6']",ns); text=root.find(".//x:c[@r='B6']",ns)
            self.assertEqual(styles[int(numeric.get('s'))].get('fillId'),styles[int(text.get('s'))].get('fillId'))

    @unittest.skipUnless(os.environ.get('OFFICE_KIT_MODULE'), 'optional LibreOffice renderer')
    def test_real_spreadsheet_engine_renders_form_and_decimals(self):
        from collections import Counter
        from PIL import Image
        from pypdf import PdfReader
        import tempfile
        rows = [['لیست خرید قطعات کسری پروژه'],
                ['پروژه','نمونه','تعداد تولید',1000,'زمان بررسی','1405/09/19'],
                ['نرخ دلار مبنای محاسبه (تومان)', 290980],
                ['ردیف','کد قطعه','نام','مشخصات','فروشنده','محل انبار','نیاز کل','موجودی','تعداد خرید','با ۱۰٪ بیشتر','تعداد نهایی','قیمت واحد آخرین خرید (دلار)','معادل واحد با نرخ دلار فعلی (تومان)']]
        rows += [[i,'CODE'+str(i),'قطعه','TO-247AD','فروشنده','A1',1000,455,545,600,0 if i==1 else None,.3969,115490] for i in range(1,7)]
        response=self.post('/api/projects/purchase-xlsx', {'rows':rows})
        self.assertEqual(response.status_code, 200)
        with tempfile.TemporaryDirectory() as folder:
            xlsx=Path(folder)/'purchase.xlsx'; xlsx.write_bytes(response.data)
            image_dir=Path(folder)/'rendered'; pdf=Path(folder)/'purchase.pdf'
            result=subprocess.run(['node',str(ROOT/'Tester/ui_excel_render.js'),str(xlsx),str(image_dir),str(pdf)],cwd=ROOT,capture_output=True,text=True,timeout=180)
            self.assertEqual(result.returncode,0,result.stderr)
            info=json.loads(result.stdout.strip().splitlines()[-1])
            self.assertEqual(info['rasterEngine'],'libreoffice')
            self.assertTrue(info['images'][0]['rtl'])
            image=Image.open(info['images'][0]['path']).convert('RGB')
            pixels=image.get_flattened_data() if hasattr(image, 'get_flattened_data') else image.getdata()
            colors=Counter(pixels)
            self.assertGreater(colors[(20,50,77)], 1000, 'title band is missing')
            self.assertGreater(colors[(37,107,108)], 1000, 'table heading is missing')
            text=' '.join(page.extract_text() for page in PdfReader(str(pdf)).pages)
            self.assertIn('0.396900',text)
            self.assertIn('115,490',text)

    def test_sheet_has_explicit_excel_dimensions_and_valid_view(self):
        from xml.etree import ElementTree as ET
        rows=[['لیست خرید'],['پروژه','تست'],['نرخ دلار مبنای محاسبه (تومان)', 290980],['ردیف']*13,
              [1, 'SCR000000001', 'BTA41-700B', 'TO-247AD (TO-3P) | 700V | TRIAC | HIGH COPY', 'فروشنده', 'A1', 1000, 0, 1000, 1100, None, .3969, 115490]]
        result=self.post('/api/projects/purchase-xlsx', {'rows':rows})
        ns={'x':'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
        with zipfile.ZipFile(io.BytesIO(result.data)) as archive:
            sheet=ET.fromstring(archive.read('xl/worksheets/sheet1.xml'))
            workbook=ET.fromstring(archive.read('xl/workbook.xml'))
            self.assertIsNotNone(workbook.find('x:bookViews/x:workbookView',ns))
            self.assertEqual(sheet.find('x:sheetFormatPr',ns).get('defaultRowHeight'),'22')
            self.assertEqual(sheet.find('x:dimension',ns).get('ref'),'A1:M5')
            self.assertIsNotNone(sheet.find('x:sheetViews/x:sheetView/x:selection',ns))
            cols=sheet.find('x:cols',ns)
            self.assertGreaterEqual(float(cols[3].get('width')), 44)
            self.assertGreaterEqual(float(cols[1].get('width')), 18)
            self.assertTrue(all(c.get('customWidth')=='1' for c in cols))
            height=float(sheet.find("x:sheetData/x:row[@r='5']",ns).get('ht'))
            self.assertGreaterEqual(height, 30)
            self.assertLessEqual(height, 45)

    def test_long_text_grows_row_and_preserves_spaces(self):
        from xml.etree import ElementTree as ET
        rows = [['لیست خرید'],['پروژه','تست'],['نرخ دلار مبنای محاسبه (تومان)',290980],['ردیف'] * 13,
                [1, '  CODE-001  ', 'نام', 'long description ' * 9, 'فروشنده', 'A1',5,2,3,4,None,.3969,115490]]
        result=self.post('/api/projects/purchase-xlsx', {'rows':rows})
        ns={'x':'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
        with zipfile.ZipFile(io.BytesIO(result.data)) as archive:
            sheet=ET.fromstring(archive.read('xl/worksheets/sheet1.xml'))
            self.assertGreater(float(sheet.find("x:sheetData/x:row[@r='5']",ns).get('ht')), 45)
            text=sheet.find(".//x:c[@r='B5']/x:is/x:t",ns)
            self.assertEqual(text.text, '  CODE-001  ')
            self.assertEqual(text.get('{http://www.w3.org/XML/1998/namespace}space'), 'preserve')
            self.assertIsNone(sheet.find(".//x:c[@r='K5']/x:v",ns))

    @unittest.skipUnless(os.environ.get('EXCELJS_MODULE'), 'optional independent spreadsheet parser')
    def test_independent_parser_reads_actual_dimensions_and_values(self):
        import tempfile
        rows=[['لیست خرید'],['پروژه','تست'],['نرخ دلار مبنای محاسبه (تومان)',290980],['ردیف']*13,
              [1,'SCR000000001','BTA41-700B','TO-247AD (TO-3P) | 700V | TRIAC | HIGH COPY','فروشنده','A1',1000,0,1000,1100,0,.3969,115490],
              [2,'SCR000000002','BTA41-600B','spec','فروشنده','A1',1000,0,1000,1100,None,.3969,115490]]
        response=self.post('/api/projects/purchase-xlsx', {'rows':rows})
        with tempfile.TemporaryDirectory() as folder:
            filename=Path(folder)/'purchase.xlsx'; filename.write_bytes(response.data)
            result=subprocess.run(['node',str(ROOT/'Tester/ui_exceljs_check.js'),str(filename)],cwd=ROOT,capture_output=True,text=True,timeout=30)
            self.assertEqual(result.returncode,0,result.stderr)

    @unittest.skipUnless(os.environ.get('OOXML_XSD_DIR'), 'optional OOXML schema validation')
    def test_generated_xlsx_conforms_to_ooxml_schema(self):
        from lxml import etree
        rows=[['لیست خرید'],['پروژه','تست'],['نرخ دلار مبنای محاسبه (تومان)',290980],['ردیف']*13,
              [1,'CODE','نام','مشخصات','فروشنده','A1',5,2,3,4,0,.3969,115490]]
        response=self.post('/api/projects/purchase-xlsx', {'rows':rows})
        schema=etree.XMLSchema(etree.parse(str(Path(os.environ['OOXML_XSD_DIR'])/'sml.xsd')))
        with zipfile.ZipFile(io.BytesIO(response.data)) as archive:
            for name in ('xl/workbook.xml','xl/worksheets/sheet1.xml','xl/styles.xml'):
                with self.subTest(part=name):
                    doc=etree.fromstring(archive.read(name))
                    self.assertTrue(schema.validate(doc), str(schema.error_log))

    def test_excel_needs_login(self):
        res = self.client.post('/api/projects/purchase-xlsx', json={'rows': [['data']]})
        self.assertEqual(res.status_code, 401)

    def test_excel_rejects_invalid_input(self):
        self.assertEqual(self.post('/api/projects/purchase-xlsx', {'rows': 'bad'}).status_code, 400)
        self.assertEqual(self.post('/api/projects/purchase-xlsx', {'rows': [[{'x':1}]]}).status_code, 400)
        self.assertEqual(self.post('/api/projects/purchase-xlsx', {'rows': [['x'*2001]]}).status_code, 400)

    def test_all_reports_load_preview_and_purchase_has_export(self):
        for name in ('static/js/projects/print.js','static/js/withdraw/print.js','static/js/inventory/logic.js'):
            with self.subTest(file=name):
                self.assertIn('/static/js/core/print-preview.js', (ROOT/name).read_text(encoding='utf8'))
        self.assertIn('دانلود اکسل', (ROOT/'static/js/projects/bom.js').read_text(encoding='utf8'))
        self.assertTrue((ROOT/'static/js/core/print-preview.js').exists())

    def test_preview_column_toggle_and_print_regions(self):
        p = subprocess.run(['node', str(ROOT/'Tester/ui_print_preview.js')], cwd=ROOT, capture_output=True, text=True)
        self.assertEqual(p.returncode, 0, p.stderr)
