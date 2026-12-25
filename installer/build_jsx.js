#!/usr/bin/env node
/*
 * @file  installer/build_jsx.js
 * @brief پیش‌کامپایل همهٔ فایل‌های static/js با babel خود پروژه → static/compiled (۰.۱۱۵)
 * @usage node installer/build_jsx.js           ساخت/تازه‌سازی خروجی‌ها + حذف خروجی‌های یتیم
 *        node installer/build_jsx.js --check   فقط بررسی تازگی؛ کهنه باشد exit 1 (برای تست‌ها)
 * @note  بدون هیچ وابستگی npm؛ از static/libs/babel.min.js استفاده می‌کند — با همان
 *        presets که babel مرورگر به‌صورت پیش‌فرض می‌زد: ['react', 'env']
 *        (env لازم است: const سطح بالا را به var می‌برد تا بین فایل‌های متعدد
 *        اعلان مجدد ندهد — همان رفتار قدیمی text/babel). test_js_syntax فقط
 *        صحت کامپایل را می‌سنجد؛ این‌جا خروجی اجرایی تولید می‌شود.
 * @rule  فایل‌های static/compiled تولیدشده‌اند؛ دست نزنید. منبع تغییر، همان static/js است.
 *        خروجی عمداً فشرده و بدون کامنت است تا کدِ خوانا در بستهٔ نهایی نباشد (مورد ۰).
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const JS_DIR = path.join(ROOT, 'static', 'js');
const OUT_DIR = path.join(ROOT, 'static', 'compiled');
const BABEL = path.join(ROOT, 'static', 'libs', 'babel.min.js');
const Babel = require(BABEL);

function walk(dir) {
  const out = [];
  for (const name of fs.readdirSync(dir).sort()) {
    const full = path.join(dir, name);
    if (fs.statSync(full).isDirectory()) out.push(...walk(full));
    else if (name.endsWith('.js') || name.endsWith('.jsx')) out.push(full);
  }
  return out;
}

const outName = rel => (rel.endsWith('.jsx') ? rel.slice(0, -4) + '.js' : rel);

const check = process.argv.includes('--check');
const stale = [];
const written = [];
const sources = walk(JS_DIR);
const expected = new Set();

for (const full of sources) {
  const rel = path.relative(JS_DIR, full).split(path.sep).join('/');
  const destRel = outName(rel);
  expected.add(destRel);
  // خروجی فشرده و بدون کامنت تا در فایل نهایی کدِ خوانا نباشد (مورد ۰)
  const code = Babel.transform(fs.readFileSync(full, 'utf8'), {
    presets: ['react', 'env'],
    comments: false,
    compact: true,
    filename: full,
  }).code;
  const output = code + '\n';
  const dest = path.join(OUT_DIR, destRel);
  const current = fs.existsSync(dest) ? fs.readFileSync(dest, 'utf8') : null;
  if (current === output) continue;
  if (check) {
    stale.push(rel);
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, output, 'utf8');
    written.push(rel);
  }
}

// خروجی‌های یتیم (منبع‌شان حذف یا تغییر نام شده) باید جمع شوند
const orphans = [];
if (fs.existsSync(OUT_DIR)) {
  for (const full of walk(OUT_DIR)) {
    const rel = path.relative(OUT_DIR, full).split(path.sep).join('/');
    if (expected.has(rel)) continue;
    orphans.push(rel);
    if (!check) fs.unlinkSync(full);
  }
}

if (check) {
  if (stale.length || orphans.length) {
    if (stale.length) console.log('کهنه: ' + stale.join(', '));
    if (orphans.length) console.log('یتیم: ' + orphans.join(', '));
    process.exit(1);
  }
  console.log('تازه: ' + sources.length + ' فایل');
} else {
  console.log(written.length + ' نوشته شد، ' + orphans.length + ' یتیم حذف شد، ' + sources.length + ' منبع در مجموع');
}
