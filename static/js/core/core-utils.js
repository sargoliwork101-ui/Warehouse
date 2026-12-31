// ====================================================================================================
// نسخه: 0.131
// فایل: core/core-utils.js
// تهیه کننده: ------
//
// توضیحات کلی ماژول:
// این فایل حیاتی‌ترین بخش فرانت‌اند است که قبل از هر فایل دیگری بارگذاری می‌شود.
// 
// وظایف اصلی:
// ۱. تعریف کانتکست‌های سراسری (Context API) برای مدیریت اعلان‌ها و دیالوگ‌ها.
// ۲. تعریف ثابت‌های سیستم مانند آدرس پایه API.
// ۳. توابع کمکی (Utility Functions) برای تبدیل تاریخ شمسی، فرمت‌بندی پول و ...
// ۴. تابع اصلی fetchAPI برای مدیریت تمام درخواست‌های شبکه به سرور پایتون.
// ۵. کامپوننت مدیریت خطا (Error Boundary) برای جلوگیری از کرش کردن کل برنامه.
// ====================================================================================================

// استخراج تمام هوک‌های مورد نیاز از React و در دسترس قرار دادن آن‌ها
const { useState, useEffect, useMemo, useCallback, useRef, memo, createContext, useContext } = React;

// ----------------------------------------------------------------------------------------------------
// [تگ: پیکربندی شبکه]
// آدرس پایه سرور پایتون (Flask). تمام درخواست‌ها به این آدرس ارسال می‌شوند.
// اگر پورت سرور تغییر کند، فقط همین یک خط نیاز به ویرایش دارد.
// ----------------------------------------------------------------------------------------------------
const API_URL = "/api";

// ----------------------------------------------------------------------------------------------------
// [تگ: کانتکست‌های سراسری]
// ایجاد Context برای مدیریت stateهای جهانی بدون نیاز به prop drilling.
// - NotificationContext: برای نمایش پیام‌های Toast در هر جای برنامه.
// - DialogContext: برای نمایش پنجره‌های تایید (Confirm) در هر جای برنامه.
// ----------------------------------------------------------------------------------------------------
const NotificationContext = createContext({ show: () => {} });
const DialogContext = createContext({ ask: () => Promise.resolve(false) });

// هوک‌های سفارشی برای استفاده آسان‌تر از کانتکست‌ها
const useNotify = () => useContext(NotificationContext);
const useDialog = () => useContext(DialogContext);

// ----------------------------------------------------------------------------------------------------
// [تگ: توابع کمکی تاریخ و زمان]
// مجموعه توابعی برای کار با تاریخ شمسی و فرمت‌بندی زمان.
// ----------------------------------------------------------------------------------------------------

// دریافت تاریخ امروز به شمسی (مثلاً: ۱۴۰۳/۱۰/۱۰)
const getJalaliDate = () => new Date().toLocaleDateString('fa-IR');

// تبدیل یک رشته تاریخ میلادی به شمسی (فقط تاریخ)
const toShamsi = (dateStr) => {
    if (!dateStr) return "-";
    try {
        // اگر تاریخ از قبل شمسی است یا فرمت درستی ندارد، همان را برگردان
        if (/[آ-ی]/.test(dateStr) || !/^\d{4}/.test(dateStr)) return dateStr;
        
        const date = new Date(dateStr);
        if (isNaN(date.getTime())) return dateStr;
        
        return new Intl.DateTimeFormat('fa-IR', {
            year: 'numeric', month: '2-digit', day: '2-digit'
        }).format(date);
    } catch (e) { return dateStr; }
};

// تبدیل تاریخ میلادی به شمسی همراه با ساعت و دقیقه
const toShamsiDateTime = (dateStr) => {
    if (!dateStr) return "-";
    try {
        if (/[آ-ی]/.test(dateStr)) return dateStr;
        const date = new Date(dateStr);
        if (isNaN(date.getTime())) return dateStr;
        
        return new Intl.DateTimeFormat('fa-IR', {
            year: 'numeric', month: '2-digit', day: '2-digit',
            hour: '2-digit', minute: '2-digit'
        }).format(date);
    } catch (e) { return dateStr; }
};

