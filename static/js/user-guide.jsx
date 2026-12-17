// نسخه: 0.108
// راهنمای آفلاین: متن هر بخش را همراه با تغییر رفتار همان بخش بازبینی کنید.
const USER_GUIDE_SECTIONS = [
  {id:'start', cat:'basics', title:'شروع و داشبورد', paragraphs:[
    'پس از ورود، داشبورد خلاصه‌ای از بخش‌های در دسترس را نمایش می‌دهد. گزینه‌های منو به سطح دسترسی حساب شما بستگی دارند.',
    'وضعیت اتصال سرور در کنار منو نمایش داده می‌شود؛ برای ثبت تغییرات به اتصال سرور نیاز است.',
    'برای اجرای آفلاین نسخه منبع در ویندوز، فایل tools/run_warehouse.bat کتابخانه‌های همراه را بررسی و نصب می‌کند؛ Python 3.12 یا 3.13 شصت‌وچهار بیتی و MySQL جداگانه لازم‌اند. برنامه پس از اجرا در پنجره WebView2 (بدون تب مرورگر) باز می‌شود و در صورت نبودن WebView2 به‌صورت خودکار در مرورگر پیش‌فرض باز می‌شود. برای ساخت نسخه پوشه‌ای و ZIP از tools/build_offline.bat استفاده کنید؛ راهنمای نصب جزئیات اتصال و انتقال را توضیح می‌دهد.',
    'پیش از دریافت نسخه جدید، طبق راهنمای نصب با safe_config_update.bat از تنظیمات اتصال پشتیبان محافظت‌شده بگیرید؛ بازیابی به همان حساب ویندوز و مسیر پروژه وابسته است و اتصال تضمین نمی‌شود.',
    'برای ثبت یا بازیابی رمز اتصال MySQL در ویندوز از tools/configure_database.bat با حساب اجرای برنامه استفاده کنید. رمز موجود در صفحه نمایش داده نمی‌شود؛ انتقال به حساب یا دستگاه دیگر ممکن است به ورود دوباره نیاز داشته باشد. فایل قدیمی حاوی رمز آشکار خودکار حذف نمی‌شود؛ راهنمای نصب را بخوانید.'
  ]},
  {id:'entry', cat:'stock', title:'ورود قطعه و سبد ورود', paragraphs:[
    'در ورود قطعه، مشخصات، محل، تعداد و اطلاعات خرید را وارد و ثبت کنید. برای اصلاح قطعه موجود از دکمه ویرایش همان ردیف استفاده کنید.',
    'برای افزودن موجودی قطعه موجود، دکمه افزودن موجودی ردیف را بزنید، اطلاعات ورود را وارد و به سبد اضافه کنید. ردیف‌های سبد را می‌توان قبل از ثبت ویرایش یا حذف کرد.',
    '«ادامه کار» سبد را ثبت یا پاک نمی‌کند. چاپ پیش‌نویس ثبت نشده و بدون قیمت است؛ ثبت نهایی موجودی را تغییر می‌دهد. برگه‌های ثبت‌شده از بخش برگه‌های ورود برای چاپ مجدد در دسترس‌اند.',
    'اگر نتیجه ثبت نامشخص شد، پیش از تلاش مجدد تاریخچه را بررسی کنید. فیلترهای جستجو در همه دسته‌ها جستجو می‌کنند و دسته فرم ثبت را تغییر نمی‌دهند.'
  ]},
  {id:'minimum', cat:'stock', title:'حداقل موجودی، کسری و نقطه سفارش', paragraphs:[
    'حداقل صفر هشدار کسری آن قطعه را خاموش می‌کند؛ حتی موجودی صفر در فهرست و چاپ کسری نمی‌آید. برای حداقل مثبت، موجودی کمتر یا مساوی حداقل در فهرست کسری قرار می‌گیرد.',
    'حداقل ثبت‌نشده در داده‌های قدیمی «نامشخص» است و با صفر صریح یکسان نیست. خاموش کردن هشدار اجازه برداشت بیشتر از موجودی واقعی را نمی‌دهد.'
  ]},
  {id:'withdraw', cat:'stock', title:'برداشت قطعه', paragraphs:[
    'قطعات موردنیاز را جستجو و به فهرست برداشت اضافه کنید، تعداد را بررسی و برداشت را ثبت کنید. امکان چاپ حواله برداشت وجود دارد.',
    'اگر موجودی کافی نباشد، برداشت ثبت نمی‌شود؛ مقدار را اصلاح کنید یا ابتدا موجودی را افزایش دهید.'
  ]},
  {id:'inventory', cat:'stock', title:'موجودی و آمار', paragraphs:[
    'در این بخش خلاصه موجودی، آمار و فهرست کسری و سفارش را ببینید. گزارش‌ها امکان چاپ یا خروجی اکسل دارند.',
    'اطلاعات خرید تاریخی با نرخ روز جایگزین نمی‌شود. برای معنی نقطه سفارش، بخش حداقل موجودی را بخوانید.'
  ]},
  {id:'projects', cat:'projects', title:'مدیریت پروژه‌ها', paragraphs:[
    'پروژه بسازید و فهرست قطعات موردنیاز آن را تنظیم کنید. هنگام کسر برای تعداد پروژه، موجودی قطعات بررسی می‌شود.',
    'در صورت کمبود، کسر انجام نمی‌شود؛ ابتدا موجودی را تأمین یا تعداد موردنیاز را اصلاح کنید.'
  ]},
  {id:'log', cat:'stock', title:'تاریخچه تراکنش‌ها', paragraphs:[
    'در تاریخچه می‌توانید ورود، برداشت و تغییرات ثبت‌شده را ببینید و با فیلترها دنبال کنید. ثبت اولیه قطعه نیز در صورت باقی بودن رکورد در تاریخچه قابل بررسی است.',
    'حذف تراکنش می‌تواند موجودی را معکوس اصلاح کند. پیش از ویرایش یا حذف، اثر آن را بررسی کنید؛ تاریخچه حذف‌شده لزوماً قابل بازیابی نیست.'
  ]},
  {id:'contacts', cat:'stock', title:'تامین‌کنندگان و مخاطبان', paragraphs:[
    'اطلاعات مخاطبان و فروشندگان را ثبت، جستجو یا ویرایش کنید. انتخاب فروشنده در فرم ورود از فهرست مخاطبان انجام می‌شود.'
  ]},
  {id:'users', cat:'system', title:'کاربران و دسترسی', paragraphs:[
    'در بخش کاربران، حساب‌ها و دسترسی بخش‌های مختلف مدیریت می‌شوند. نمایش گزینه‌های برنامه برای هر کاربر به دسترسی او بستگی دارد.',
    'دیدن فهرست کاربران و ساختن، ویرایش یا حذف حساب فقط برای مدیر و کاربری است که مجوز «کاربران» دارد؛ این محدودیت در خود سرور بررسی می‌شود، نه فقط پنهان‌کردن دکمه. اگر مجوز ندارید، حتی با فرستادن درخواست مستقیم هم رد می‌شوید.',
    'تغییر دسترسی یا رمز را با دقت انجام دهید و اطلاعات ورود را در اختیار افراد غیرمجاز نگذارید.',
    'در بانک تازه حساب اولیه admin با رمز admin ساخته می‌شود. این رمز ساده است؛ پس از نخستین ورود فوراً آن را تغییر دهید. برای حذف کاربران دیگر در بانک موجود، ابتدا پشتیبان بگیرید و راهنمای ابزار tools/reset_users.bat را بخوانید.',
    'رمزهای قبلی هنگام ورود موفق همان کاربر به روش امن‌تر تبدیل می‌شوند؛ رمز کاربر عوض نمی‌شود. رمزهای تبدیل‌نشده و نسخه‌های پشتیبان قدیمی همچنان روش قبلی را دارند. نسخه قدیمی برنامه ممکن است رمز تبدیل‌شده را نشناسد؛ پیش از به‌روزرسانی از بانک پشتیبان بگیرید.'
  ]},
  {id:'settings', cat:'system', title:'تنظیمات و تنظیمات سرور', paragraphs:[
    'تنظیمات برنامه برای مدیریت دسته‌ها و گزینه‌های مورد استفاده در فرم‌هاست. پیش از حذف یا تغییر گزینه‌ها، اثر آن بر اطلاعات موجود را بررسی کنید.',
    'تنظیمات سرور مشخصات اتصال به پایگاه داده را نگه می‌دارد. تغییر نادرست آن ممکن است اتصال را قطع کند؛ پیش از تغییر، تنظیمات فعلی را نزد مسئول سیستم بررسی کنید.',
    'در بخش دسترسی سایت‌ها، وقتی محافظت فعال است، فهرست خالی یعنی سایت جداگانه مجاز نیست. در صورت نیاز، آدرس دقیق HTTPS سایت مورد اعتماد را هر کدام در یک خط وارد و جداگانه ذخیره کنید. آدرس اشتباه می‌تواند دسترسی را قطع یا امنیت را کم کند.',
    'دکمه خاموش‌کردن محافظت پس از هشدار، دسترسی مرورگری سایت‌های دیگر را باز می‌کند و امنیت را کاهش می‌دهد. آدرس‌های قبلی حفظ می‌شوند و می‌توان محافظت را دوباره فعال کرد. این تنظیم به‌تنهایی برنامه را اینترنتی نمی‌کند.'
  ]},
  {id:'print', cat:'projects', title:'چاپ گزارش‌ها و پروفایل چاپ', paragraphs:[
    'در پیش‌نمایش چاپ هر گزارش، چشم کنار هر عنوان ستون را از چاپ حذف یا برمی‌گرداند و لبه ستون عرض آن را تغییر می‌دهد. تنظیمات هر گزارش برای همان کاربر در سرور ذخیره می‌شود و در پنجره بعدی همان گزارش برمی‌گردد؛ کاربران دیگر تنظیمات جداگانه دارند.',
    'دکمه «بازگشت به تنظیمات اولیه» ستون‌ها و عرض‌ها را به حالت پیش‌فرض برمی‌گرداند. در نمای نهایی و در چاپ، ستون‌های پنهان واقعاً حذف می‌شوند؛ شمارنده کنار نوار تعداد ستون‌های پنهان را نشان می‌دهد تا اطلاعات ناخواسته از چاپ جا نیفتد.',
    '«ذخیره پروفایل» تنظیمات فعلی را در یک فایل JSON روی سیستم شما ذخیره می‌کند و «بارگذاری پروفایل» همان فایل را برمی‌گرداند. فایل پیش از اعمال بررسی می‌شود و فایل نامعتبر یا مربوط به گزارش دیگر تغییری ایجاد نمی‌کند.',
    'برگه BOM پروژه سه ستون تازه دارد: موجودی فعلی، وضعیت تامین (کافی یا مقدار کسری) و جمع ارزش ردیف به دلار. موجودی همان لحظه‌ای است که پروژه باز شده؛ برای عدد تازه، پروژه را دوباره باز کنید. برگه لیست سفارش خرید کسری انبار هم محل انبار و نقطه سفارش را نشان می‌دهد.',
    'اگر سطح دسترسی شما بازگشت به تنظیمات اولیه را تغییر نداد، گزارش‌ها همان‌طور که هستند چاپ می‌شوند؛ تنظیمات ذخیره‌شده روی چاپ خودتان اثری ندارد.'
  ]},
  {id:'backup', cat:'system', title:'پشتیبان‌گیری و بازیابی', paragraphs:[
    'در پشتیبان‌گیری می‌توانید نسخه پشتیبان بسازید، فهرست فایل‌ها را ببینید و فایل را دانلود یا برای بازیابی انتخاب کنید.',
    'بازیابی می‌تواند داده‌های فعلی را جایگزین کند؛ پیش از آن از اطلاعات فعلی نسخه پشتیبان بگیرید و فایل مناسب را با دقت انتخاب کنید.',
    'اگر فایل تنظیمات سرور قابل خواندن نباشد، پشتیبان‌گیری و بازیابی با خطا متوقف می‌شوند؛ تنظیمات را پیش از تلاش دوباره بررسی کنید.',
    'پروفایل‌های چاپ داده برنامه نیستند و در پشتیبان بانک نمی‌آیند؛ برای نگه‌داری آن‌ها از دکمه ذخیره پروفایل در پیش‌نمایش چاپ استفاده کنید.'
  ]}
];

