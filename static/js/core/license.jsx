// ====================================================================================================
// نسخه: 0.169
// فایل: core/license.jsx
//
// صفحهٔ فعال‌سازی لایسنس و قفل ماژول‌ها (اقتباس از سازوکار برنامهٔ ICT):
//   - LicenseGate: وقتی لایسنس معتبری نیست (نه دورهٔ آزمایشی، نه کلید پولی) به‌جای صفحهٔ
//     ورود نشان داده می‌شود؛ کد سیستم همین کامپیوتر، واردکردن کلید و اطلاعات تماس فروشنده.
//   - ModuleLockedPage: وقتی کاربر وارد شده ولی لایسنسِ یک بخش (ورود قطعه، برداشت،
//     موجودی و آمار، پروژه‌ها) فعال نیست؛ فعال‌سازی همان‌جا هم ممکن است.
//   - LicenseResetBox: زیر فرم ورود؛ کد بازنشانی فروشنده رمز «مدیر اصلی» را بازنشانی
//     می‌کند و رمز موقت تازه را همان لحظه نشان می‌دهد (فقط با لایسنس پولی).
// وضعیت از GET /api/license/status می‌آید و فعال‌سازی با POST /api/license/activate
// انجام می‌شود؛ سرور تنها مرجع حقیقت است و این فایل فقط نمایش و ارسال است.
// این فایل باید قبل از core/main-application.js بارگذاری شود.
// ====================================================================================================

const { useState } = React;

const LICENSE_MODULE_LABELS_FA = {
    entry: 'ورود قطعه',
    withdraw: 'برداشت قطعه',
    inventory: 'موجودی و آمار',
    projects: 'پروژه‌ها',
    server: 'تنظیمات سرور',
};

const LICENSE_CONTACT_ROWS = [
    ['supportPhone', 'تلفن پشتیبانی'],
    ['whatsapp', 'واتساپ'],
    ['telegram', 'تلگرام'],
    ['domesticMessenger', 'پیام‌رسان داخلی'],
    ['supportHours', 'ساعات پشتیبانی'],
    ['website', 'وب‌سایت'],
    ['customNote', 'توضیحات'],
];

// ----------------------------------------------------------------------------------------------------
// [تگ: ارتباط با سرور] وضعیت لایسنس و فعال‌سازی با کلید فروشنده
// ----------------------------------------------------------------------------------------------------
const fetchLicenseStatus = async () => {
    const { data } = await fetchAPI('/license/status');
    return data;
};

const activateLicenseToken = async (token) => fetchAPI('/license/activate', {
    method: 'POST',
    body: { token },
});

const copyLicenseText = async (text, notify) => {
    try {
        await navigator.clipboard.writeText(text);
        notify.show('انجام شد', 'کپی شد', 'success');
    } catch (e) {
        notify.show('خطا', 'کپی خودکار ممکن نشد؛ متن را دستی انتخاب کنید', 'error');
    }
};

// ----------------------------------------------------------------------------------------------------
// [تگ: خلاصهٔ زمان باقی‌مانده] یک جملهٔ کوتاه برای پایین سایدبار (۰.۱۸۳)
// درخواست صاحب پروژه: «نمی‌خوام اینجوری انقدر شلوغ کاری کنی» — به‌جای فهرست بلند همهٔ بسته‌ها،
// فقط نزدیک‌ترین سرآمد (کمترین روز باقی‌مانده) کوتاه نوشته می‌شود و کلیکش پنجرهٔ جزئیات را باز می‌کند.
// رنگ‌ها (دستور صاحب پروژه): ۵ روز یا کمتر زرد، ۱ روز یا کمتر قرمز؛ منقضی هم قرمز.
// ----------------------------------------------------------------------------------------------------
const LICENSE_REMAINING_TONES = {
    ok: 'text-emerald-400',
    warn: 'text-amber-300',
    danger: 'text-red-400',
};