// ----------------------------------------------------------------------------------------------------
// [تگ: فرمت‌بندی پول]
// جدا کردن اعداد سه رقم سه رقم با کاما (مثلاً: ۱,۰۰۰,۰۰۰).
// از Regex برای جایگزینی استفاده می‌کند.
// ----------------------------------------------------------------------------------------------------
const formatNumberWithCommas = (v) => v ? String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ",") : "";

// ----------------------------------------------------------------------------------------------------
// [تگ: مدیریت درخواست‌های شبکه]
// یک Wrapper هوشمند روی تابع fetch استاندارد جاوااسکریپت.
// این تابع هدرهای لازم (Content-Type) را تنظیم کرده و خطاها را مدیریت می‌کند.
// ----------------------------------------------------------------------------------------------------
// ----------------------------------------------------------------------------------------------------
// [تگ: مدیریت توکن نشست]
// توکن پس از ورود موفق از سرور گرفته می‌شود و در sessionStorage نگه داشته می‌شود.
// بدون این توکن، سرور هیچ درخواست API را قبول نمی‌کند (خطای ۴۰۱).
// ----------------------------------------------------------------------------------------------------
const AUTH_TOKEN_KEY = 'hy_auth_token';

const getAuthToken = () => {
    try { return sessionStorage.getItem(AUTH_TOKEN_KEY) || ''; } catch (e) { return ''; }
};

const setAuthToken = (token) => {
    try {
        if (token) sessionStorage.setItem(AUTH_TOKEN_KEY, token);
        else sessionStorage.removeItem(AUTH_TOKEN_KEY);
    } catch (e) { /* حافظه مرورگر در دسترس نیست؛ فقط در حافظه برنامه می‌ماند */ }
};

const clearAuthToken = () => setAuthToken('');

// ساخت هدرهای استاندارد درخواست (توکن + نوع محتوا)
const buildAuthHeaders = (extra = {}) => {
    const headers = { 'Content-Type': 'application/json', ...extra };
    const token = getAuthToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
    return headers;
};

// برای درخواست‌های FormData: فقط توکن فرستاده می‌شود تا مرورگر خودش boundary را بسازد
const authHeaderOnly = () => {
    const token = getAuthToken();
    return token ? { 'Authorization': `Bearer ${token}` } : {};
};

const fetchAPI = async (endpoint, { method = 'GET', body = null } = {}) => {
    const options = {
        method,
        headers: buildAuthHeaders()
    };
    
    // اگر متدی غیر از GET باشد و بدنه داشته باشد، آن را به JSON تبدیل می‌کند
    if (body) options.body = JSON.stringify(body);
    
    try {
        const res = await fetch(`${API_URL}${endpoint}`, options);
        // اگر نشست منقضی شده باشد، کاربر به صفحه ورود برمی‌گردد
        if (res.status === 401 && typeof window.__onAuthExpired === 'function') {
            clearAuthToken();
            window.__onAuthExpired();
        }
        // تبدیل پاسخ سرور به JSON
        const data = await res.json();
        // اگر لایسنس منقضی یا ماژولی قفل شده باشد، برنامه وضعیت را تازه می‌کند و دروازه/قفل را نشان می‌دهد
        if (res.status === 402 && data && typeof window.__onLicenseRequired === 'function'
            && (data.code === 'LICENSE_REQUIRED' || /^MODULE_.+_REQUIRED$/.test(data.code || ''))) {
            window.__onLicenseRequired(data);
        }
        // بازگرداندن یک آبجکت استاندارد شامل وضعیت موفقیت، داده و کد وضعیت HTTP
        return { ok: res.ok, data, status: res.status };
    } catch (error) {
        console.error(`API Error (${endpoint}):`, error);
        // پرتاب خطا برای مدیریت در لایه بالاتر (مثلاً نمایش پیام خطا به کاربر)
        throw error;
    }
};

