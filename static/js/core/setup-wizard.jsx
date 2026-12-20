// ====================================================================================================
// نسخه: 0.123
// فایل: core/setup-wizard.jsx
// توضیحات کلی:
// صفحه راه‌اندازی اولیه (فقط وقتی MySQL هنوز تنظیم نیست یا وصل نمی‌شود).
// دو مسیر دارد: «MySQL دارم» (اتصال به سرور موجود) و «MySQL ندارم» (ساخت MySQL داخلی).
// ظاهر کاملاً هم‌خوان با صفحه ورود (LoginPage) است تا طراحی فعلی حفظ شود.
// ====================================================================================================

const { useState } = React;

const SetupWizard = ({ status, onComplete }) => {
  const [mode, setMode] = useState('choose'); // 'choose' | 'existing' | 'local'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [showLocalPass, setShowLocalPass] = useState(true);

  const [existing, setExisting] = useState({
    host: '127.0.0.1',
    port: '3306',
    user: 'root',
    password: '',
    database: 'HY',
  });

  const [local, setLocal] = useState({
    port: String((status && status.default_port) || 3307),
    database: 'HY',
    password: (status && status.suggested_password) || '',
  });

  const reasonLabel = () => {
    const r = status && status.reason;
    if (r === 'access_denied') return 'نام کاربری یا رمز اتصال به MySQL پذیرفته نشد.';
    if (r === 'cannot_connect') return 'اتصال به سرور MySQL برقرار نشد (ممکن است خاموش یا نصب نباشد).';
    return 'تنظیمات اتصال به دیتابیس MySQL هنوز انجام نشده است.';
  };

  const copyLocalPassword = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(local.password);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch (err) {
      setError('کپی خودکار ممکن نشد؛ رمز را دستی انتخاب و کپی کنید.');
    }
  };

  const handleExistingSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { ok, data } = await fetchAPI('/setup/connect', {
        method: 'POST',
        body: {
          host: existing.host.trim(),
          port: Number(existing.port),
          user: existing.user.trim(),
          password: existing.password,
          database: existing.database.trim(),
        },
      });
      if (ok && data && data.success) {
        onComplete({ adminNotice: true });
      } else {
        setError((data && data.error) || 'اتصال به MySQL ناموفق بود.');
      }
    } catch (err) {
      setError('خطای ارتباط با سرور محلی برنامه.');
    } finally {
      setLoading(false);
    }
  };

  const handleLocalSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { ok, data } = await fetchAPI('/setup/init-local', {
        method: 'POST',
        body: {
          port: Number(local.port),
          database: local.database.trim(),
          password: local.password,
        },
      });
      if (ok && data && data.success) {
        onComplete({ adminNotice: true });
      } else {
        setError((data && data.error) || 'ساخت MySQL داخلی ناموفق بود.');
      }
    } catch (err) {
      setError('خطای ارتباط با سرور محلی برنامه.');
    } finally {
      setLoading(false);
    }
  };

  const bundled = !!(status && status.bundled_mysql_available);

  return (
    <div className="relative flex min-h-screen items-center justify-center p-6" dir="rtl">
      <AppBackground />
      <div className="bg-[#020617]/95 backdrop-blur-2xl p-8 rounded-[3rem] w-full max-w-lg shadow-[0_0_100px_rgba(0,0,0,0.5)] border border-white/10 relative z-10">
        <div className="flex flex-col items-center mb-6">
          <img
            src="/static/logo.png"
            alt="H&Y"
            className="h-20 w-auto object-contain mb-4 drop-shadow-2xl"
            onError={(e) => { e.target.style.display = 'none'; }}
          />
          <h2 className="text-xl font-black text-white text-center">راه‌اندازی اولیه انبار H&amp;Y</h2>
          <p className="text-amber-300/90 text-xs mt-2 text-center leading-relaxed">{reasonLabel()}</p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-2xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs leading-relaxed">
            {error}
          </div>
        )}

        {mode === 'choose' && (
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => { setError(''); setMode('existing'); }}
              className="w-full py-4 px-5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-right transition-all"
            >
              <div className="font-bold text-white text-sm">MySQL دارم (ورود تنظیمات)</div>
              <div className="text-gray-400 text-xs mt-1">آدرس، پورت و رمز سرور MySQL فعلی را وارد می‌کنید.</div>
            </button>
            <button
              type="button"
              onClick={() => { setError(''); setMode('local'); }}
              className="w-full py-4 px-5 rounded-2xl bg-gradient-to-br from-blue-600/80 to-indigo-700/80 hover:from-blue-500 hover:to-indigo-600 border border-blue-400/30 text-right transition-all shadow-lg"
            >
              <div className="font-bold text-white text-sm">MySQL ندارم (ساخت و راه‌اندازی خودکار)</div>
              <div className="text-blue-100/90 text-xs mt-1">
                {bundled
                  ? 'برنامه سرور MySQL داخلی را روی پورت اختصاصی می‌سازد و با admin / admin آماده ورود می‌شود.'
                  : 'فایل‌های MySQL داخلی همراه این بیلد نیستند؛ با کلیک جزئیات را ببینید.'}
              </div>
            </button>
          </div>
        )}

        {mode === 'existing' && (
          <form onSubmit={handleExistingSubmit} className="space-y-3">
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <NexusInput label="آدرس سرور" value={existing.host} onChange={(e) => setExisting({ ...existing, host: e.target.value })} dir="ltr" />
              </div>
              <NexusInput label="پورت" type="number" value={existing.port} onChange={(e) => setExisting({ ...existing, port: e.target.value })} dir="ltr" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <NexusInput label="نام کاربری" value={existing.user} onChange={(e) => setExisting({ ...existing, user: e.target.value })} dir="ltr" />
              <NexusInput label="نام دیتابیس" value={existing.database} onChange={(e) => setExisting({ ...existing, database: e.target.value })} dir="ltr" />
            </div>
            <NexusInput label="رمز عبور MySQL" type="password" value={existing.password} onChange={(e) => setExisting({ ...existing, password: e.target.value })} dir="ltr" />
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => setMode('choose')} className="px-4 py-3 rounded-2xl bg-white/5 hover:bg-white/10 text-gray-300 text-sm font-bold border border-white/10">بازگشت</button>
              <button type="submit" disabled={loading} className="flex-1 py-3 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 hover:from-blue-500 hover:to-indigo-600 text-white text-sm font-bold shadow-lg">
                {loading ? 'در حال اتصال...' : 'تست اتصال و ذخیره'}
              </button>
            </div>
          </form>
        )}

        {mode === 'local' && !bundled && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs leading-relaxed">
              فایل‌های MySQL داخلی همراه این نسخه بسته‌بندی نشده‌اند.
              برای فعال شدن ساخت خودکار، بستهٔ ZIP رسمی MySQL 8.0 x64 را در پوشه{' '}
              <span dir="ltr" className="font-bold">vendor/mysql/</span> قرار دهید و دوباره بیلد بگیرید؛
              یا از گزینهٔ «MySQL دارم» به MySQL نصب‌شده وصل شوید.
            </div>
            <button type="button" onClick={() => setMode('choose')} className="w-full py-3 rounded-2xl bg-white/5 hover:bg-white/10 text-gray-200 text-sm font-bold border border-white/10">بازگشت</button>
          </div>
        )}

        {mode === 'local' && bundled && (
          <form onSubmit={handleLocalSubmit} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <NexusInput label="پورت اختصاصی" type="number" value={local.port} onChange={(e) => setLocal({ ...local, port: e.target.value })} dir="ltr" />
              <NexusInput label="نام دیتابیس" value={local.database} onChange={(e) => setLocal({ ...local, database: e.target.value })} dir="ltr" />
            </div>
            <div>
              <NexusInput
                label="رمز مدیر MySQL (قابل ویرایش)"
                type={showLocalPass ? 'text' : 'password'}
                value={local.password}
                onChange={(e) => setLocal({ ...local, password: e.target.value })}
                dir="ltr"
              />
              <div className="flex gap-2 mt-2">
                <button type="button" onClick={copyLocalPassword} className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs text-blue-200 border border-white/10">
                  {copied ? 'کپی شد' : 'کپی رمز'}
                </button>
                <button type="button" onClick={() => setShowLocalPass((prev) => !prev)} className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-gray-300 border border-white/10">
                  {showLocalPass ? 'مخفی کردن' : 'نمایش رمز'}
                </button>
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-blue-500/10 border border-blue-500/25 text-blue-100/90 text-[11px] leading-relaxed">
              اگر می‌خواهید بعداً مستقیم وارد MySQL شوید، همین رمز را یادداشت یا کپی کنید.
              پس از ساخت، با نام کاربری <b dir="ltr">admin</b> و رمز <b dir="ltr">admin</b> وارد برنامه می‌شوید
              و بهتر است از بخش تنظیمات رمز و تنظیمات را تغییر دهید.
            </div>
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={() => setMode('choose')} className="px-4 py-3 rounded-2xl bg-white/5 hover:bg-white/10 text-gray-300 text-sm font-bold border border-white/10">بازگشت</button>
              <button type="submit" disabled={loading} className="flex-1 py-3 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 hover:from-blue-500 hover:to-indigo-600 text-white text-sm font-bold shadow-lg">
                {loading ? 'در حال ساخت MySQL...' : 'ساخت و شروع'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

window.SetupWizard = SetupWizard;
