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
    max_cols = max((len(row) for row in rows), default=1)
    # Layout only for the actual purchase-list schema; retain original input and values.
    is_purchase_form = (len(rows) >= 4 and max_cols == 13 and len(rows[0]) == 1
                        and len(rows[2]) == 2 and rows[2][0] == 'نرخ دلار مبنای محاسبه (تومان)')
    if is_purchase_form:
        rows = [list(row) for row in rows]
        rows[0] += [None] * (max_cols - len(rows[0]))
        rows[1] += [None] * (max_cols - len(rows[1]))
        rows[2] = [rows[2][0], None, None, rows[2][1]] + [None] * (max_cols - 4)
    def style_for(value, col, row):
        if row == 1:
            return 1
        if row in (2, 3):
            return 2
        if row == 4:
            return 3
        if isinstance(value, (int, float)) and not isinstance(value, bool):
            return (6 if col == 12 else 7) if row % 2 else (8 if col == 12 else 9)
        return 4 if row % 2 else 5

    def cell(value, col, row):
        style = style_for(value, col, row)
        name = ''
        while col:
            col, digit = divmod(col - 1, 26)
            name = chr(65 + digit) + name
        ref = f'{name}{row}'
        if value is None or value == '':
            return f'<c r="{ref}" s="{style}"/>'
        if isinstance(value, (int, float)) and not isinstance(value, bool):
            if not math.isfinite(value) or abs(value) > 1e15:
                raise ValueError('عدد نامعتبر است')
            return f'<c r="{ref}" s="{style}"><v>{value}</v></c>'
        if not isinstance(value, str) or len(value) > 2000:
            raise ValueError('متن نامعتبر است')
        # داده‌ها رشته هستند نه فرمول، حتی اگر با = یا + شروع شوند.
        text = re.sub(r'[\x00-\x08\x0b\x0c\x0e-\x1f\ud800-\udfff\ufffe\uffff]', '', value)
        space = ' xml:space="preserve"' if text != text.strip() else ''
        return f'<c r="{ref}" s="{style}" t="inlineStr"><is><t{space}>{escape(text)}</t></is></c>'
    widths = [8, 20, 22, 46, 20, 14, 13, 13, 13, 16, 16, 24, 26]
    def row_height(row, index):
        if index in (1, 2, 3):
            return 30
        if index == 4:
            return 40
        lines = max((math.ceil(len(value) / max(4, widths[pos] - 4))
                     for pos, value in enumerate(row[:len(widths)]) if isinstance(value, str)), default=1)
        return min(240, max(30, lines * 15 + 8))
    xmlrows = ''.join(f'<row r="{i}" ht="{row_height(row, i)}" customHeight="1">' + ''.join(cell(v,j,i) for j,v in enumerate(row,1)) + '</row>' for i,row in enumerate(rows,1))
    def col_name(col):
        name = ''
        while col:
            col, digit = divmod(col - 1, 26)
            name = chr(65 + digit) + name
        return name
    cols = ''.join(f'<col min="{i}" max="{i}" width="{widths[i-1] if i <= len(widths) else 18}" customWidth="1"/>' for i in range(1, max_cols+1))
    merge = f'<mergeCells count="1"><mergeCell ref="A1:{col_name(max_cols)}1"/></mergeCells>' if max_cols > 1 and len(rows[0]) == 1 else ''
    if is_purchase_form:
        merge = f'<mergeCells count="3"><mergeCell ref="A1:M1"/><mergeCell ref="A3:C3"/><mergeCell ref="D3:E3"/></mergeCells>'
    filter_xml = f'<autoFilter ref="A4:{col_name(max_cols)}{len(rows)}"/>' if len(rows) >= 5 and max_cols > 1 else ''
    sheet = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
             '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
             f'<dimension ref="A1:{col_name(max(max_cols, 1))}{len(rows)}"/>'
             '<sheetViews><sheetView workbookViewId="0" rightToLeft="1"><pane ySplit="4" topLeftCell="A5" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A5" sqref="A5"/></sheetView></sheetViews>'
             '<sheetFormatPr baseColWidth="8" defaultRowHeight="22"/><cols>' + cols + '</cols><sheetData>' + xmlrows + '</sheetData>' + filter_xml + merge +
             '<pageMargins left="0.3" right="0.3" top="0.5" bottom="0.5" header="0.2" footer="0.2"/><pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>')
    styles = '''<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<numFmts count="2"><numFmt numFmtId="164" formatCode="0.000000"/><numFmt numFmtId="165" formatCode="#,##0"/></numFmts>
<fonts count="3">
 <font><sz val="11"/><name val="Vazirmatn"/><color rgb="FF172033"/></font>
 <font><b/><sz val="16"/><name val="Vazirmatn"/><color rgb="FFFFFFFF"/></font>
 <font><b/><sz val="10"/><name val="Vazirmatn"/><color rgb="FFFFFFFF"/></font>
</fonts>
<fills count="6"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>
 <fill><patternFill patternType="solid"><fgColor rgb="FF14324D"/><bgColor indexed="64"/></patternFill></fill>
 <fill><patternFill patternType="solid"><fgColor rgb="FF256B6C"/><bgColor indexed="64"/></patternFill></fill>
 <fill><patternFill patternType="solid"><fgColor rgb="FFEAF4F4"/><bgColor indexed="64"/></patternFill></fill>
 <fill><patternFill patternType="solid"><fgColor rgb="FFF5F8FC"/><bgColor indexed="64"/></patternFill></fill></fills>
<borders count="2"><border/><border><left style="thin"><color rgb="FFD6DEE8"/></left><right style="thin"><color rgb="FFD6DEE8"/></right><top style="thin"><color rgb="FFD6DEE8"/></top><bottom style="thin"><color rgb="FFD6DEE8"/></bottom></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="10">
 <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
 <xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
 <xf numFmtId="0" fontId="0" fillId="4" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
 <xf numFmtId="0" fontId="2" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
 <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
 <xf numFmtId="0" fontId="0" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
 <xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyNumberFormat="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
 <xf numFmtId="165" fontId="0" fillId="0" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyNumberFormat="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
 <xf numFmtId="164" fontId="0" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyNumberFormat="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
 <xf numFmtId="165" fontId="0" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyNumberFormat="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>'''
    files = {
        '[Content_Types].xml': '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
        '_rels/.rels': '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
        'xl/workbook.xml': '<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><bookViews><workbookView activeTab="0"/></bookViews><sheets><sheet name="لیست خرید" sheetId="1" r:id="rId1"/></sheets></workbook>',
        'xl/_rels/workbook.xml.rels': '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>',
        'xl/worksheets/sheet1.xml': sheet,
        'xl/styles.xml': styles,
    }
    out = io.BytesIO()
    with zipfile.ZipFile(out, 'w', compression=zipfile.ZIP_DEFLATED) as z:
        for name, contents in files.items():
            z.writestr(name, contents)
    out.seek(0)
    return out