// ----------------------------------------------------------------------------------------------------
// [تگ: هوک مدیریت آیکون‌ها]
// این هوک اطمینان حاصل می‌کند که بعد از هر بار رندر شدن کامپوننت،
// کتابخانه Lucide اجرا شده و تگ‌های <i> را به SVG تبدیل می‌کند.
// ----------------------------------------------------------------------------------------------------
// [۰.۲.۰۶] یک نوبت مشترک برای ساخت آیکن‌ها: وقتی ۲۰ ردیف فهرست با هم ساخته می‌شوند، هر ردیف
// و هر عدد موجودی جداگانه createIcons را صدا می‌زد و کل صفحه ۲۰ بار پیمایش می‌شد. حالا همهٔ
// درخواست‌های همان لحظه در یک نوبت جمع می‌شوند؛ آیکن‌ها همان ۵۰ میلی‌ثانیه بعد ظاهر می‌شوند.
let lucidePassTimer = null;
const scheduleLucideIcons = () => {
    if (lucidePassTimer !== null) return;
    lucidePassTimer = setTimeout(() => {
        lucidePassTimer = null;
        if (window.lucide) window.lucide.createIcons();
    }, 50);
};
window.scheduleLucideIcons = scheduleLucideIcons;

const useLucide = (dependencies) => {
    useEffect(() => {
        if (!window.lucide) return undefined;
        // تاخیر کوچک برای اطمینان از اینکه DOM کاملاً بروز شده است (مشترک بین همهٔ کامپوننت‌ها)
        scheduleLucideIcons();
        return undefined;
    }, dependencies);
};

// ----------------------------------------------------------------------------------------------------
// [تگ: پیام تایید از سرور] (۰.۱۸۴)
// درخواست صاحب پروژه: «پیام تاییدتو باید از سرور بگیری و بعد تایید کنی نه اینکه از خودت الکی
// بگی ثبت شده». این تابع هیچ متن ثابتی از خودش نمی‌سازد: کد انبار، موجودی قبل/بعد و نوع عملیات
// (insert / merge / refill / update / no_change) همه از پاسخ سرور خوانده می‌شوند.
// خروجی: { title, message, type } که مستقیم به notify.show داده می‌شود.
// ----------------------------------------------------------------------------------------------------
const describeSaveResult = (data) => {
    if (!data || typeof data !== 'object') {
        return { title: 'ثبت انجام نشد', message: 'پاسخ سرور خوانده نشد؛ ثبت تایید نشد.', type: 'error' };
    }
    if (data.action === 'no_change') {
        return {
            title: 'هیچ تغییری ثبت نشد',
            message: data.message || 'هیچ تغییری اعمال نشد؛ چیزی ذخیره نشد.',
            type: 'warning',
        };
    }
    if (data.success !== true) {
        return {
            title: 'ثبت انجام نشد',
            message: data.error || data.message || 'سرور ثبت را تایید نکرد.',
            type: 'error',
        };
    }
    const part = data.part || null;
    if (!part || !part.part_code) {
        return {
            title: 'نتیجه نامشخص',
            message: 'سرور پاسخ داد ولی جزئیات ثبت (کد انبار) برنگشت؛ تاریخچه را بررسی کنید.',
            type: 'warning',
        };
    }
    const code = part.part_code;
    // [۰.۲.۰۹] اگر کد اصلاح شده باشد، سرور می‌گوید کد قبلی در چند سند تاریخچه و برگهٔ ورود هم عوض شد.
    const renamed = data.code_updates && (Number(data.code_updates.history || 0) + Number(data.code_updates.receipts || 0)) > 0
        ? ` — کد قبلی در ${data.code_updates.history || 0} سند تاریخچه و ${data.code_updates.receipts || 0} برگهٔ ورود هم اصلاح شد` : '';
    const before = typeof data.quantity_before === 'number' ? data.quantity_before : null;
    const after = typeof data.quantity_after === 'number' ? data.quantity_after : part.quantity;
    // [۰.۱۹۱] موجودی همان انبار هم در پیام بیاید، چون جمع کل با موجودی یک انبار یکی نیست.
    const inWarehouse = (data.warehouse && typeof data.warehouse.quantity === 'number')
        ? ` — انبار «${data.warehouse.name || ''}»: ${data.warehouse.quantity} عدد` : '';
    if (data.action === 'merge') {
        return {
            title: 'به قطعهٔ موجود اضافه شد',
            message: `روی قطعهٔ ${code} ادغام شد؛ موجودی از ${before} به ${after} رسید — قطعهٔ جدید ساخته نشد.${inWarehouse}${renamed}`,
            type: 'warning',
        };
    }
    if (data.action === 'refill') {
        return {
            title: 'موجودی افزایش یافت',
            message: `کد ${code} — موجودی از ${before} به ${after}.${inWarehouse}${renamed}`,
            type: 'success',
        };
    }
    if (data.action === 'update') {
        return { title: 'ذخیره شد', message: `کد ${code} — موجودی ${after}.${inWarehouse}${renamed}`, type: 'success' };
    }
    return { title: 'ثبت شد', message: `قطعه با کد ${code} ثبت شد؛ موجودی: ${after}.${inWarehouse}`, type: 'success' };
};

