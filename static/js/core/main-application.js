// ====================================================================================================
// نسخه: 0.131
// فایل: core/main-application.js
// تهیه کننده: ------
//
// توضیحات کلی فایل:
// این فایل نقطه ورود اصلی (Entry Point) منطق جاوااسکریپت در سمت کلاینت است.
// تمام کامپوننت‌های اصلی برنامه در اینجا تجمیع و مدیریت می‌شوند.
//
// وظایف کلیدی:
// ۱. مدیریت احراز هویت (Login/Logout) و نمایش صفحه ورود در صورت عدم دسترسی.
// ۲. پیاده‌سازی ساختار کلی Layout (سایدبار، هدر و ناحیه محتوای اصلی).
// ۳. مدیریت مسیریابی داخلی (Routing) بین صفحات مختلف (داشبورد، ورود کالا و...).
// ۴. مدیریت وضعیت‌های جهانی برنامه (Global State) مثل اطلاعات کاربر، تنظیمات سرور و اعلان‌ها.
// ۵. پیاده‌سازی اجزای بصری مشترک مانند پس‌زمینه متحرک (AppBackground) و سیستم اعلان (Toast).
// ====================================================================================================

// [تگ: MAIN_APP]
// طراحی بصری اختصاصی H&Y با منطق دقیق فایل مرجع
// اصلاح شده: استفاده از لوگو در پس‌زمینه و افزایش غلظت پنل‌های شیشه‌ای
// تغییر جدید: عدم نمایش گزینه تغییر گذرواژه برای ادمین در منوی پروفایل
// سازگاری با MySQL: اضافه شدن روت صفحه تنظیمات سرور

// استخراج هوک‌های ضروری از کتابخانه React
const { useState, useEffect, useCallback, useMemo, useRef } = React;

// نسخهٔ نمایش‌داده‌شده در پایین سایدبار (۰.۱۸۳). درخواست صاحب پروژه: «هر بار ورژن می‌دی عددشو
// اصلاح کن»؛ تستر Tester/test_sidebar_footer.py این عدد را با هدر همهٔ فایل‌های نسخه‌دار و بج
// README مقایسه می‌کند، پس اگر در آپدیت بعدی فراموش شود، مجموعهٔ تست قرمز می‌شود.
const APP_VERSION = '0.2.30';

