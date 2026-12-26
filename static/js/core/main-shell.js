// ====================================================================================================
// نسخه: 0.131
// فایل: core/main-shell.js
// تهیه کننده: ------
//
// توضیحات کلی فایل:
// اجزای بصری پوستهٔ برنامه که از «core/main-application.js» جدا شده‌اند تا آن فایل فقط
// منطق App (ورود، وضعیت سراسری، مسیریابی) را نگه دارد:
//   - AppBackground: پس‌زمینهٔ متحرک
//   - NexusToast: سیستم اعلان
//   - LoginPage: صفحهٔ ورود
//   - ChangePasswordModal: مودال تغییر گذرواژه
// منطق هیچ کامپوننتی تغییر نکرده و فقط محل تعریف آن‌ها جابه‌جا شده است.
// این فایل باید قبل از «core/main-application.js» بارگذاری شود.
// ====================================================================================================

// استخراج هوک‌های ضروری از کتابخانه React
const { useState, useEffect, useCallback, useMemo, useRef } = React;

// ----------------------------------------------------------------------------------------------------
// [تگ: کامپوننت پس‌زمینه]
// این کامپوننت مسئول ایجاد افکت‌های بصری پس‌زمینه در کل برنامه است.
// شامل لایه‌های نوری متحرک (Blobs) و خطوط شبکه‌ای مهندسی است.
// ----------------------------------------------------------------------------------------------------
const AppBackground = () => (
  <div className="fixed inset-0 -z-20 overflow-hidden bg-[#01040f]">
    {/* لایه‌های نوری متحرک: ایجاد حس پویایی با انیمیشن‌های Pulse */}
    <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full bg-blue-600/10 blur-[120px] animate-pulse"></div>
    <div className="absolute bottom-[-20%] right-[-10%] w-[70%] h-[70%] rounded-full bg-indigo-600/10 blur-[150px] animate-pulse" style={{ animationDelay: '3s' }}></div>
    
    {/* خطوط شبکه‌ای مهندسی: ایجاد بافت فنی در پس‌زمینه */}
    <div className="absolute inset-0 opacity-[0.06]" 
         style={{ backgroundImage: `linear-gradient(#1e293b 1px, transparent 1px), linear-gradient(90deg, #1e293b 1px, transparent 1px)`, backgroundSize: '40px 40px' }}>
    </div>
    
    {/* لوگوی برنامه در پس‌زمینه: نمایش لوگوی شرکت به صورت بسیار کمرنگ و بزرگ در مرکز صفحه */}
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03] select-none p-20">
       <img 
          src="/static/logo.png" 
          alt="" 
          className="w-full max-w-4xl h-auto object-contain grayscale invert" 
          onError={(e) => { e.target.style.display='none'; }}
       />
    </div>
  </div>
);