const licenseRemainingSummary = (status, nowMs) => {
    if (!status || !status.licensed) return null;
    if (status.isTrial) {
        const label = status.trialLabel ? ` (${status.trialLabel})` : '';
        return { text: `نسخهٔ آزمایشی${label}`, tone: LICENSE_REMAINING_TONES.warn, days: null };
    }
    const now = typeof nowMs === 'number' ? nowMs : Date.now();
    const moduleDays = Object.values(status.modules || {})
        .filter((m) => m && m.active && typeof m.daysRemaining === 'number')
        .map((m) => m.daysRemaining);
    const expiresAt = status.license ? status.license.expiresAt : null;
    const licenseDays = (typeof expiresAt === 'number' && expiresAt > 0)
        ? Math.ceil((expiresAt * 1000 - now) / 86400000)
        : null;
    const candidates = moduleDays.concat(licenseDays === null ? [] : [licenseDays]);
    if (!candidates.length) {
        return { text: 'دائمی', tone: LICENSE_REMAINING_TONES.ok, days: null };
    }
    const days = Math.min(...candidates);
    if (days <= 0) return { text: 'منقضی', tone: LICENSE_REMAINING_TONES.danger, days: 0 };
    let tone = LICENSE_REMAINING_TONES.ok;
    if (days <= 1) tone = LICENSE_REMAINING_TONES.danger;
    else if (days <= 5) tone = LICENSE_REMAINING_TONES.warn;
    return { text: `${days} روز مانده`, tone, days };
};

// ----------------------------------------------------------------------------------------------------
// [تگ: اطلاعات تماس فروشنده] همان کانال‌هایی که فروشنده در پنل خودش ذخیره کرده است
// ----------------------------------------------------------------------------------------------------
const LicenseContactLines = ({ status }) => {
    const contact = (status && status.vendorContact) || {};
    const rows = LICENSE_CONTACT_ROWS
        .map(([key, label]) => [label, String(contact[key] || '').trim()])
        .filter(([, value]) => value);
    if (!rows.length) return null;
    return (
        <div className="mt-5 space-y-1.5 text-center">
            {rows.map(([label, value]) => (
                <p key={label} className="text-xs text-gray-400">
                    {label}: <span className="font-bold text-gray-200" dir="ltr">{value}</span>
                </p>
            ))}
        </div>
    );
};

