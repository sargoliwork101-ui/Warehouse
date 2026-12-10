"""ساخت فایل XLSX کوچک و آفلاین، بدون افزودن وابستگی یا ذخیره اطلاعات."""
import io
import math
import re
import zipfile
from xml.sax.saxutils import escape


def build_purchase_xlsx(rows):
    if not isinstance(rows, list) or not rows or len(rows) > 10004:
        raise ValueError('تعداد ردیف‌ها نامعتبر است')
    if any(not isinstance(row, list) or len(row) > 30 for row in rows):
        raise ValueError('ستون‌های فایل نامعتبر است')
    def cell(value, col, row):
        name = ''
        while col:
            col, digit = divmod(col - 1, 26)
            name = chr(65 + digit) + name
        ref = f'{name}{row}'
        if value is None or value == '':
            return ''
        if isinstance(value, (int, float)) and not isinstance(value, bool):
            if not math.isfinite(value) or abs(value) > 1e15:
                raise ValueError('عدد نامعتبر است')
            return f'<c r="{ref}"><v>{value}</v></c>'
        if not isinstance(value, str) or len(value) > 2000:
            raise ValueError('متن نامعتبر است')
        # داده‌ها رشته هستند نه فرمول، حتی اگر با = یا + شروع شوند.
        text = re.sub(r'[\x00-\x08\x0b\x0c\x0e-\x1f\ud800-\udfff\ufffe\uffff]', '', value)
        return f'<c r="{ref}" t="inlineStr"><is><t xml:space="preserve">{escape(text)}</t></is></c>'
    xmlrows = ''.join(f'<row r="{i}">' + ''.join(cell(v,j,i) for j,v in enumerate(row,1)) + '</row>' for i,row in enumerate(rows,1))
    sheet = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
             '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
             '<sheetViews><sheetView workbookViewId="0" rightToLeft="1"/></sheetViews>'
             '<sheetFormatPr defaultColWidth="18"/><sheetData>' + xmlrows + '</sheetData></worksheet>')
    files = {
        '[Content_Types].xml': '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
        '_rels/.rels': '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
        'xl/workbook.xml': '<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="لیست خرید" sheetId="1" r:id="rId1"/></sheets></workbook>',
        'xl/_rels/workbook.xml.rels': '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>',
        'xl/worksheets/sheet1.xml': sheet,
    }
    out = io.BytesIO()
    with zipfile.ZipFile(out, 'w', compression=zipfile.ZIP_DEFLATED) as z:
        for name, contents in files.items():
            z.writestr(name, contents)
    out.seek(0)
    return out