// ----------------------------------------------------------------------------------------------------
// [تگ: سیستم اعلان هوشمند (Toast)]
// کامپوننتی برای نمایش پیام‌های موفقیت، خطا یا هشدار به کاربر.
// این کامپوننت از انیمیشن‌های ورود/خروج و آیکون‌های Lucide استفاده می‌کند.
// ----------------------------------------------------------------------------------------------------
const NexusToast = ({ isOpen, onClose, title, message, type }) => {
  if (!isOpen) return null;
  
  // تعیین استایل بر اساس نوع پیام (خطا یا موفقیت)
  const isErr = type === 'error';
  const colorClass = isErr ? 'text-red-400' : 'text-blue-400';
  const borderClass = isErr ? 'border-red-500/30' : 'border-blue-500/30';
  const bgClass = isErr ? 'bg-red-500/20' : 'bg-blue-500/20'; 

  // ساختار داخلی باکس اعلان
  const toastBox = (
    <div className={`flex flex-col items-center gap-3 p-6 rounded-[2.5rem] bg-[#0f172a]/95 backdrop-blur-xl border ${borderClass} shadow-[0_25px_60px_rgba(0,0,0,0.8)] animate-in fade-in zoom-in duration-300 max-w-sm pointer-events-auto text-center relative overflow-hidden`} dir="rtl" onClick={e => e.stopPropagation()}>
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${bgClass} ${colorClass} mb-2 shadow-inner`}>
        <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {isErr ? <><path d="M10.3 3.9 2.2 18a2 2 0 0 0 1.7 3h16.2a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></> : <><circle cx="12" cy="12" r="10"/><path d="m8.5 12 2.5 2.5 5-5"/></>}
        </svg>
      </div>
      <div className="flex flex-col gap-1">
        <span className={`text-lg font-black tracking-tight ${colorClass}`}>{title}</span>
        <span className="text-sm text-gray-200 leading-relaxed font-medium">{message}</span>
      </div>
      
      {/* دکمه بستن: اگر خطا باشد دکمه بزرگ، در غیر این صورت دکمه ضربدر کوچک */}
      {isErr ? (
        <button onClick={onClose} className="mt-4 w-full py-3 rounded-2xl bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white font-bold transition-all shadow-lg text-sm active:scale-95">متوجه شدم</button>
      ) : (
        <button onClick={onClose} aria-label="بستن اعلان" title="بستن اعلان" className="absolute top-4 right-4 p-1.5 text-gray-500 hover:text-white transition-colors">
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
        </button>
      )}
    </div>
  );

  return (
    <div className={`fixed inset-0 ${isErr ? 'z-[1000] bg-[#020617]/90 backdrop-blur-md' : 'z-[999] pointer-events-none'} flex items-center justify-center p-4 transition-all duration-300`}>
      {toastBox}
    </div>
  );
};

// ----------------------------------------------------------------------------------------------------
// [تگ: صفحه ورود (Login)]
// فرم ورود اختصاصی که قبل از دسترسی به پنل اصلی نمایش داده می‌شود.
// شامل اعتبارسنجی نام کاربری و رمز عبور از طریق API.
// ----------------------------------------------------------------------------------------------------
const LoginPage = ({ onLogin }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [setupStatus, setSetupStatus] = useState(null);
  const [adminNotice, setAdminNotice] = useState(false);
  const notify = useNotify();
  useLucide([]); // فعال‌سازی آیکون‌ها

  useEffect(() => {
    let active = true;
    fetchAPI('/setup/status')
      .then(({ ok, data }) => {
        if (active && ok && data && data.needs_setup === true) setSetupStatus(data);
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  if (setupStatus && setupStatus.needs_setup && window.SetupWizard) {
    return (
      <window.SetupWizard
        status={setupStatus}
        onComplete={(info) => {
          setSetupStatus({ needs_setup: false });
          if (info && info.adminNotice) setAdminNotice(true);
        }}
      />
    );
  }

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // ارسال درخواست POST به روت /login
      const { ok, data } = await fetchAPI('/login', { method: 'POST', body: { username, password } });
      if (ok && data.success) {
        setAuthToken(data.token); // نگه‌داشتن توکن نشست برای بقیه درخواست‌ها
        onLogin(data); // ذخیره اطلاعات کاربر و انتقال به برنامه اصلی
      } else {
        notify.show('خطای ورود', data.message || data.error || "نام کاربری یا رمز عبور اشتباه است", 'error');
      }
    } catch (err) {
      notify.show('خطای شبکه', "امکان اتصال به سرور وجود ندارد.", 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex h-screen items-center justify-center p-6">
      <AppBackground />
      <div className="bg-[#020617]/95 backdrop-blur-2xl p-10 rounded-[3rem] w-full max-w-md shadow-[0_0_100px_rgba(0,0,0,0.5)] border border-white/10 relative z-10">
        <div className="flex flex-col items-center mb-10">
          {/* لوگوی درخشان بالای فرم ورود */}
          <div className="relative mb-6 group">
             <div className="absolute inset-0 bg-blue-500 blur-[40px] opacity-10"></div>
             <img 
              src="/static/logo.png" 
              alt="H&Y" 
              className="h-28 w-auto object-contain relative z-10 drop-shadow-2xl transition-transform duration-700 hover:scale-105"
              onError={(e) => { e.target.style.display='none'; e.target.parentElement.innerHTML = '<h1 class="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-500">H&Y</h1>'; }}
            />
          </div>
          <h2 className="text-2xl font-black text-white text-center tracking-tighter uppercase">مدیریت هوشمند انبار H&Y</h2>
          <p className="text-gray-500 text-[10px] mt-2 uppercase tracking-[0.4em] font-bold">Industrial OS System</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          {adminNotice && (
            <div className="p-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-200 text-xs text-center leading-relaxed">
              راه‌اندازی انجام شد. با نام کاربری <b dir="ltr">admin</b> و رمز <b dir="ltr">admin</b> وارد شوید
              و پس از ورود، رمز و تنظیمات را تغییر دهید.
            </div>
          )}
          <div className="space-y-4">
            <NexusInput label="نام کاربری" value={username} onChange={e=>setUsername(e.target.value)} dir="ltr" className="text-center font-bold !rounded-2xl bg-white/5 border-white/10 focus:border-blue-500/50 transition-all" />
            <NexusInput label="رمز عبور" type="password" value={password} onChange={e=>setPassword(e.target.value)} dir="ltr" className="text-center font-bold !rounded-2xl bg-white/5 border-white/10 focus:border-blue-500/50 transition-all" />
          </div>
          <button type="submit" disabled={loading} className="w-full h-14 bg-gradient-to-br from-blue-600 to-indigo-700 hover:from-blue-500 hover:to-indigo-600 rounded-2xl font-black text-white transition-all shadow-xl shadow-blue-900/40 active:scale-95 flex items-center justify-center gap-3">
            {loading ? <span className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> : 'ورود به پنل کاربری'}
          </button>
        </form>
        {/* بازنشانی رمز مدیر اصلی با کد فروشنده (فایل license.jsx؛ بی‌اثر اگر لود نشده باشد) */}
        {window.LicenseResetBox && <window.LicenseResetBox />}
      </div>
    </div>
  );
};

// ----------------------------------------------------------------------------------------------------
// [تگ: مودال تغییر رمز عبور]
// پنجره پاپ‌آپ برای تغییر رمز عبور توسط کاربر (غیر از ادمین).
// ----------------------------------------------------------------------------------------------------
const ChangePasswordModal = ({ isOpen, onClose, username, notify }) => {
  const [d, setD] = useState({ old: '', new: '', confirm: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!d.old || !d.new || !d.confirm) return notify.show('خطا', 'تمامی فیلدها الزامی هستند', 'error');
    if (d.new !== d.confirm) return notify.show('خطا', 'تکرار رمز عبور مطابقت ندارد', 'error');
    setLoading(true);
    try {
      const { ok, data } = await fetchAPI('/user/change_password', { method: 'POST', body: { username, old_password: d.old, new_password: d.new } });
      if (ok && data.success) { 
          notify.show('موفقیت', 'رمز عبور با موفقیت تغییر کرد', 'success'); 
          onClose(); 
          setD({ old: '', new: '', confirm: '' }); 
      }
      else notify.show('خطا', data.message || 'خطا در تغییر رمز', 'error');
    } catch (e) { notify.show('خطا', 'خطای شبکه', 'error'); } finally { setLoading(false); }
  };

  if (!isOpen) return null;
  return (
    <ModalOverlay>
      <div className="bg-[#0f172a]/95 backdrop-blur-2xl border border-white/10 p-8 rounded-[2.5rem] max-w-sm w-full shadow-2xl animate-scale-in" onClick={e => e.stopPropagation()}>
        <h3 className="text-xl font-black text-white mb-6 flex items-center gap-2">
            <i data-lucide="key-round" className="text-blue-400"></i>
            تغییر گذرواژه
        </h3>
        <div className="space-y-4">
          <NexusInput label="رمز فعلی" type="password" value={d.old} onChange={e => setD({...d, old: e.target.value})} dir="ltr" />
          <NexusInput label="رمز جدید" type="password" value={d.new} onChange={e => setD({...d, new: e.target.value})} dir="ltr" />
          <NexusInput label="تکرار رمز جدید" type="password" value={d.confirm} onChange={e => setD({...d, confirm: e.target.value})} dir="ltr" />
        </div>
        <div className="flex gap-3 mt-8">
          <button onClick={onClose} className="flex-1 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 text-sm font-bold transition-all border border-white/5">انصراف</button>
          <button onClick={handleSubmit} disabled={loading} className="flex-1 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold shadow-lg transition-all">{loading ? '...' : 'تایید'}</button>
        </div>
      </div>
    </ModalOverlay>
  );
};

// اتصال کامپوننت‌های پوسته به فضای جهانی (سازگار با الگوی بقیهٔ فایل‌ها)
window.AppBackground = AppBackground;
window.NexusToast = NexusToast;
window.LoginPage = LoginPage;
window.ChangePasswordModal = ChangePasswordModal;