// ----------------------------------------------------------------------------------------------------
// [تگ: کامپوننت اصلی (App)]
// این بخش مغز اصلی برنامه است که تمام بخش‌ها را به هم متصل می‌کند.
// شامل مدیریت State های سراسری، روتینگ و رندرینگ نهایی.
// ----------------------------------------------------------------------------------------------------
const App = () => {
  // ------------------------------------------------------------------------------------------------
  // [تگ: مدیریت وضعیت (Global State)]
  // ------------------------------------------------------------------------------------------------
  const [notifyState, setNotifyState] = useState({ isOpen: false, title: '', message: '', type: 'success' });
  const [dialogConfig, setDialogConfig] = useState({ isOpen: false, title: "", message: "", type: "danger", resolve: null });
  const [activeTab, setActiveTab] = useState('dashboard'); // تب فعال فعلی (صفحه‌ای که کاربر می‌بیند)
  const [projectRequest, setProjectRequest] = useState(null); // درخواست یک عملیات از Entry به صفحهٔ Projects
  const [serverStatus, setServerStatus] = useState(false); // وضعیت اتصال به سرور (آنلاین/آفلاین)
  const [user, setUser] = useState(null); // اطلاعات کاربر لاگین شده
  const [globalConfig, setGlobalConfig] = useState(null); // تنظیمات قطعات دریافتی از سرور
  const [projectConfig, setProjectConfig] = useState(null); // تنظیمات مستقل دسته‌های پروژه
  const [showExitConfirm, setShowExitConfirm] = useState(false); // نمایش مودال خروج
  const [exitLoading, setExitLoading] = useState(false); // وضعیت لودینگ هنگام خروج
  const [currentTime, setCurrentTime] = useState(new Date()); // ساعت سیستم
  const [showPassModal, setShowPassModal] = useState(false); // نمایش مودال تغییر رمز
  const [showAccountModal, setShowAccountModal] = useState(false); // نمایش مودال حساب و لایسنس من (۰.۱۷۴)
  const [licenseStatus, setLicenseStatus] = useState(null); // وضعیت لایسنس/آزمایشی از سرور؛ null یعنی هنوز خوانده نشده
  const [userMenuOpen, setUserMenuOpen] = useState(false); // باز/بسته بودن منوی دراپ‌داون کاربر
  const [sidebarOpen, setSidebarOpen] = useState(false); // منوی جمع‌شونده فقط در عرض‌های کوچک
  
  const toastTimerRef = useRef(null);
  const userMenuRef = useRef(null);
  const sidebarRef = useRef(null);
  const menuButtonRef = useRef(null);
  const sidebarWasOpenRef = useRef(false);
  const projectRequestSequence = useRef(0);

  // بستن منوی کاربر هنگام کلیک در خارج از آن
  useEffect(() => {
    const handleOutside = (e) => { if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setUserMenuOpen(false); };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  // درگوشی سایدبار از جریان صفحه خارج می‌شود؛ focus و Escape داخل drawer می‌مانند.
  useEffect(() => {
    if (!sidebarOpen) {
      if (sidebarWasOpenRef.current && window.innerWidth < 1024) menuButtonRef.current?.focus();
      sidebarWasOpenRef.current = false;
      return undefined;
    }
    sidebarWasOpenRef.current = true;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusable = () => Array.from(sidebarRef.current?.querySelectorAll('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])') || [])
      .filter(element => !element.disabled && element.getAttribute('aria-hidden') !== 'true');
    focusable()[0]?.focus();
    const handleSidebarKeys = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setSidebarOpen(false);
        return;
      }
      if (event.key !== 'Tab') return;
      const items = focusable();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', handleSidebarKeys);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleSidebarKeys);
    };
  }, [sidebarOpen]);

  // اگر drawer باز است و عرض به دسکتاپ برسد، حالت موبایل و قفل اسکرول باقی نماند.
  useEffect(() => {
    const closeOnDesktop = () => {
      if (window.innerWidth >= 1024) setSidebarOpen(false);
    };
    window.addEventListener('resize', closeOnDesktop);
    return () => window.removeEventListener('resize', closeOnDesktop);
  }, []);

  // ------------------------------------------------------------------------------------------------
  // [تگ: توابع کمکی سراسری]
  // این توابع از طریق Context به تمام زیرمجموعه‌ها پاس داده می‌شوند.
  // ------------------------------------------------------------------------------------------------
  const showNotify = useCallback((title, message, type = 'success') => { 
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setNotifyState({ isOpen: true, title, message, type }); 
    if (type === 'success' || type === 'info') {
        toastTimerRef.current = setTimeout(() => { setNotifyState(prev => ({ ...prev, isOpen: false })); }, 2500);
    }
  }, []);

  const closeNotify = useCallback(() => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = null;
    setNotifyState(prev => ({ ...prev, isOpen: false }));
  }, []);
  useEffect(() => () => { if (toastTimerRef.current) clearTimeout(toastTimerRef.current); }, []);
  const notifyValue = useMemo(() => ({ show: showNotify }), [showNotify]);
  
  // تابع پرسش دیالوگ (Promise-based) که منتظر پاسخ کاربر می‌ماند
  const ask = useCallback((title, message, type="danger") => new Promise((resolve) => setDialogConfig({ isOpen: true, title, message, type, resolve })), []);
  const dialogValue = useMemo(() => ({ ask }), [ask]);
  const closeDialog = (result) => { if (dialogConfig.resolve) dialogConfig.resolve(result); setDialogConfig(prev => ({ ...prev, isOpen: false, resolve: null })); };

  // تابع بررسی سطح دسترسی کاربر (Permission Check)
  const hasPerm = useCallback((key) => {
    if (!user) return false;
    if (user.role === 'admin') return true; // ادمین دسترسی کامل دارد
    if (!user.permissions || typeof user.permissions !== 'object') return false;
    return !!user.permissions[key];
  }, [user]);

  // عملیات ردیف پروژه در Entry همان صفحهٔ Projects را با شناسه و عمل موردنظر باز می‌کند.
  const openProject = useCallback((projectId, action = 'bom') => {
    if (!projectId) return;
    if (!hasPerm('projects')) {
      showNotify('دسترسی لازم نیست', 'برای باز کردن پروژه به مجوز مدیریت پروژه‌ها نیاز دارید.', 'error');
      return;
    }
    projectRequestSequence.current += 1;
    setProjectRequest({ projectId, action, key: projectRequestSequence.current });
    setActiveTab('projects');
  }, [hasPerm, showNotify]);
  const clearProjectRequest = useCallback(() => setProjectRequest(null), []);

  // وضعیت لایسنس از سرور (دروازهٔ لایسنس)؛ سرور تنها مرجع حقیقت است
  const refreshLicenseStatus = useCallback(async () => {
    try {
      const data = window.WarehouseLicense ? await window.WarehouseLicense.fetchLicenseStatus() : null;
      if (data) setLicenseStatus(data);
      return data;
    } catch (e) { return null; }
  }, []);

  const onLicenseActivated = useCallback((fresh) => {
    if (fresh && fresh.modules) setLicenseStatus(fresh);
    else refreshLicenseStatus();
  }, [refreshLicenseStatus]);

  // خلاصهٔ کوتاه زمان باقی‌مانده برای پایین سایدبار (۰.۱۸۳): «۱۲ روز مانده» با رنگ هشدار
  const licenseRemaining = useMemo(
    () => (window.licenseRemainingSummary ? window.licenseRemainingSummary(licenseStatus) : null),
    [licenseStatus],
  );

  // ماژول لایسنس‌دار است؟ تا وضعیت خوانده نشده، خوش‌بینانه باز است تا صفحه چشمک نزند
  const hasLicenseModule = useCallback((key) => {
    if (!licenseStatus || !licenseStatus.modules) return true;
    const entry = licenseStatus.modules[key];
    return !!(entry && entry.active);
  }, [licenseStatus]);

  // ------------------------------------------------------------------------------------------------
  // [تگ: اثرات جانبی (Effects)]
  // ------------------------------------------------------------------------------------------------
  
  // ۱. بروزرسانی ساعت سیستم هر ثانیه
  useEffect(() => { const t = setInterval(() => setCurrentTime(new Date()), 1000); return () => clearInterval(t); }, []);
  
  // ۲. بازگشت خودکار به صفحه ورود وقتی نشست منقضی یا نامعتبر شود
  useEffect(() => {
    window.__onAuthExpired = () => { clearAuthToken(); setUser(null); setActiveTab('dashboard'); setSidebarOpen(false); };
    return () => { delete window.__onAuthExpired; };
  }, []);

  // ۲ب. وضعیت لایسنس هنگام بارگذاری و وقتی سرور ۴۰۲ لایسنس برگرداند تازه می‌شود
  useEffect(() => { refreshLicenseStatus(); }, [refreshLicenseStatus]);
  useEffect(() => {
    window.__onLicenseRequired = () => { refreshLicenseStatus(); };
    return () => { delete window.__onLicenseRequired; };
  }, [refreshLicenseStatus]);
  useEffect(() => { if (user) refreshLicenseStatus(); }, [user, refreshLicenseStatus]);

  // ۳. بررسی وضعیت سرور (Heartbeat) هر ۵ ثانیه
  useEffect(() => { 
    const check = () => fetchAPI('/heartbeat', { method: 'POST' }).then(() => setServerStatus(true)).catch(() => setServerStatus(false));
    check(); const i = setInterval(check, 5000); return () => clearInterval(i); 
  }, []);
  
  // آیکون‌های سفارشی فقط پس از ورود خوانده می‌شوند و با خروج از حافظه پاک می‌شوند.
  useEffect(() => {
    if (window.CustomIcons) window.CustomIcons.activate(user);
  }, [user]);

  // ۴. دریافت تنظیمات پس از ورود (این مسیر توکن لازم دارد؛ قبل از ورود ۴۰۱ می‌شود)
  useEffect(() => {
    if (!user) return undefined;
    let cancelled = false;
    fetchAPI('/settings/config')
      .then(({ ok, data }) => { if (ok && !cancelled) setGlobalConfig(data); })
      .catch(() => {});
    fetchAPI('/settings/config?scope=projects')
      .then(({ ok, data }) => { if (ok && !cancelled) setProjectConfig(data); })
      .catch(() => { if (!cancelled) setProjectConfig({}); });
    return () => { cancelled = true; };
  }, [user]);
  
  // ۵. ارسال سیگنال بسته شدن کلاینت به سرور هنگام بستن پنجره
  useEffect(() => { const h = () => fetch(`${API_URL}/client_closed`, { method: 'POST', keepalive: true, body: JSON.stringify({ reason: 'unload' }) }); window.addEventListener('beforeunload', h); return () => window.removeEventListener('beforeunload', h); }, []);
  
  // ۶. رفرش کردن آیکون‌ها هنگام تغییر تب
  useEffect(() => { setTimeout(() => { if (window.lucide) window.lucide.createIcons(); }, 50); }, [activeTab, user, userMenuOpen]);

  // ------------------------------------------------------------------------------------------------
  // [تگ: توابع خروج]
  // ------------------------------------------------------------------------------------------------
  const handleExitRequest = () => { setUserMenuOpen(false); setShowExitConfirm(true); };
  const performExit = () => fetchAPI('/exit_app', { method: 'POST' }).finally(() => window.close());
  
  const performBackupAndExit = async () => {
    setExitLoading(true);
    try { 
      const { ok } = await fetchAPI('/backup/create', { method: 'POST', body: { username: user ? user.username : 'System' } }); 
      if (ok) performExit(); 
      else { showNotify('خطا', 'مشکل در ایجاد بک‌آپ', 'error'); setExitLoading(false); setShowExitConfirm(false); } 
    } 
    catch (e) { showNotify('خطا', 'خطای شبکه در بک‌آپ گیری', 'error'); setExitLoading(false); setShowExitConfirm(false); }
  };

  const handleLogout = () => {
    // ابطال نشست در سرور و پاک کردن توکن، بعد بازگشت به صفحه ورود
    fetchAPI('/logout', { method: 'POST' }).catch(() => {});
    clearAuthToken();
    setUserMenuOpen(false); setSidebarOpen(false); setUser(null); setActiveTab('dashboard');
  };

  // ------------------------------------------------------------------------------------------------
  // [تگ: رندر شرطی - صفحه لاگین]
  // اگر کاربری لاگین نکرده باشد، فقط صفحه لاگین نمایش داده می‌شود.
  // ------------------------------------------------------------------------------------------------
  if (!user) {
    // تا وضعیت لایسنس خوانده نشده، صفحهٔ ورود چشمک نزند
    if (!licenseStatus) return <div className="flex h-screen items-center justify-center text-white font-black animate-pulse bg-[#020617]">H&Y SYSTEM INITIALIZING...</div>;
    // بی‌لایسنس و بی‌آزمایشی: دروازهٔ فعال‌سازی به‌جای صفحهٔ ورود (کد سیستم همین کامپیوتر)
    if (!licenseStatus.licensed && window.LicenseGate) return (
      <NotificationContext.Provider value={notifyValue}>
        <window.LicenseGate status={licenseStatus} onActivated={onLicenseActivated} />
        <NexusToast isOpen={notifyState.isOpen} onClose={closeNotify} title={notifyState.title} message={notifyState.message} type={notifyState.type} />
      </NotificationContext.Provider>
    );
    return (
      <NotificationContext.Provider value={notifyValue}>
        <LoginPage onLogin={setUser} />
        <NexusToast isOpen={notifyState.isOpen} onClose={closeNotify} title={notifyState.title} message={notifyState.message} type={notifyState.type} />
      </NotificationContext.Provider>
    );
  }

  // اگر تنظیمات هنوز لود نشده باشد، صفحه لودینگ نمایش داده می‌شود
  if (user && !globalConfig) return <div className="flex h-screen items-center justify-center text-white font-black animate-pulse bg-[#020617]">H&Y SYSTEM INITIALIZING...</div>;

  // ------------------------------------------------------------------------------------------------
  // [تگ: رندر اصلی برنامه (Layout)]
  // ساختار اصلی شامل سایدبار، هدر و ناحیه محتوا
  // ------------------------------------------------------------------------------------------------
  return (
    <NotificationContext.Provider value={notifyValue}>
      <DialogContext.Provider value={dialogValue}>
        <AppBackground />
        
        {/* کامپوننت‌های سراسری: تست، دیالوگ، خروج */}
        <NexusToast isOpen={notifyState.isOpen} onClose={closeNotify} title={notifyState.title} message={notifyState.message} type={notifyState.type} />
        <ConfirmDialog isOpen={dialogConfig.isOpen} title={dialogConfig.title} message={dialogConfig.message} type={dialogConfig.type} onConfirm={() => closeDialog(true)} onCancel={() => closeDialog(false)} />
        <ExitDialog isOpen={showExitConfirm} onClose={() => setShowExitConfirm(false)} onConfirm={performExit} onBackupAndExit={performBackupAndExit} title="خروج از سیستم" message="آیا می‌خواهید قبل از خروج، نسخه پشتیبان تهیه شود؟" loading={exitLoading} />
        {/* پاپ‌آپ راهنمای برنامه (آیکون هدر + کلید F1 + رویداد open-user-guide) */}
        <UserGuideModal />
        
        <div className="app-shell flex h-screen min-h-0 overflow-hidden text-gray-300 font-sans relative z-10">
          {sidebarOpen && <div className="app-sidebar-backdrop fixed inset-0 z-50 bg-black/70 backdrop-blur-sm lg:hidden" aria-hidden="true" onClick={() => setSidebarOpen(false)}></div>}
          
          {/* ---------------------------------------------------------------------------------- */}
          {/* [تگ: سایدبار کناری]                                                                */}
          {/* منوی ناوبری سمت راست (به دلیل راست‌چین بودن) شامل لوگو و لینک‌های دسترسی سریع      */}
          {/* ---------------------------------------------------------------------------------- */}
          <aside id="app-navigation" ref={sidebarRef} data-testid="app-sidebar" aria-label="ناوبری اصلی"
            className={`app-sidebar fixed inset-y-0 right-0 z-[60] w-72 max-w-[calc(100vw-2rem)] flex flex-col border-l border-white/5 bg-[#020617]/95 backdrop-blur-3xl shrink-0 h-full min-h-0 shadow-2xl transition-transform duration-200 lg:sticky lg:bottom-auto lg:right-auto lg:top-0 lg:z-auto lg:translate-x-0 lg:visible lg:pointer-events-auto ${sidebarOpen ? 'translate-x-0 visible pointer-events-auto' : 'translate-x-full invisible pointer-events-none'}`}>
            {/* لوگو و وضعیت سرور */}
            <div className="flex flex-col items-center justify-center border-b border-white/5 py-8 sm:py-10 relative shrink-0">
              <button type="button" onClick={() => setSidebarOpen(false)} aria-label="بستن منو" className="lg:hidden absolute left-3 top-3 w-9 h-9 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:text-white hover:bg-white/10 flex items-center justify-center"><i data-lucide="x" className="w-5 h-5"></i></button>
              <img 
                src="/static/logo.png" 
                alt="H&Y" 
                className="h-16 w-auto object-contain drop-shadow-xl" 
                onError={(e) => { e.target.style.display='none'; e.target.parentElement.innerHTML = '<h1 class="text-3xl font-black text-blue-500">H&Y</h1>'; }}
              />
              <div className="flex items-center gap-2 mt-4">
                <div className={`w-2 h-2 rounded-full ${serverStatus ? 'bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]' : 'bg-red-500'} animate-pulse`}></div>
                <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${serverStatus ? 'text-blue-400' : 'text-red-400'}`}>{serverStatus ? 'System Online' : 'Offline'}</span>
              </div>
            </div>

            {/* لیست منوها */}
            <nav aria-label="ناوبری اصلی" onClick={() => setSidebarOpen(false)} className="flex-1 min-h-0 p-6 space-y-1 overflow-y-auto custom-scroll">
              <div className="text-[10px] font-black text-gray-500 uppercase tracking-widest px-4 mb-4 flex justify-between"><span>Workspace</span><span className="text-blue-400">{user.username}</span></div>
              
              <div className="text-[11px] font-black text-gray-500 px-4 mb-3">کار روزمره</div>

              <button onClick={() => setActiveTab('dashboard')} className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all ${activeTab === 'dashboard' ? 'bg-blue-600/40 text-white border border-blue-500/30 shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
                <i data-lucide="layout-grid" className="w-5 h-5"></i> <span className="font-bold">داشبورد</span>
              </button>
              
              {/* نمایش منوها بر اساس سطح دسترسی کاربر */}
              {hasPerm('entry') && <button onClick={() => setActiveTab('entry')} className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all ${activeTab === 'entry' ? 'bg-blue-600/40 text-white border border-blue-500/30 shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}><i data-lucide="package-plus" className="w-5 h-5"></i> <span className="font-bold">ورود قطعه</span></button>}
              {hasPerm('withdraw') && <button onClick={() => setActiveTab('withdraw')} className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all ${activeTab === 'withdraw' ? 'bg-blue-600/40 text-white border border-blue-500/30 shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}><i data-lucide="arrow-down-circle" className="w-5 h-5"></i> <span className="font-bold">برداشت قطعه</span></button>}
              {hasPerm('inventory') && <button onClick={() => setActiveTab('inventory')} className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all ${activeTab === 'inventory' ? 'bg-blue-600/40 text-white border border-blue-500/30 shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}><i data-lucide="bar-chart-2" className="w-5 h-5"></i> <span className="font-bold">موجودی و آمار</span></button>}
              
              
              <div className="h-px bg-white/5 my-6 mx-4"></div>

              <div className="text-[11px] font-black text-gray-500 px-4 mb-3">پروژه‌ها</div>
              {hasPerm('projects') && (
                <button onClick={() => setActiveTab('projects')} className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all ${activeTab === 'projects' ? 'bg-blue-600/40 text-white border border-blue-500/30 shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
                  <i data-lucide="briefcase" className="w-5 h-5"></i> <span className="font-bold">مدیریت پروژه‌ها</span>
                </button>
              )}

              <div className="h-px bg-white/5 my-6 mx-4"></div>

              <div className="text-[11px] font-black text-gray-500 px-4 mb-3">اطلاعات و گزارش‌ها</div>
                            {hasPerm('contacts') && <button onClick={() => setActiveTab('contacts')} className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all ${activeTab === 'contacts' ? 'bg-blue-600/40 text-white border border-blue-500/30 shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}><i data-lucide="contact-2" className="w-5 h-5"></i> <span className="font-bold">تامین‌کنندگان</span></button>}
                            {hasPerm('log') && <button onClick={() => setActiveTab('log')} className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all ${activeTab === 'log' ? 'bg-blue-600/40 text-white border border-blue-500/30 shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}><i data-lucide="history" className="w-5 h-5"></i> <span className="font-bold">تاریخچه</span></button>}

              <div className="h-px bg-white/5 my-6 mx-4"></div>

              <div className="text-[11px] font-black text-gray-500 px-4 mb-3">مدیریت سیستم</div>
                            {hasPerm('users') && <button onClick={() => setActiveTab('users')} className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all ${activeTab === 'users' ? 'bg-blue-600/40 text-white border border-blue-500/30 shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}><i data-lucide="users" className="w-5 h-5"></i> <span className="font-bold">کاربران</span></button>}
                            {hasPerm('management') && <button onClick={() => setActiveTab('management')} className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all ${activeTab === 'management' ? 'bg-blue-600/40 text-white border border-blue-500/30 shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}><i data-lucide="list-checks" className="w-5 h-5"></i> <span className="font-bold">لیست‌ها و انبارها</span></button>}
                            {hasPerm('backup') && <button onClick={() => setActiveTab('backup')} className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all ${activeTab === 'backup' ? 'bg-blue-600/40 text-white border border-blue-500/30 shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}><i data-lucide="database-backup" className="w-5 h-5"></i> <span className="font-bold">پشتیبان‌گیری</span></button>}
                            {hasPerm('server') && <button onClick={() => setActiveTab('server')} className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all ${activeTab === 'server' ? 'bg-blue-600/40 text-white border border-blue-500/30 shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}><i data-lucide="server" className="w-5 h-5"></i> <span className="font-bold">تنظیمات</span></button>}
            
          </nav>

            <div className="p-6 border-t border-white/5 bg-black/40 shrink-0">
              {licenseRemaining && (
                <button type="button" onClick={() => setShowAccountModal(true)}
                  title="مشاهدهٔ جزئیات اشتراک"
                  data-license-remaining={licenseRemaining.days === null ? '' : licenseRemaining.days}
                  className={`w-full cursor-pointer hover:opacity-80 transition-opacity text-[10px] text-center font-bold mb-1.5 ${licenseRemaining.tone}`}>
                  {licenseRemaining.text}
                </button>
              )}
              <p className="text-[10px] text-gray-400 text-center font-bold tracking-widest uppercase" data-app-version={APP_VERSION}>H&Y Warehouse v{APP_VERSION}</p>
            </div>
          </aside>

          <main className="app-main flex-1 flex flex-col min-w-0 min-h-0 h-full bg-transparent">
            {/* ---------------------------------------------------------------------------------- */}
            {/* [تگ: هدر بالایی]                                                                    */}
            {/* نوار وضعیت شامل تاریخ، ساعت و منوی پروفایل کاربر                                   */}
            {/* ---------------------------------------------------------------------------------- */}
            <header className="h-20 sm:h-24 shrink-0 border-b border-white/5 flex items-center justify-between gap-3 px-4 sm:px-6 lg:px-12 bg-[#020617]/90 backdrop-blur-3xl sticky top-0 z-40">
                <div className="flex items-center gap-3 sm:gap-5 min-w-0">
                    <button type="button" ref={menuButtonRef} onClick={() => setSidebarOpen(true)} aria-label="باز کردن منو" title="منوی اصلی" aria-expanded={sidebarOpen} aria-controls="app-navigation" data-testid="app-menu-toggle"
                        className="lg:hidden w-10 h-10 rounded-2xl bg-white/5 border border-white/10 text-gray-300 hover:text-white hover:bg-blue-500/20 hover:border-blue-500/40 flex items-center justify-center transition-all shrink-0">
                        <i data-lucide="menu" className="w-5 h-5"></i>
                    </button>
                    <div className="hidden sm:flex flex-col min-w-0">
                        <span className="text-[10px] text-gray-500 font-black uppercase tracking-[0.3em]">امروز</span>
                        <span className="text-sm font-black text-white mt-1 truncate" dir="ltr">{new Intl.DateTimeFormat('fa-IR', { weekday: 'long', day: 'numeric', month: 'long' }).format(currentTime)}</span>
                    </div>
                </div>
                
                <div className="flex items-center gap-3 sm:gap-6 lg:gap-10 shrink-0">
                    <div className="hidden md:flex flex-col items-end font-mono">
                        <span className="text-[10px] text-gray-500 font-black uppercase tracking-[0.3em]">System Time</span>
                        <span className="text-2xl font-black text-blue-400 tracking-tighter" dir="ltr">{new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(currentTime)}</span>
                    </div>
                    
                    {/* آیکون ریز راهنما در هدر (با کلید F1 هم باز می‌شود) */}
                    <button type="button" aria-label="راهنمای برنامه" title="راهنمای برنامه (F1)"
                        onClick={() => window.dispatchEvent(new CustomEvent('open-user-guide'))}
                        className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-white/5 border border-white/10 text-gray-300 hover:text-white hover:bg-blue-500/20 hover:border-blue-500/40 flex items-center justify-center transition-all shrink-0">
                        <i data-lucide="book-open" className="w-5 h-5"></i>
                    </button>

                    {/* منوی پروفایل کاربر */}
                    <div className="relative" ref={userMenuRef}>
                        <button 
                            onClick={() => setUserMenuOpen(!userMenuOpen)}
                            aria-label="منوی کاربر" aria-expanded={userMenuOpen}
                            className="flex items-center gap-2 sm:gap-4 sm:pr-4 sm:border-r sm:border-white/10 group transition-all"
                        >
                            <div className="hidden sm:block text-right">
                                <p className="text-sm font-black text-white group-hover:text-blue-400 transition-colors">{user.username}</p>
                                <p className="text-[10px] text-blue-500 font-bold uppercase tracking-tighter">{user.role}</p>
                            </div>
                            <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center shadow-lg border border-white/10 group-hover:shadow-blue-500/40 transition-all ${userMenuOpen ? 'ring-2 ring-blue-500 scale-105' : ''}`}>
                                <i data-lucide="user" className="w-6 h-6 text-white"></i>
                            </div>
                        </button>

                        {/* دراپ‌داون منوی کاربر */}
                        {userMenuOpen && (
                            <div className="absolute top-full left-0 mt-3 w-56 bg-[#0f172a]/95 backdrop-blur-3xl border border-white/10 rounded-2xl shadow-2xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                                <button onClick={() => { setShowAccountModal(true); setUserMenuOpen(false); }} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-300 hover:bg-blue-500/20 hover:text-white transition-all font-bold">
                                    <i data-lucide="user" className="w-4 h-4 text-blue-400"></i> حساب و لایسنس من
                                </button>
                                {/* گزینه تغییر رمز فقط برای غیر ادمین‌ها */}
                                {user.role !== 'admin' && (
                                  <button onClick={() => { setShowPassModal(true); setUserMenuOpen(false); }} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-300 hover:bg-blue-500/20 hover:text-white transition-all font-bold">
                                      <i data-lucide="key" className="w-4 h-4 text-blue-400"></i> تغییر گذرواژه
                                  </button>
                                )}
                                <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-300 hover:bg-amber-500/20 hover:text-white transition-all font-bold">
                                    <i data-lucide="log-out" className="w-4 h-4 text-amber-400"></i> خروج از حساب
                                </button>
                                <div className="h-px bg-white/5 my-1"></div>
                                <button onClick={handleExitRequest} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-400 hover:bg-red-500/20 transition-all font-bold">
                                    <i data-lucide="power" className="w-4 h-4"></i> بستن برنامه
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            {/* ---------------------------------------------------------------------------------- */}
            {/* [تگ: ناحیه محتوا]                                                                   */}
            {/* رندر کردن کامپوننت صفحه فعال (Active Tab)                                          */}
            {/* ---------------------------------------------------------------------------------- */}
            <div className="app-content flex-1 min-h-0 p-4 sm:p-6 lg:p-10 overflow-y-auto custom-scroll relative">
              <ErrorBoundary>
                {activeTab === 'dashboard' && <DashboardPage setView={setActiveTab} user={user} hasPerm={hasPerm} licenseModules={licenseStatus ? licenseStatus.modules : null} />}
                {activeTab === 'entry' && hasPerm('entry') && (hasLicenseModule('entry')
                  ? <EntryPage setView={setActiveTab} openProject={openProject} serverStatus={serverStatus} user={user} globalConfig={globalConfig} projectConfig={projectConfig} />
                  : (window.ModuleLockedPage && <window.ModuleLockedPage moduleKey="entry" status={licenseStatus} onActivated={onLicenseActivated} />))}
                {activeTab === 'withdraw' && hasPerm('withdraw') && (hasLicenseModule('withdraw')
                  ? <WithdrawPage user={user} serverStatus={serverStatus} />
                  : (window.ModuleLockedPage && <window.ModuleLockedPage moduleKey="withdraw" status={licenseStatus} onActivated={onLicenseActivated} />))}
                {activeTab === 'inventory' && hasPerm('inventory') && (hasLicenseModule('inventory')
                  ? <InventoryPage />
                  : (window.ModuleLockedPage && <window.ModuleLockedPage moduleKey="inventory" status={licenseStatus} onActivated={onLicenseActivated} />))}
                {activeTab === 'users' && hasPerm('users') && <UsersPage serverStatus={serverStatus} user={user} />}
                {activeTab === 'management' && hasPerm('management') && <ManagementPage globalConfig={globalConfig} onConfigUpdate={setGlobalConfig} projectConfig={projectConfig} onProjectConfigUpdate={setProjectConfig} canManage={user.role === 'admin'} />}
                {activeTab === 'backup' && hasPerm('backup') && <BackupPage />}
                {activeTab === 'projects' && hasPerm('projects') && (hasLicenseModule('projects')
                  ? <ProjectsPage user={user} serverStatus={serverStatus} globalConfig={globalConfig} projectConfig={projectConfig} projectRequest={projectRequest} onProjectRequestHandled={clearProjectRequest} />
                  : (window.ModuleLockedPage && <window.ModuleLockedPage moduleKey="projects" status={licenseStatus} onActivated={onLicenseActivated} />))}
                {/* بخش جدید: روت صفحه تنظیمات سرور */}
                {activeTab === 'server' && hasPerm('management') && (hasLicenseModule('server')
                  ? <ServerSettingsPage serverStatus={serverStatus} globalConfig={globalConfig} onConfigUpdate={setGlobalConfig} />
                  : (window.ModuleLockedPage && <window.ModuleLockedPage moduleKey="server" status={licenseStatus} onActivated={onLicenseActivated} />))}
                
                {activeTab === 'contacts' && hasPerm('contacts') && <ContactsPage serverStatus={serverStatus} />}
                {activeTab === 'log' && hasPerm('log') && <LogPage />}
              </ErrorBoundary>
            </div>
          </main>
        </div>

        {/* مودال تغییر رمز عبور (فقط برای غیر ادمین‌ها) */}
        {user && user.role !== 'admin' && <ChangePasswordModal isOpen={showPassModal} onClose={() => setShowPassModal(false)} username={user.username} notify={{show: showNotify}} />}
        {/* مودال حساب و لایسنس من: اطلاعات حساب، وضعیت هر سه بسته و خرید/تمدید (۰.۱۷۴) */}
        {user && window.LicenseAccountModal && <window.LicenseAccountModal isOpen={showAccountModal} onClose={() => setShowAccountModal(false)} user={user} status={licenseStatus} onActivated={onLicenseActivated} />}
      </DialogContext.Provider>
    </NotificationContext.Provider>
  );
};

// ----------------------------------------------------------------------------------------------------
// [تگ: ریشه React]
// اتصال کل اپلیکیشن به المان root در فایل HTML
// ----------------------------------------------------------------------------------------------------
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);