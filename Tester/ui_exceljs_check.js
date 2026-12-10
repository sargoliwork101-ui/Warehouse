// Optional second, independent spreadsheet parser; dependency is outside the application.
const assert = require('assert');
const ExcelJS = require(process.env.EXCELJS_MODULE);
(async () => {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(process.argv[2]);
  const sheet = workbook.worksheets[0];
  assert(sheet.views[0].rightToLeft);
  assert.equal(sheet.views[0].state, 'frozen');
  assert.equal(sheet.getColumn(2).width, 20);
  assert.equal(sheet.getColumn(4).width, 46);
  assert.equal(sheet.getCell('M1').master.address, 'A1');
  assert.equal(sheet.getCell('C3').master.address, 'A3');
  assert(sheet.getRow(5).height >= 30);
  assert.equal(sheet.getCell('B5').value, 'SCR000000001');
  assert.equal(sheet.getCell('L5').value, 0.3969);
  assert.equal(sheet.getCell('L5').numFmt, '0.000000');
  assert.equal(sheet.getCell('K5').value, 0);
  assert.equal(sheet.getCell('K6').value, null);
  assert.equal(sheet.getCell('A4').fill.fgColor.argb, 'FF256B6C');
  assert.equal(sheet.getCell('A4').font.name, 'Vazirmatn');
  console.log('ok');
})().catch(error => {console.error(error);process.exitCode=1;});