// ----------------------------------------------------------------------------------------------------
// [تگ: مدیریت خطای سراسری (Error Boundary)]
// یک کامپوننت کلاس (Class Component) که دور کل برنامه پیچیده می‌شود.
// اگر خطایی در رندرینگ کامپوننت‌های فرزند رخ دهد، به جای سفید شدن کل صفحه،
// یک پیام خطای دوستانه نمایش می‌دهد.
// ----------------------------------------------------------------------------------------------------
class ErrorBoundary extends React.Component {
    constructor(props) { super(props); this.state = { hasError: false, error: null }; }
    
    // متد چرخه حیات برای دریافت خطا
    static getDerivedStateFromError(error) { return { hasError: true, error }; }
    
    // لاگ کردن خطا در کنسول برای توسعه‌دهنده
    componentDidCatch(error, errorInfo) { console.error("React Error:", error, errorInfo); }
    
    render() {
        if (this.state.hasError) {
            return (
                <div className="flex flex-col items-center justify-center h-full text-red-400 p-8 text-center glass-panel rounded-2xl m-4">
                    <i data-lucide="alert-triangle" className="w-16 h-16 mb-4 opacity-50"></i>
                    <h2 className="text-xl font-bold mb-2">خطا در نمایش صفحه</h2>
                    <p className="text-sm opacity-70 mb-4 ltr font-mono bg-black/20 p-2 rounded">{this.state.error?.message}</p>
                    <button onClick={() => this.setState({ hasError: false })} className="px-4 py-2 bg-white/10 rounded hover:bg-white/20 transition font-bold">تلاش مجدد</button>
                </div>
            );
        }
        return this.props.children;
    }
}

// ----------------------------------------------------------------------------------------------------
// [تگ: اتصال به فضای جهانی]
// تمام توابع و متغیرهای تعریف شده به شیء window متصل می‌شوند تا
// در سایر فایل‌های اسکریپت (بدون نیاز به ماژول سیستم) قابل دسترس باشند.
// ----------------------------------------------------------------------------------------------------
window.NotificationContext = NotificationContext;
window.DialogContext = DialogContext;
window.useNotify = useNotify;
window.useDialog = useDialog;
window.getJalaliDate = getJalaliDate;
window.toShamsi = toShamsi;
window.toShamsiDateTime = toShamsiDateTime;
window.formatNumberWithCommas = formatNumberWithCommas;
window.fetchAPI = fetchAPI;
window.useLucide = useLucide;
window.describeSaveResult = describeSaveResult;
window.getAuthToken = getAuthToken;
window.setAuthToken = setAuthToken;
window.clearAuthToken = clearAuthToken;
window.buildAuthHeaders = buildAuthHeaders;
window.authHeaderOnly = authHeaderOnly;
window.ErrorBoundary = ErrorBoundary;