// دسته‌بندی مدرن راهنما: هر بخش زیر یکی از این ۴ دسته است.
const GUIDE_CATEGORIES = [
  { id: 'basics', title: 'شروع و کلیات', icon: 'sparkles', sections: ['start'] },
  { id: 'stock', title: 'انبار و قطعات', icon: 'package', sections: ['entry', 'minimum', 'withdraw', 'inventory', 'log', 'contacts'] },
  { id: 'projects', title: 'پروژه‌ها و چاپ', icon: 'printer', sections: ['projects', 'print'] },
  { id: 'system', title: 'مدیریت سیستم', icon: 'settings', sections: ['users', 'settings', 'backup'] }
];

const UserGuideArticle = ({ section }) => (
  <article id={'guide-' + section.id} data-testid={'guide-' + section.id} className="glass-panel border border-white/10 rounded-2xl p-5">
    <h2 className="text-lg font-bold text-cyan-300 mb-3">{section.title}</h2>
    {section.paragraphs.map((paragraph, index) => <p key={index} className="text-sm text-gray-200 leading-7 mt-2">{paragraph}</p>)}
  </article>
);

// ----------------------------------------------------------------------------------------------------
// [تگ: پاپ‌آپ راهنمای برنامه]
// راهنما دیگر تب بدنه نیست: با آیکون هدر، کلید F1 یا رویداد open-user-guide باز می‌شود.
// چیدمان دو ستونه: فهرست دسته‌ها/بخش‌ها در راست، متن بخش انتخابی در چپ (RTL).
// ----------------------------------------------------------------------------------------------------
const UserGuideModal = () => {
  const [open, setOpen] = React.useState(false);
  const [selected, setSelected] = React.useState('start');
  const [query, setQuery] = React.useState('');
  const normalize = value => value.toLowerCase().replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/\u200c/g, ' ').trim();
  const needle = normalize(query);
  const matches = needle ? USER_GUIDE_SECTIONS.filter(section => normalize([section.title, ...section.paragraphs].join(' ')).includes(needle)) : [];

  React.useEffect(() => {
    const onOpen = event => {
      if (event.detail) setSelected(event.detail);
      setQuery('');
      setOpen(true);
    };
    const onKeyDown = event => {
      if (event.key === 'F1') {
        event.preventDefault(); // جلوگیری از راهنمای مرورگر
        setOpen(isOpen => !isOpen);
      }
    };
    window.addEventListener('open-user-guide', onOpen);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('open-user-guide', onOpen);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  React.useEffect(() => {
    if (!open) return undefined;
    const timer = setTimeout(() => { if (window.lucide) window.lucide.createIcons(); }, 50);
    return () => clearTimeout(timer);
  }, [open]);

  if (!open) return null;
  const activeSection = USER_GUIDE_SECTIONS.find(section => section.id === selected) || USER_GUIDE_SECTIONS[0];
  return ReactDOM.createPortal(
    <ModalOverlay onClick={() => setOpen(false)}>
      <div role="dialog" aria-modal="true" aria-label="راهنمای برنامه" data-testid="user-guide" dir="rtl"
           onClick={event => event.stopPropagation()}
           className="glass-panel border border-white/10 rounded-3xl w-[min(70rem,94vw)] h-[min(44rem,86vh)] flex flex-col overflow-hidden shadow-2xl text-right">
        {/* هدر پاپ‌آپ: عنوان + جستجو + بستن */}
        <div className="flex items-center gap-4 px-6 py-4 border-b border-white/10 bg-white/[0.03] shrink-0">
          <span className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center shrink-0"><i data-lucide="book-open" className="w-5 h-5 text-blue-300"></i></span>
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-black text-white">راهنمای برنامه</h2>
            <p className="text-[11px] text-gray-400 truncate">موضوع را از فهرست انتخاب کنید یا جستجو کنید؛ کلید F1 این پنجره را باز و بسته می‌کند.</p>
          </div>
          <input id="guide-search" aria-label="جستجو در راهنما" value={query} onChange={event => setQuery(event.target.value)}
                 placeholder="مثلاً کسری یا پشتیبان" className="w-52 shrink-0 bg-slate-900/90 border border-white/10 rounded-xl text-white text-sm p-2.5" />
          <button type="button" aria-label="بستن راهنما" onClick={() => setOpen(false)}
                  className="w-10 h-10 shrink-0 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:bg-red-500/20 hover:text-red-300 flex items-center justify-center transition-all">
            <i data-lucide="x" className="w-5 h-5"></i>
          </button>
        </div>
        {/* بدنه دو ستونه */}
        <div className="flex-1 flex min-h-0">
          <aside className="w-72 shrink-0 border-l border-white/10 bg-black/20 overflow-y-auto custom-scroll p-4 space-y-4">
            {GUIDE_CATEGORIES.map(category => {
              const items = USER_GUIDE_SECTIONS.filter(section => section.cat === category.id && (!needle || matches.includes(section)));
              if (!items.length) return null;
              return (
                <div key={category.id}>
                  <div className="flex items-center gap-2 px-2 mb-2"><i data-lucide={category.icon} className="w-4 h-4 text-blue-400"></i>
                    <span className="text-[11px] font-black text-blue-300 tracking-widest">{category.title}</span></div>
                  <div className="space-y-1">
                    {items.map(section => (
                      <button key={section.id} type="button" onClick={() => { setSelected(section.id); setQuery(''); }}
                        className={`w-full text-right px-3 py-2 rounded-xl text-sm font-bold transition-all ${!needle && selected === section.id ? 'bg-blue-600/30 text-white border border-blue-500/40' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
                        {section.title}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
            {needle && matches.length === 0 && <p className="text-xs text-gray-500 text-center pt-6">نتیجه‌ای در فهرست نیست.</p>}
          </aside>
          <main className="flex-1 min-w-0 overflow-y-auto custom-scroll p-6">
            {needle ? (matches.length === 0
              ? <p className="text-gray-300 text-sm">نتیجه‌ای پیدا نشد؛ عبارت دیگری را امتحان کنید.</p>
              : <div className="space-y-4">{matches.map(section => <UserGuideArticle key={section.id} section={section} />)}</div>)
              : <UserGuideArticle section={activeSection} />}
          </main>
        </div>
      </div>
    </ModalOverlay>, document.body);
};