// ----------------------------------------------------------------------------------------------------
// [تگ: جعبهٔ فعال‌سازی] نمایش کد سیستم + واردکردن کلید لایسنس (مشترک دروازه و قفل ماژول)
// ----------------------------------------------------------------------------------------------------
const LicenseActivateBox = ({ status, onActivated }) => {
    const [token, setToken] = useState('');
    const [busy, setBusy] = useState(false);
    const notify = useNotify();
    useLucide([]);

    const handleActivate = async (e) => {
        e.preventDefault();
        if (!token.trim()) return notify.show('خطا', 'کلید لایسنس را وارد کنید', 'error');
        setBusy(true);
        try {
            const { ok, data } = await activateLicenseToken(token.trim());
            if (ok && data && data.success) {
                notify.show('موفقیت', 'لایسنس این سیستم فعال شد', 'success');
                setToken('');
                if (onActivated) onActivated(data);
            } else {
                notify.show('خطای فعال‌سازی', (data && (data.message || data.error)) || 'کلید لایسنس معتبر نیست', 'error');
            }
        } catch (err) {
            notify.show('خطای شبکه', 'امکان اتصال به سرور وجود ندارد', 'error');
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="mt-5">
            {status && status.hardwareId && (
                <div>
                    <p className="text-xs font-bold text-gray-400 mb-2">کد شناسایی سیستم شما (برای دریافت کلید، همین کد را برای فروشنده بفرستید):</p>
                    <div className="flex items-center gap-2">
                        <code className="flex-1 text-center text-sm font-black text-blue-300 bg-white/5 border border-white/10 rounded-2xl px-3 py-3 tracking-wider" dir="ltr">{status.hardwareId}</code>
                        <button type="button" onClick={() => copyLicenseText(status.hardwareId, notify)}
                            className="shrink-0 h-[46px] px-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 hover:text-white transition-all flex items-center gap-1.5 text-xs font-bold">
                            <i data-lucide="copy" className="w-4 h-4"></i> کپی
                        </button>
                    </div>
                </div>
            )}
            <form onSubmit={handleActivate} className="mt-4 space-y-3">
                <div className="flex flex-col">
                    <label className="text-xs mb-1 block font-medium text-gray-400">کلید لایسنس</label>
                    <textarea value={token} onChange={(e) => setToken(e.target.value)} dir="ltr" rows={3}
                        placeholder="CLIC1...." disabled={busy}
                        className="nexus-input w-full px-3 py-2 text-xs placeholder-gray-500 font-mono" />
                </div>
                <button type="submit" disabled={busy}
                    className="w-full h-12 bg-gradient-to-br from-blue-600 to-indigo-700 hover:from-blue-500 hover:to-indigo-600 rounded-2xl font-black text-white transition-all shadow-xl shadow-blue-900/40 active:scale-95 flex items-center justify-center gap-3 disabled:opacity-60">
                    {/* ۰.۱۸۲ — آیکون هرگز از درخت حذف نمی‌شود؛ Lucide همان <i> را با <svg>
                        جایگزین می‌کند و اگر React بعداً آن را بردارد، کل صفحه می‌خوابد. */}
                    <span className={busy ? 'hidden' : 'flex items-center gap-3'}>
                        <i data-lucide="key-round" className="w-5 h-5"></i> فعال‌سازی لایسنس
                    </span>
                    {busy && <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>}
                </button>
            </form>
            {status && status.keyFingerprint && (
                <p className="mt-3 text-[10px] text-gray-500 text-center">اثر انگشت کلید برنامه: <span className="font-mono" dir="ltr">{status.keyFingerprint}</span></p>
            )}
        </div>
    );
};

// ----------------------------------------------------------------------------------------------------
// [تگ: دروازهٔ لایسنس] صفحهٔ کامل پیش از ورود؛ وقتی هیچ لایسنس یا دورهٔ آزمایشی فعالی نیست
// ----------------------------------------------------------------------------------------------------
const LicenseGate = ({ status, onActivated }) => {
    useLucide([status]);
    const moduleRows = status && status.modules
        ? Object.values(status.modules)
        : [];
    return (
        <div className="relative flex min-h-screen items-center justify-center p-4 md:p-6 overflow-y-auto">
            <AppBackground />
            {/* ۰.۱۸۱: همان درمان مودال «حساب و لایسنس من» — ۷۰٪ عرض صفحه روی دسکتاپ، ۹۲٪ روی باریک */}
            <div data-testid="license-gate-card" className="bg-[#020617]/95 backdrop-blur-2xl p-6 md:p-8 rounded-[2rem] md:rounded-[3rem] w-[92vw] md:w-[70vw] shadow-[0_0_100px_rgba(0,0,0,0.5)] border border-white/10 relative z-10 my-6 max-h-[92vh] overflow-y-auto">
                <div className="flex flex-col items-center mb-6">
                    <div className="relative mb-6 group">
                        <div className="absolute inset-0 bg-blue-500 blur-[40px] opacity-10"></div>
                        <img
                            src="/static/logo.png"
                            alt="H&Y"
                            className="h-28 w-auto object-contain relative z-10 drop-shadow-2xl"
                            onError={(e) => { e.target.style.display = 'none'; e.target.parentElement.innerHTML = '<h1 class="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-500">H&Y</h1>'; }}
                        />
                    </div>
                    <h2 className="text-2xl font-black text-white text-center tracking-tighter">فعال‌سازی لایسنس</h2>
                    <p className="text-gray-500 text-[10px] mt-2 uppercase tracking-[0.4em] font-bold">H&Y Warehouse Licensing</p>
                </div>

                {/* روی نمایشگر پهن دو ستون؛ روی باریک همان تک‌ستونی قبلی */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6">
                    <div className="min-w-0 space-y-3" data-gate-column="info">
                        {status && status.trialExpired && (
                            <div className="p-3 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-200 text-xs md:text-right text-center leading-relaxed">
                                مهلت استفادهٔ آزمایشی این برنامه به پایان رسیده است. برای ادامه، لایسنس تهیه کنید.
                            </div>
                        )}
                        {status && status.message && (
                            <p className="text-sm text-gray-300 md:text-right text-center leading-relaxed">{status.message}</p>
                        )}
                        {moduleRows.length > 0 && (
                            <div className="space-y-1.5">
                                {moduleRows.map((mod) => (
                                    <div key={mod.module} className="flex items-center justify-between text-xs bg-white/[0.03] border border-white/5 rounded-xl px-3 py-2">
                                        <span className="font-bold text-gray-300">{mod.label}</span>
                                        <span className={mod.active ? 'text-emerald-300 font-bold' : 'text-red-300 font-bold'}>{mod.planLabel}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="min-w-0 flex flex-col gap-3" data-gate-column="activation">
                        <p className="text-xs font-black text-amber-300">خرید یا تمدید لایسنس</p>
                        <p className="text-xs text-gray-400 leading-relaxed">
                            برای خرید یا تمدید، «کد شناسایی سیستم» زیر را کپی کنید و برای فروشنده بفرستید؛ کلید CLIC1 دریافتی را در کادر زیر بچسبانید و «فعال‌سازی لایسنس» را بزنید:
                        </p>
                        <LicenseActivateBox status={status} onActivated={onActivated} />
                        <div className="mt-auto pt-1">
                            <LicenseContactLines status={status} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// ----------------------------------------------------------------------------------------------------
// [تگ: قفل ماژول] وقتی یک بخش لایسنس ندارد؛ داخل ناحیهٔ محتوای برنامه نشان داده می‌شود
// ----------------------------------------------------------------------------------------------------
const ModuleLockedPage = ({ moduleKey, status, onActivated }) => {
    useLucide([moduleKey, status]);
    const mod = (status && status.modules && status.modules[moduleKey]) || null;
    const label = (mod && mod.label) || LICENSE_MODULE_LABELS_FA[moduleKey] || moduleKey;
    return (
        <div className="flex justify-center p-4">
            <div className="bg-[#020617]/95 backdrop-blur-2xl p-8 rounded-[2.5rem] w-full max-w-lg shadow-[0_0_60px_rgba(0,0,0,0.5)] border border-white/10 text-center">
                <div className="mx-auto mb-4 w-14 h-14 rounded-2xl flex items-center justify-center bg-white/5 border border-white/10">
                    <i data-lucide="lock" className="w-7 h-7 text-amber-400"></i>
                </div>
                <h2 className="text-xl font-black text-white mb-2">بخش «{label}» فعال نیست</h2>
                <p className="text-sm text-gray-400 leading-relaxed">
                    لایسنس این بخش روی این سیستم فعال نیست{mod && mod.planLabel ? <> — <span className="text-gray-200 font-bold">{mod.planLabel}</span></> : null}.
                    با کلید لایسنسِ همین بخش می‌توانید آن را فعال کنید:
                </p>
                <LicenseActivateBox status={status} onActivated={onActivated} />
                <LicenseContactLines status={status} />
            </div>
        </div>
    );
};

// ----------------------------------------------------------------------------------------------------
// [تگ: بازنشانی رمز مدیر اصلی] زیر فرم ورود؛ فقط با کد بازنشانی امضاشدهٔ فروشنده
// ----------------------------------------------------------------------------------------------------
const LicenseResetBox = () => {
    const [open, setOpen] = useState(false);
    const [token, setToken] = useState('');
    const [busy, setBusy] = useState(false);
    const [result, setResult] = useState(null);
    const notify = useNotify();
    useLucide([open, result]);

    const handleReset = async (e) => {
        e.preventDefault();
        if (!token.trim()) return notify.show('خطا', 'کد بازنشانی را وارد کنید', 'error');
        setBusy(true);
        try {
            const { ok, data } = await fetchAPI('/license/reset-admin-password', {
                method: 'POST',
                body: { token: token.trim() },
            });
            if (ok && data && data.success) {
                setResult(data);
                setToken('');
            } else {
                notify.show('خطای بازنشانی', (data && (data.message || data.error)) || 'کد بازنشانی معتبر نیست', 'error');
            }
        } catch (err) {
            notify.show('خطای شبکه', 'امکان اتصال به سرور وجود ندارد', 'error');
        } finally {
            setBusy(false);
        }
    };

    if (result) {
        return (
            <div className="mt-6 p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-200 text-xs text-center leading-loose">
                رمز عبور مدیر اصلی بازنشانی شد.
                <div>نام کاربری: <b dir="ltr">{result.username}</b></div>
                <div>رمز موقت: <b dir="ltr" className="text-base">{result.tempPassword}</b></div>
                <div className="text-emerald-300/80">با همین رمز موقت وارد شوید و بلافاصله آن را عوض کنید.</div>
            </div>
        );
    }

    if (!open) {
        return (
            <button type="button" onClick={() => setOpen(true)}
                className="mt-5 w-full text-center text-xs font-bold text-gray-500 hover:text-blue-300 transition-colors">
                رمز عبور مدیر اصلی را فراموش کرده‌ام
            </button>
        );
    }

    return (
        <form onSubmit={handleReset} className="mt-5 space-y-3">
            <p className="text-[11px] text-gray-500 text-center leading-relaxed">
                کد بازنشانی را از پشتیبانی بگیرید و همین‌جا وارد کنید؛ رمز تازهٔ موقت همان لحظه نشان داده می‌شود.
            </p>
            <div className="flex flex-col">
                <label className="text-xs mb-1 block font-medium text-gray-400">کد بازنشانی رمز</label>
                <textarea value={token} onChange={(e) => setToken(e.target.value)} dir="ltr" rows={2}
                    placeholder="HAYAR1...." disabled={busy}
                    className="nexus-input w-full px-3 py-2 text-xs placeholder-gray-500 font-mono" />
            </div>
            <div className="flex gap-2">
                <button type="submit" disabled={busy}
                    className="flex-1 h-11 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-black shadow-lg transition-all active:scale-95 flex items-center justify-center disabled:opacity-60">
                    {busy ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> : 'بازنشانی رمز'}
                </button>
                <button type="button" onClick={() => setOpen(false)}
                    className="px-4 h-11 rounded-2xl bg-white/5 hover:bg-white/10 text-gray-400 text-sm font-bold transition-all">
                    انصراف
                </button>
            </div>
        </form>
    );
};

// اتصال به فضای جهانی (سازگار با الگوی بقیهٔ فایل‌ها)
// ----------------------------------------------------------------------------------------------------
// [تگ: حساب و لایسنس من] مودال فقط‌خواندنی اطلاعات حساب + وضعیت سه بسته + راه خرید/تمدید (۰.۱۷۴)
// ----------------------------------------------------------------------------------------------------
const LICENSE_PACKAGE_ROWS = [
    { key: 'core', label: 'هستهٔ انبار', modules: ['entry', 'withdraw', 'inventory'] },
    { key: 'projects', label: 'پروژه‌ها', modules: ['projects'] },
    { key: 'server', label: 'تنظیمات سرور', modules: ['server'] },
];
const LICENSE_PERM_LABELS_FA = {
    entry: 'ورود قطعه', withdraw: 'برداشت قطعه', inventory: 'موجودی و آمار', projects: 'پروژه‌ها',
    contacts: 'تأمین‌کنندگان', log: 'تاریخچه', users: 'مدیریت کاربران', management: 'مدیریت لیست‌ها و انبارها',
    backup: 'پشتیبان‌گیری', server: 'تنظیمات سرور',
};

const LicenseAccountModal = ({ isOpen, onClose, user, status, onActivated }) => {
    useLucide([isOpen, status, user]);
    if (!isOpen) return null;
    const mods = (status && status.modules) || {};
    const perms = (user && user.permissions && typeof user.permissions === 'object') ? user.permissions : {};
    const permLabels = Object.keys(LICENSE_PERM_LABELS_FA).filter((k) => perms[k] === true || perms[k] === 'true');
    const roleLabel = user && user.role === 'admin' ? 'مدیر سیستم' : 'کاربر';
    const fullName = user && (user.full_name || user.fullName) ? (user.full_name || user.fullName) : '—';
    const row = (label, value, ltr) => (
        <div className="flex items-center justify-between gap-3 py-1.5">
            <span className="text-xs font-bold text-gray-400 shrink-0">{label}</span>
            <span className="text-sm font-bold text-gray-100 text-left" dir={ltr ? 'ltr' : undefined}>{value}</span>
        </div>
    );
    return (
        <div className="fixed inset-0 z-[90] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-[#0f172a]/95 backdrop-blur-2xl border border-white/10 rounded-[2rem] w-[92vw] md:w-[70vw] shadow-2xl max-h-[92vh] overflow-y-auto p-6" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between mb-5">
                    <h3 className="text-lg font-black text-white flex items-center gap-2">
                        <i data-lucide="user" className="text-blue-400"></i> حساب و لایسنس من
                    </h3>
                    <button type="button" onClick={onClose} aria-label="بستن" className="w-8 h-8 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white transition-all flex items-center justify-center">
                        <i data-lucide="x" className="w-4 h-4"></i>
                    </button>
                </div>

                {/* روی نمایشگر پهن دو ستون (۰.۱۷۸)؛ روی باریک همان تک‌ستونی قبلی */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6">
                    <div className="min-w-0 space-y-5" data-account-column="info">
                        <div>
                            <p className="text-xs font-black text-amber-300 mb-2">حساب کاربری</p>
                            <div className="bg-white/5 border border-white/10 rounded-2xl px-4 py-2 divide-y divide-white/5">
                                {row('نام کاربری', (user && user.username) || '—', true)}
                                {row('نام و نام خانوادگی', fullName)}
                                {row('نقش', roleLabel)}
                                {row('دسترسی‌ها', permLabels.length ? permLabels.join('، ') : (user && user.role === 'admin' ? 'دسترسی کامل (مدیر سیستم)' : '—'))}
                            </div>
                        </div>

                        <div>
                            <p className="text-xs font-black text-amber-300 mb-2">وضعیت لایسنس</p>
                            {status && status.isTrial ? (
                                <p className="text-sm font-bold text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-2xl px-4 py-3 mb-3">
                                    نسخهٔ آزمایشی فعال است{status.trialLabel ? <> — <span>{status.trialLabel}</span></> : null}
                                </p>
                            ) : status && !status.licensed ? (
                                <p className="text-sm font-bold text-red-300 bg-red-500/10 border border-red-500/20 rounded-2xl px-4 py-3 mb-3">
                                    لایسنس فعالی روی این سیستم نیست؛ برای ادامهٔ استفاده باید لایسنس تهیه کنید.
                                </p>
                            ) : null}
                            <div className="space-y-3">
                                {LICENSE_PACKAGE_ROWS.map((pkg) => (
                                    <div key={pkg.key} className="bg-white/5 border border-white/10 rounded-2xl px-4 py-3">
                                        <p className="text-sm font-black text-gray-100 mb-1.5">{pkg.label}</p>
                                        {pkg.modules.map((modKey) => {
                                            const m = mods[modKey] || {};
                                            const active = !!m.active;
                                            return (
                                                <div key={modKey} className="flex items-center justify-between gap-3 py-0.5">
                                                    <span className="text-xs text-gray-400">{m.label || LICENSE_MODULE_LABELS_FA[modKey] || modKey}</span>
                                                    <span className={`text-xs font-bold ${active ? 'text-emerald-300' : 'text-gray-500'}`}>
                                                        {m.planLabel || (active ? 'فعال' : 'فعال نیست')}
                                                        {active && m.daysRemaining != null ? ` (${m.daysRemaining} روز مانده)` : ''}
                                                    </span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* ستون خرید: دکمهٔ بستن ته همین ستون می‌نشیند تا دو ستون هم‌پایان دیده شوند */}
                    <div className="min-w-0 flex flex-col gap-3" data-account-column="purchase">
                        <p className="text-xs font-black text-amber-300">خرید یا تمدید لایسنس</p>
                        <p className="text-xs text-gray-400 leading-relaxed">
                            برای خرید یا تمدید، «کد شناسایی سیستم» زیر را کپی کنید و برای فروشنده بفرستید؛ کلید CLIC1 دریافتی را در کادر زیر بچسبانید و «فعال‌سازی لایسنس» را بزنید:
                        </p>
                        <LicenseActivateBox status={status} onActivated={onActivated} />
                        <LicenseContactLines status={status} />
                        <button type="button" onClick={onClose} className="w-full mt-6 md:mt-auto py-3 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white text-sm font-bold transition-all border border-white/5">بستن</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

window.WarehouseLicense = {
    fetchLicenseStatus,
    activateLicenseToken,
    licenseRemainingSummary,
};
window.licenseRemainingSummary = licenseRemainingSummary;
window.LicenseGate = LicenseGate;
window.ModuleLockedPage = ModuleLockedPage;
window.LicenseResetBox = LicenseResetBox;
window.LicenseAccountModal = LicenseAccountModal;
