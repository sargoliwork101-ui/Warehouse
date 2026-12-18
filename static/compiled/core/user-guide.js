// تولیدشده توسط tools/build_jsx.js — دست نزنید؛ منبع همین مسیر static/js است.
// تازه‌سازی بعد از هر تغییر منبع: node tools/build_jsx.js
// منبع: static/js/core/user-guide.jsx
"use strict";

function _toConsumableArray(r) { return _arrayWithoutHoles(r) || _iterableToArray(r) || _unsupportedIterableToArray(r) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArray(r) { if ("undefined" != typeof Symbol && null != r[Symbol.iterator] || null != r["@@iterator"]) return Array.from(r); }
function _arrayWithoutHoles(r) { if (Array.isArray(r)) return _arrayLikeToArray(r); }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t["return"] && (u = t["return"](), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
// نسخه: 0.113
// راهنمای آفلاین: متن هر بخش را همراه با تغییر رفتار همان بخش بازبینی کنید.
var USER_GUIDE_SECTIONS = [{
  id: 'start',
  cat: 'basics',
  title: 'شروع و داشبورد',
  paragraphs: ['خوش آمدید. پس از ورود، داشبورد خلاصهٔ کارهایی را که با این حساب مجازید ببینید نشان می‌دهد. منو هم به همان اندازه باز می‌شود: هر بخشی را که مجوزش را نداشته باشید اصلاً در منو نمی‌بینید.', 'وضعیت ارتباط با سرور همیشه بالای منو کنار لوگو دیده می‌شود: نقطهٔ آبی با System Online یعنی وصل است و نقطهٔ قرمز با Offline یعنی قطع؛ وضعیت هر ۵ ثانیه یک بار تازه می‌شود. مثال: دکمهٔ ثبت را می‌زنید و خطا می‌بینید یا هیچ اتفاقی نمی‌افتد؟ اول همین نقطه را نگاه کنید؛ اگر قرمز است یعنی سرورِ پشتِ برنامه درست بالا نیامده و تا وصل نشود ثبت جدید ممکن نیست.', '«سرور محلی» یعنی خودِ برنامه روی همین کامپیوتر شما؛ خبری از اینترنت نیست. ساختنش در ویندوز یک قدم بیشتر نیست: فایل tools/run_warehouse.bat را دوبار کلیک کنید. مثال: اول پایتون شما را چک می‌کند (باید ۳.۱۲ یا ۳.۱۳ و ۶۴ بیتی باشد؛ نسخهٔ ۳۲ بیتی رد می‌شود)، بعد کتابخانه‌ها را از پوشهٔ آفلاین نصب می‌کند، سرور را روی آدرس محلی 127.0.0.1:8090 بالا می‌آورد و بالاخره پنجرهٔ برنامه (WebView2) باز می‌شود. اگر WebView2 نباشد، خودبه‌خود در مرورگر پیش‌فرض باز می‌شود. پیش‌نیاز دیگر یک MySQL جداگانه است که بانک برنامه را نگه می‌دارد. نسخهٔ پوشه‌ای و ZIP را هم با tools/build_offline.bat می‌سازید؛ جزئیات اتصال و انتقال در راهنمای نصب است.', 'قبل از گرفتن نسخهٔ جدید، طبق راهنمای نصب با safe_config_update.bat از تنظیمات اتصال پشتیبان محافظت‌شده بگیرید. این بازیابی به حساب ویندوز و مسیر پروژهٔ خودتان وابسته است و روی دستگاه دیگر تضمینی ندارد.', 'رمز MySQL را یک بار با tools/configure_database.bat تنظیم می‌کنید و برنامه هر بار خودش از همان استفاده می‌کند. مثال: بار اول فایل را اجرا می‌کنید، رمز را وارد می‌کنید و ذخیره می‌شود؛ از دفعهٔ بعد دیگر لازم نیست چیزی وارد کنید. حتماً با همان حساب ویندوزی اجرا کنید که برنامه با آن بالا می‌آید، وگرنه ذخیره به درد نمی‌خورد. رمز داخل صفحه نشان داده نمی‌شود و اگر برنامه را به کاربر یا دستگاه دیگری ببرید، ممکن است یک بار دیگر مجبور به ورود شوید. فایل قدیمیِ حاویِ رمزِ آشکار خودبه‌خود حذف نمی‌شود — جزئیات در راهنمای نصب.']
}, {
  id: 'entry',
  cat: 'stock',
  title: 'ورود قطعه و سبد ورود',
  paragraphs: ['پر کردن فرم ورود سه چیز بیشتر نیست: مشخصات قطعه، محل انبار و تعداد؛ بعد دکمهٔ ثبت. برای اصلاح قطعهٔ ثبت‌شده هم دکمهٔ «ویرایش» همان ردیف را بزنید.', 'اگر قطعه قبلاً ثبت شده و فقط می‌خواهید موجودی‌اش را زیاد کنید، از دکمهٔ «افزودن موجودی» همان ردیف استفاده کنید: اطلاعات ورود را وارد کنید و به سبد اضافه کنید. مثال: یک سبد ۳ ردیفی می‌سازید و تا وقتی ثبت نهایی نکرده‌اید، هر ۳ ردیف را می‌توانید ویرایش یا حذف کنید.', 'دو دکمه را با هم اشتباه نگیرید: «ادامه کار» سبد را نه ثبت می‌کند نه پاک؛ چاپ پیش‌نویس هم فقط کاغذ است — نه ثبت شده و نه قیمت دارد. فقط «ثبت نهایی» موجودی را عوض می‌کند. بعد از ثبت، برگه از بخش «برگه‌های ورود» هر وقت بخواهید دوباره چاپ می‌شود.', 'اگر جواب ثبت روشن نبود، قبل از تلاش دوباره سری به «تاریخچه» بزنید تا دوبار ثبت نکنید. فیلترهای جستجو روی همهٔ دسته‌ها کار می‌کنند و دستهٔ خود فرم را عوض نمی‌کنند.']
}, {
  id: 'minimum',
  cat: 'stock',
  title: 'حداقل موجودی، کسری و نقطه سفارش',
  paragraphs: ['حداقل موجودی یعنی هشدار «زیر این تعداد نرو». مثال: حداقل را ۵ گذاشته‌اید و الان ۳ تا دارید؛ یعنی ۵−۳=۲ تا کم دارید و قطعه در فهرست «کسری و سفارش» می‌افتد.', 'حداقل صفر یعنی هشدار خاموش: حتی اگر موجودی ۰ هم باشد، نه در فهرست کسری می‌آید و نه در چاپ چیزی دیده می‌شود.', 'قطعهٔ قدیمی که اصلاً حداقل ندارد «نامشخص» نشان داده می‌شود و با صفر فرق دارد. و فرقی هم ندارد هشدار روشن باشد یا نه — برداشت بیشتر از موجودی واقعی همیشه مسدود است.']
}, {
  id: 'withdraw',
  cat: 'stock',
  title: 'برداشت قطعه',
  paragraphs: ['کار ساده است: جستجو کنید، قطعه را به فهرست برداشت اضافه کنید، تعداد هر ردیف را یک بار دیگر نگاه کنید و برداشت را ثبت کنید. اگر بخواهید، حوالهٔ برداشت را هم چاپ می‌کنید.', 'مثال: موجودی ۱۰ تا است و ۱۵ تا می‌خواهید؛ برداشت ثبت نمی‌شود. یا ۱۰ تا بردارید یا اول ورود بزنید تا موجودی برسد.']
}, {
  id: 'inventory',
  cat: 'stock',
  title: 'موجودی و آمار',
  paragraphs: ['اینجا خلاصهٔ انبار است: چند قلم دارید، چند تا روی هم، ارزشش چقدر می‌شود و کدام‌ها زیر حداقل‌اند. هر گزارشی همین‌جا چاپ یا به اکسل خروجی می‌شود.', 'مثال: ۱۰۰ قلم دارید و ۷ تا در فهرست کسری است؛ «امتیاز سلامت انبار» می‌شود ۹۳٪ — یعنی ۹۳ قلم سرِ پا هستند.', 'قیمت‌های خرید تاریخی با نرخ روز عوض نمی‌شوند؛ نرخ امروز فقط برای محاسبات تازه به کار می‌رود. برای معنی «نقطه سفارش» همان بخش حداقل موجودی را بخوانید.']
}, {
  id: 'projects',
  cat: 'projects',
  title: 'مدیریت پروژه‌ها',
  paragraphs: ['پروژه بسازید و فهرست قطعاتی را که هر واحد از آن لازم دارد (BOM) وارد کنید. بعد تعداد واحدی را که می‌خواهید بسازید مشخص کنید و دکمهٔ کسر را بزنید؛ سرور قبل از هر چیز موجودی را حساب می‌کند.', 'مثال: هر واحد ۴ عدد از قطعهٔ X لازم دارد و می‌خواهید ۵ واحد بسازید؛ یعنی ۴×۵=۲۰ تا. اگر انبار ۱۲ تا داشته باشد، کسری ۲۰−۱۲=۸ تا است و کسر اصلاً انجام نمی‌شود — نه همان ۸ تا، نه بقیه.', 'دو راه دارید: ۸ تا ورود بزنید تا برسد به ۲۰، یا تعداد واحد را کم کنید — مثلاً ۳ واحد: ۴×۳=۱۲، دقیقاً همین‌قدر موجودی دارید و کسر انجام می‌شود.']
}, {
  id: 'log',
  cat: 'stock',
  title: 'تاریخچه تراکنش‌ها',
  paragraphs: ['هر اتفاقی که برای موجودی افتاده اینجا می‌ماند: ورود، برداشت و تغییرات ثبت‌شده، با فیلترهای تاریخ و نوع. ثبت اولیهٔ خود قطعه هم تا وقتی رکوردش هست همین‌جا دیده می‌شود.', 'مثال: ورودِ دیروزِ ۲۰ تایی یک قطعه را حذف کنید؛ ۲۰ تا از موجودی همان قطعه برمی‌گردد (اصلاح معکوس). برای همین قبل از ویرایش یا حذف، یک نگاه به اثرش بیندازید — تاریخچهٔ حذف‌شده لزوماً برگشت‌پذیر نیست.']
}, {
  id: 'contacts',
  cat: 'stock',
  title: 'تامین‌کنندگان و مخاطبان',
  paragraphs: ['فروشندگان و مخاطبان را اینجا ثبت، جستجو و ویرایش کنید. مثال: ۳ فروشنده ثبت کرده‌اید؛ وقتی در فرم ورود قطعه می‌خواهید «فروشنده» را پر کنید، فقط از همین ۳ تا انتخاب می‌کنید و لازم نیست هر بار تایپ کنید.']
}, {
  id: 'users',
  cat: 'system',
  title: 'کاربران و دسترسی',
  paragraphs: ['اینجا حساب‌ها و سطح دسترسی‌شان را می‌سازید و عوض می‌کنید. هر کاربر فقط بخش‌هایی را می‌بیند که مجوزش را دارد.', 'دیدن فهرست کاربران و ساختن یا ویرایش یا حذف حساب فقط برای مدیر و کاربری است که مجوز «کاربران» را دارد. این قانون در خود سرور بررسی می‌شود، نه فقط با پنهان‌کردن دکمه؛ پس اگر مجوز ندارید، حتی با درخواست مستقیم هم رد می‌شوید.', 'تغییر رمز یا دسترسی را با دقت انجام دهید و اطلاعات ورود را به کسی ندهید. مثال: در بانکِ تازه فقط ۱ حساب ساخته می‌شود، admin با رمز admin — همان امروز و بعد از نخستین ورود رمزش را عوض کنید.', 'برای حذف کاربرهای دیگر در بانکِ موجود، اول پشتیبان بگیرید و بعد راهنمای ابزار reset_users.bat را بخوانید.', 'رمزهای قدیمی موقع ورودِ موفقِ همان کاربر خودبه‌خود به روش امن‌تر تبدیل می‌شوند؛ خودِ رمز عوض نمی‌شود. رمزهای تبدیل‌نشده و نسخه‌های پشتیبان قدیمی هنوز روش قبلی را دارند و نسخهٔ قدیمی برنامه ممکن است رمزِ تبدیل‌شده را نشناسد — برای همین قبل از به‌روزرسانی از بانک پشتیبان بگیرید.']
}, {
  id: 'settings',
  cat: 'system',
  title: 'تنظیمات و تنظیمات سرور',
  paragraphs: ['تنظیماتِ برنامه جای مدیریت دسته‌ها و گزینه‌هایی است که در فرم‌ها می‌بینید. مثال: اگر گزینه‌ای را حذف کنید، فرم‌های تازه دیگر آن را پیشنهاد نمی‌دهند؛ ولی قطعاتی که قبلاً با همان گزینه ثبت شده‌اند دست‌نخورده می‌مانند. برای همین قبل از حذف یا تغییر، اثرش را روی اطلاعات موجود ببینید.', 'تنظیمات سرور یعنی «برنامه کجا داده‌ها را پیدا کند»: آدرس سرور، پورت (معمولاً ۳۳۰۶)، نام کاربری، رمز و نام بانک. مثال: نام بانک همین حالا HY است؛ اگر اشتباهی چیز دیگری بگذارید، برنامه دیگر بانک قبلی را پیدا نمی‌کند و اتصال قطع می‌شود. پس اگر مطمئن نیستید دست نزنید و قبل از هر تغییری با مسئول سیستم چک کنید.', 'در بخش «دسترسی سایت‌ها» وقتی محافظت روشن است، فهرست خالی یعنی هیچ سایتِ جداگانه‌ای مجاز نیست. اگر سایتی لازم دارید، آدرس دقیق HTTPS را هر کدام در یک خط وارد و جداگانه ذخیره کنید — مثال: ۲ سایت یعنی ۲ خط. آدرس غلط می‌تواند دسترسی را قطع یا امنیت را کم کند.', 'دکمهٔ خاموش‌کردن محافظت بعد از هشدار، دسترسی مرورگری بقیهٔ سایت‌ها را باز می‌کند و امنیت را پایین می‌آورد. آدرس‌های قبلی پاک نمی‌شوند و هر وقت بخواهید دوباره می‌توانید محافظت را روشن کنید. این کار به‌تنهایی برنامه را اینترنتی نمی‌کند.']
}, {
  id: 'print',
  cat: 'projects',
  title: 'چاپ گزارش‌ها و پروفایل چاپ',
  paragraphs: ['در پیش‌نمایش چاپِ هر گزارش، چشم کنار هر عنوان ستون آن ستون را از چاپ حذف یا برمی‌گرداند و لبهٔ ستون عوض می‌شود. مثال: گزارشی با ۱۲ ستون دارید، ۳ تا را می‌بندید و شمارندهٔ کنار نوار می‌گوید ۳ تا پنهان شده — دیگر چیزی از چاپ جا نمی‌افتد.', 'این تنظیمات برای همان گزارش و همان کاربر روی سرور ذخیره می‌شود؛ بار بعد که همان گزارش را باز کنید برمی‌گردد و کاربرهای دیگر تنظیمات خودشان را دارند. دکمهٔ «بازگشت به تنظیمات اولیه» ستون‌ها و عرض‌ها را به حالت اول برمی‌گرداند. در نمای نهایی و در چاپ، ستون‌های پنهان واقعاً حذف می‌شوند.', '«ذخیره پروفایل» تنظیمات فعلی را در یک فایل JSON روی سیستم خودتان می‌گذارد و «بارگذاری پروفایل» همان را برمی‌گرداند. مثال: فایلی را که مالِ گزارشِ دیگری باشد انتخاب کنید، پیش از اعمال رد می‌شود و هیچ تغییری نمی‌دهد.', 'برگهٔ BOM پروژه سه ستون تازه دارد: موجودی فعلی، وضعیت تامین (کافی یا مقدار کسری) و جمع ارزش ردیف به دلار. مثال: وضعیت تامین یا «کافی» است یا «۸ عدد کسری» — همان چیزی که سرور حساب کرده. موجودیِ همان لحظه‌ای است که پروژه باز شده؛ برای عدد تازه، پروژه را دوباره باز کنید. برگهٔ «لیست سفارش خرید کسری انبار» هم محل انبار و نقطهٔ سفارش را نشان می‌دهد.', 'اگر سطح دسترسی شما بازگشت به تنظیمات اولیه را تغییر نداد، گزارش‌ها همان‌طور که هستند چاپ می‌شوند؛ تنظیمات ذخیره‌شده روی چاپ خودتان اثری ندارد.']
}, {
  id: 'altium',
  cat: 'projects',
  title: 'خروجی BOM از آلتیوم (قدم به قدم)',
  paragraphs: ['قدم ۱ — پارامتر «کد انبار»: روی قطعات یک پارامتر سفارشی به همین نام بسازید و مقدارش را همان کد انبارِ برنامه بگذارید. مثال: برای مقاومت ۱۰ کیلومی، کد RES000000001. بهترین کار یک بار در کتابخانهٔ قطعات است تا همهٔ پروژه‌ها آن را داشته باشند.', 'قدم ۲ — ستون‌ها: از منوی Reports گزینهٔ Bill of Materials را باز کنید و در لیست Columns ستون «کد انبار» را روشن کنید؛ کنارش Quantity و Designator برای تعداد و محل قطعه و برای خواندن هم Comment یا Description. حالت نمایش را روی Base View بگذارید تا هر قطعه یک ردیف شود و تعدادها جمع بیایند.', 'قدم ۳ — قالب ثابت (OutJob): برای اینکه هر بار خروجی یکسان بیاید، یک بار Add New to Project → Output Job File بزنید، خروجی Bill of Materials را با فرمت CSV و همین ستون‌ها تنظیم و ذخیره کنید. مثال: بار بعد کافی است راست‌کلیک روی همان OutJob و Generate Content؛ فایل CSV همیشه با همان ستون‌ها ساخته می‌شود — ترتیب ستون‌ها برای برنامه مهم نیست، فقط نام ستون‌ها.', 'قدم ۴ — فایل CSV را ذخیره کنید و به دکمهٔ «ورود BOM» در صفحهٔ پروژه‌ها ببرید.']
}, {
  id: 'bom_import',
  cat: 'projects',
  title: 'ورود BOM به پروژه (قدم به قدم)',
  paragraphs: ['قدم ۱ — در صفحهٔ پروژه‌ها دکمهٔ «ورود BOM» را بزنید، نام پروژه را بنویسید و فایل CSV خروجی آلتیوم را انتخاب کنید.', 'قدم ۲ — پیش‌نمایش را ببینید: سبز یعنی کد انبار پیدا شد و قیمت انبار کنارش آمده؛ زرد یعنی قطعه هست ولی هنوز قیمت ندارد و بعداً می‌توانید قیمت بدهید؛ قرمز یعنی کد در انبار نیست یا ستون کد خالی است. مثال: اگر کد RES000000001 دو بار آمده باشد با ۳ و ۵ تا، برنامه یک ردیف با ۸ تا می‌سازد.', 'قدم ۳ — دکمهٔ «ساخت پروژه و باز کردن BOM» را بزنید؛ پروژه با همان BOM باز می‌شود و قیمت واحد، قیمت کل و قیمت نهایی تولید را می‌بینید. همان‌جا می‌توانید نرخ دلار، سود و هزینه‌های جانبی را تنظیم کنید.', 'ردیف‌های قرمز را یا در آلتیوم با کد درست کنید یا اول همان قطعه را با همان کد در «ورود قطعه» ثبت کنید و دوباره فایل بدهید. مثال: هر کد انبار فقط برای یک قطعه در انبار معتبر است.']
}, {
  id: 'backup',
  cat: 'system',
  title: 'پشتیبان‌گیری و بازیابی',
  paragraphs: ['اینجا سه کار می‌کنید: نسخهٔ پشتیبان می‌سازید، فهرست فایل‌های موجود را می‌بینید و فایلی را دانلود یا برای بازیابی انتخاب می‌کنید.', 'بازیابی یعنی جایگزینی کامل: داده‌های فعلی با محتوای فایل عوض می‌شوند. مثال: امروز ۱۰ قلم ورود زده‌اید و پشتیبانِ دیروز را بازیابی می‌کنید؛ آن ۱۰ قلم پاک می‌شوند. برای همین اول از وضعیتِ امروز هم پشتیبان بگیرید و بعد فایل را با دقت انتخاب کنید.', 'اگر فایل تنظیمات سرور خوانده نشود، پشتیبان‌گیری و بازیابی با خطا متوقف می‌شوند؛ تنظیمات را قبل از تلاش دوباره بررسی کنید.', 'پروفایل‌های چاپ جزو داده‌های برنامه نیستند و در پشتیبانِ بانک نمی‌آیند؛ اگر می‌خواهید نگهشان دارید، از «ذخیره پروفایل» در پیش‌نمایش چاپ استفاده کنید.']
}];

// دسته‌بندی مدرن راهنما: هر بخش زیر یکی از این ۴ دسته است.
var GUIDE_CATEGORIES = [{
  id: 'basics',
  title: 'شروع و کلیات',
  icon: 'sparkles',
  sections: ['start']
}, {
  id: 'stock',
  title: 'انبار و قطعات',
  icon: 'package',
  sections: ['entry', 'minimum', 'withdraw', 'inventory', 'log', 'contacts']
}, {
  id: 'projects',
  title: 'پروژه‌ها و چاپ',
  icon: 'printer',
  sections: ['projects', 'print', 'altium', 'bom_import']
}, {
  id: 'system',
  title: 'مدیریت سیستم',
  icon: 'settings',
  sections: ['users', 'settings', 'backup']
}];
var UserGuideArticle = function UserGuideArticle(_ref) {
  var section = _ref.section;
  return /*#__PURE__*/React.createElement("article", {
    id: 'guide-' + section.id,
    "data-testid": 'guide-' + section.id,
    className: "glass-panel border border-white/10 rounded-2xl p-5"
  }, /*#__PURE__*/React.createElement("h2", {
    className: "text-lg font-bold text-cyan-300 mb-3"
  }, section.title), section.paragraphs.map(function (paragraph, index) {
    return /*#__PURE__*/React.createElement("p", {
      key: index,
      className: "text-sm text-gray-200 leading-7 mt-2"
    }, paragraph);
  }));
};

// ----------------------------------------------------------------------------------------------------
// [تگ: پاپ‌آپ راهنمای برنامه]
// راهنما دیگر تب بدنه نیست: با آیکون هدر، کلید F1 یا رویداد open-user-guide باز می‌شود.
// چیدمان دو ستونه: فهرست دسته‌ها/بخش‌ها در راست، متن بخش انتخابی در چپ (RTL).
// ----------------------------------------------------------------------------------------------------
var UserGuideModal = function UserGuideModal() {
  var _React$useState = React.useState(false),
    _React$useState2 = _slicedToArray(_React$useState, 2),
    open = _React$useState2[0],
    setOpen = _React$useState2[1];
  var _React$useState3 = React.useState('start'),
    _React$useState4 = _slicedToArray(_React$useState3, 2),
    selected = _React$useState4[0],
    setSelected = _React$useState4[1];
  var _React$useState5 = React.useState(''),
    _React$useState6 = _slicedToArray(_React$useState5, 2),
    query = _React$useState6[0],
    setQuery = _React$useState6[1];
  var normalize = function normalize(value) {
    return value.toLowerCase().replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/\u200c/g, ' ').trim();
  };
  var needle = normalize(query);
  var matches = needle ? USER_GUIDE_SECTIONS.filter(function (section) {
    return normalize([section.title].concat(_toConsumableArray(section.paragraphs)).join(' ')).includes(needle);
  }) : [];
  React.useEffect(function () {
    var onOpen = function onOpen(event) {
      if (event.detail) setSelected(event.detail);
      setQuery('');
      setOpen(true);
    };
    var onKeyDown = function onKeyDown(event) {
      if (event.key === 'F1') {
        event.preventDefault(); // جلوگیری از راهنمای مرورگر
        setOpen(function (isOpen) {
          return !isOpen;
        });
      }
    };
    window.addEventListener('open-user-guide', onOpen);
    window.addEventListener('keydown', onKeyDown);
    return function () {
      window.removeEventListener('open-user-guide', onOpen);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);
  React.useEffect(function () {
    if (!open) return undefined;
    var timer = setTimeout(function () {
      if (window.lucide) window.lucide.createIcons();
    }, 50);
    return function () {
      return clearTimeout(timer);
    };
  }, [open]);
  if (!open) return null;
  var activeSection = USER_GUIDE_SECTIONS.find(function (section) {
    return section.id === selected;
  }) || USER_GUIDE_SECTIONS[0];
  return ReactDOM.createPortal(/*#__PURE__*/React.createElement(ModalOverlay, {
    onClick: function onClick() {
      return setOpen(false);
    }
  }, /*#__PURE__*/React.createElement("div", {
    role: "dialog",
    "aria-modal": "true",
    "aria-label": "\u0631\u0627\u0647\u0646\u0645\u0627\u06CC \u0628\u0631\u0646\u0627\u0645\u0647",
    "data-testid": "user-guide",
    dir: "rtl",
    onClick: function onClick(event) {
      return event.stopPropagation();
    },
    className: "glass-panel border border-white/10 rounded-3xl w-[min(70rem,94vw)] h-[min(44rem,86vh)] flex flex-col overflow-hidden shadow-2xl text-right"
  }, /*#__PURE__*/React.createElement("div", {
    className: "flex items-center gap-4 px-6 py-4 border-b border-white/10 bg-white/[0.03] shrink-0"
  }, /*#__PURE__*/React.createElement("span", {
    className: "w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center shrink-0"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "book-open",
    className: "w-5 h-5 text-blue-300"
  })), /*#__PURE__*/React.createElement("div", {
    className: "flex-1 min-w-0"
  }, /*#__PURE__*/React.createElement("h2", {
    className: "text-lg font-black text-white"
  }, "\u0631\u0627\u0647\u0646\u0645\u0627\u06CC \u0628\u0631\u0646\u0627\u0645\u0647"), /*#__PURE__*/React.createElement("p", {
    className: "text-[11px] text-gray-400 truncate"
  }, "\u0645\u0648\u0636\u0648\u0639 \u0631\u0627 \u0627\u0632 \u0641\u0647\u0631\u0633\u062A \u0627\u0646\u062A\u062E\u0627\u0628 \u06A9\u0646\u06CC\u062F \u06CC\u0627 \u062C\u0633\u062A\u062C\u0648 \u06A9\u0646\u06CC\u062F\u061B \u06A9\u0644\u06CC\u062F F1 \u0627\u06CC\u0646 \u067E\u0646\u062C\u0631\u0647 \u0631\u0627 \u0628\u0627\u0632 \u0648 \u0628\u0633\u062A\u0647 \u0645\u06CC\u200C\u06A9\u0646\u062F.")), /*#__PURE__*/React.createElement("input", {
    id: "guide-search",
    "aria-label": "\u062C\u0633\u062A\u062C\u0648 \u062F\u0631 \u0631\u0627\u0647\u0646\u0645\u0627",
    value: query,
    onChange: function onChange(event) {
      return setQuery(event.target.value);
    },
    placeholder: "\u0645\u062B\u0644\u0627\u064B \u06A9\u0633\u0631\u06CC \u06CC\u0627 \u067E\u0634\u062A\u06CC\u0628\u0627\u0646",
    className: "w-52 shrink-0 bg-slate-900/90 border border-white/10 rounded-xl text-white text-sm p-2.5"
  }), /*#__PURE__*/React.createElement("button", {
    type: "button",
    "aria-label": "\u0628\u0633\u062A\u0646 \u0631\u0627\u0647\u0646\u0645\u0627",
    onClick: function onClick() {
      return setOpen(false);
    },
    className: "w-10 h-10 shrink-0 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:bg-red-500/20 hover:text-red-300 flex items-center justify-center transition-all"
  }, /*#__PURE__*/React.createElement("i", {
    "data-lucide": "x",
    className: "w-5 h-5"
  }))), /*#__PURE__*/React.createElement("div", {
    className: "flex-1 flex min-h-0"
  }, /*#__PURE__*/React.createElement("aside", {
    className: "w-72 shrink-0 border-l border-white/10 bg-black/20 overflow-y-auto custom-scroll p-4 space-y-4"
  }, GUIDE_CATEGORIES.map(function (category) {
    var items = USER_GUIDE_SECTIONS.filter(function (section) {
      return section.cat === category.id && (!needle || matches.includes(section));
    });
    if (!items.length) return null;
    return /*#__PURE__*/React.createElement("div", {
      key: category.id
    }, /*#__PURE__*/React.createElement("div", {
      className: "flex items-center gap-2 px-2 mb-2"
    }, /*#__PURE__*/React.createElement("i", {
      "data-lucide": category.icon,
      className: "w-4 h-4 text-blue-400"
    }), /*#__PURE__*/React.createElement("span", {
      className: "text-[11px] font-black text-blue-300 tracking-widest"
    }, category.title)), /*#__PURE__*/React.createElement("div", {
      className: "space-y-1"
    }, items.map(function (section) {
      return /*#__PURE__*/React.createElement("button", {
        key: section.id,
        type: "button",
        onClick: function onClick() {
          setSelected(section.id);
          setQuery('');
        },
        className: "w-full text-right px-3 py-2 rounded-xl text-sm font-bold transition-all ".concat(!needle && selected === section.id ? 'bg-blue-600/30 text-white border border-blue-500/40' : 'text-gray-400 hover:text-white hover:bg-white/5')
      }, section.title);
    })));
  }), needle && matches.length === 0 && /*#__PURE__*/React.createElement("p", {
    className: "text-xs text-gray-500 text-center pt-6"
  }, "\u0646\u062A\u06CC\u062C\u0647\u200C\u0627\u06CC \u062F\u0631 \u0641\u0647\u0631\u0633\u062A \u0646\u06CC\u0633\u062A.")), /*#__PURE__*/React.createElement("main", {
    className: "flex-1 min-w-0 overflow-y-auto custom-scroll p-6"
  }, needle ? matches.length === 0 ? /*#__PURE__*/React.createElement("p", {
    className: "text-gray-300 text-sm"
  }, "\u0646\u062A\u06CC\u062C\u0647\u200C\u0627\u06CC \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F\u061B \u0639\u0628\u0627\u0631\u062A \u062F\u06CC\u06AF\u0631\u06CC \u0631\u0627 \u0627\u0645\u062A\u062D\u0627\u0646 \u06A9\u0646\u06CC\u062F.") : /*#__PURE__*/React.createElement("div", {
    className: "space-y-4"
  }, matches.map(function (section) {
    return /*#__PURE__*/React.createElement(UserGuideArticle, {
      key: section.id,
      section: section
    });
  })) : /*#__PURE__*/React.createElement(UserGuideArticle, {
    section: activeSection
  }))))), document.body);
};
