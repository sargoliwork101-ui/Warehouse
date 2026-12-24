// ====================================================================================================
// نسخه: 0.131
// فایل: admin/server.js
// تهیه کننده: ------
//
// توضیحات کلی ماژول:
// این فایل حاوی کامپوننت `ServerSettingsPage` است که رابط کاربری تنظیمات هسته سرور را فراهم می‌کند.
// 
// وظایف اصلی:
// ۱. نمایش و ویرایش اطلاعات اتصال به دیتابیس MySQL (آدرس، پورت، نام کاربری، رمز عبور).
// ۲. تنظیم مسیر فایل‌های اجرایی حیاتی برای بک‌آپ و ریستور (mysqldump.exe و mysql.exe).
// ۳. ذخیره تنظیمات در فایل `server_config.json` سمت سرور.
// ۴. نمایش راهنما و هشدارهای امنیتی برای جلوگیری از قطع اتصال اشتباه.
//
// نکته مهم: این تنظیمات مستقیماً بر عملکرد کل سیستم و ارتباط با داده‌ها تاثیر می‌گذارد.
// ====================================================================================================

// استخراج هوک‌های مورد نیاز از کتابخانه React
const { useState, useEffect } = React;

const readEntryUsdDecimalPlaces = (globalConfig) => {
    if (window.getEntryUsdDecimalPlaces) return window.getEntryUsdDecimalPlaces(globalConfig);
    const raw = globalConfig?.General?.usd_decimal_places;
    if (typeof raw === 'number') {
        return Number.isInteger(raw) && raw >= 0 && raw <= 6 ? raw : 3;
    }
    if (typeof raw !== 'string' || !/^\d+$/.test(raw.trim())) return 3;
    const value = Number(raw);
    return Number.isInteger(value) && value >= 0 && value <= 6 ? value : 3;
};

const isEntryUsdDecimalPlacesValid = (value) => {
    if (window.isValidEntryUsdDecimalPlaces) return window.isValidEntryUsdDecimalPlaces(value);
    if (typeof value === 'number') return Number.isInteger(value) && value >= 0 && value <= 6;
    if (typeof value !== 'string' || !/^\d+$/.test(value.trim())) return false;
    const number = Number(value);
    return Number.isInteger(number) && number >= 0 && number <= 6;
};

// تنظیم نمایش قیمت دلاری همان کانفیگ سراسری را به‌روزرسانی می‌کند تا صفحهٔ ورود
// بلافاصله پس از ذخیره، بدون نیاز به refresh از مقدار تازه استفاده کند.
const EntrySettingsTab = ({ globalConfig, onConfigUpdate, serverStatus }) => {
    const notify = useNotify();
    const [decimals, setDecimals] = useState(() => String(readEntryUsdDecimalPlaces(globalConfig)));
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        setDecimals(String(readEntryUsdDecimalPlaces(globalConfig)));
    }, [globalConfig]);

    const valid = isEntryUsdDecimalPlacesValid(decimals);
    const previewDecimals = valid ? Number(decimals) : 3;
    const previewConfig = { General: { usd_decimal_places: previewDecimals } };
    const preview = window.formatEntryUsdPrice
        ? window.formatEntryUsdPrice(1.23456, previewConfig)
        : Number(1.23456).toLocaleString(undefined, { minimumFractionDigits: previewDecimals, maximumFractionDigits: previewDecimals });

    const save = async () => {
        if (!valid) {
            notify.show('مقدار نامعتبر', 'تعداد رقم بعد از ممیز باید یک عدد صحیح بین ۰ تا ۶ باشد.', 'error');
            return;
        }
        if (!globalConfig) return;
        const value = Number(decimals);
        const nextConfig = {
            ...globalConfig,
            General: { ...(globalConfig.General || {}), usd_decimal_places: value },
        };
        setSaving(true);
        try {
            const { ok, data } = await fetchAPI('/settings/config', { method: 'POST', body: nextConfig });
            if (!ok) {
                notify.show('خطا', data.error || 'ذخیرهٔ تنظیمات ورود قطعه ممکن نشد.', 'error');
                return;
            }
            if (typeof onConfigUpdate === 'function') onConfigUpdate(nextConfig);
            setDecimals(String(value));
            notify.show('موفقیت', 'تنظیمات نمایش قیمت دلاری ذخیره شد.', 'success');
        } catch (_) {
            notify.show('خطای شبکه', 'ارتباط با سرور برقرار نشد.', 'error');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div data-testid="entry-settings-tab" className="max-w-2xl mx-auto glass-panel p-8 rounded-[2.5rem] border border-white/10 shadow-2xl relative bg-[#0f172a]/90 overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 to-indigo-600"></div>
            <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
                <i data-lucide="package-plus" className="w-5 h-5 text-blue-400"></i>
                نمایش قیمت دلاری در ورود قطعه
            </h3>
            <p className="text-sm text-gray-400 leading-7 mb-6">تعداد صفر بعد از ممیز را تعیین کنید. این تنظیم فقط قالب نمایش را تغییر می‌دهد و قیمت تومانی، نرخ دلار یا مقادیر ذخیره‌شده را عوض نمی‌کند.</p>
            <label htmlFor="entry-usd-decimal-places" className="block text-sm font-bold text-gray-300 mb-2">تعداد رقم بعد از ممیز</label>
            <input
                id="entry-usd-decimal-places"
                data-testid="entry-usd-decimal-places"
                type="number"
                min="0"
                max="6"
                step="1"
                dir="ltr"
                value={decimals}
                onChange={e => setDecimals(e.target.value)}
                className="nexus-input w-32 px-4 py-2 text-center font-mono font-bold text-blue-300"
            />
            <p className="text-xs text-gray-500 mt-2">مقدار پیش‌فرض ۳ است و مقدار مجاز از ۰ تا ۶ است.</p>
            <div className="mt-6 p-4 rounded-xl bg-blue-500/5 border border-blue-500/20 text-sm text-gray-300">
                نمونهٔ نمایش: <span data-testid="entry-usd-preview" dir="ltr" className="font-mono font-bold text-sky-300">{preview}</span>
            </div>
            <button
                type="button"
                data-testid="entry-settings-save"
                onClick={save}
                disabled={saving || !serverStatus || !globalConfig}
                className="mt-6 w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold transition disabled:opacity-50"
            >{saving ? 'در حال ذخیره...' : 'ذخیره تنظیمات ورود قطعه'}</button>
        </div>
    );
};

// ----------------------------------------------------------------------------------------------------
// [تگ: کامپوننت تنظیمات سرور]
// ----------------------------------------------------------------------------------------------------
const ServerSettingsPage = ({ serverStatus, globalConfig, onConfigUpdate }) => {
    // ------------------------------------------------------------------------------------------------
    // [تگ: مدیریت وضعیت (State)]
    // config: آبجکت حاوی تمام پارامترهای تنظیمات. مقادیر پیش‌فرض برای راهنمایی کاربر قرار داده شده‌اند.
    // showPass: وضعیت نمایش یا مخفی بودن فیلد رمز عبور.
    // loading: وضعیت در حال پردازش بودن درخواست‌ها.
    // ------------------------------------------------------------------------------------------------
    // خط ۴۴ تا ۴۸ فایل admin/server.js را با این جایگزین کنید:
    const [config, setConfig] = useState({
        host: '', user: '', password: '', password_configured: false, password_from_environment: false, database: '', port: 3306,
        // اینجا آدرس‌های پیش‌فرض را می‌نویسیم تا کاربر ببیند و الگوی صحیح را بداند
        mysqldump_path: 'C:\\Program Files\\MySQL\\MySQL Server 8.0\\bin\\mysqldump.exe', 
        mysql_client_path: 'C:\\Program Files\\MySQL\\MySQL Server 8.0\\bin\\mysql.exe'
    });
    const [showPass, setShowPass] = useState(false);
    const [loading, setLoading] = useState(false);
    const [originsText, setOriginsText] = useState('');
    const [originsLoading, setOriginsLoading] = useState(false);
    const [originsReady, setOriginsReady] = useState(false);
    const [protectionEnabled, setProtectionEnabled] = useState(true);
    const [settingsTab, setSettingsTab] = useState('server'); // تب فعال صفحه تنظیمات: server | appearance | entry

    // ----------------------------------------------------------------------------------------------------
    // [تگ: تم ظاهری]
    // انتخاب تم از فهرست HYTheme؛ ذخیره فقط محلی در localStorage است و به سرور
    // یا حساب کاربری وابسته نیست (کلید hy-theme — جزئیات در core/theme-boot.js).
    // ----------------------------------------------------------------------------------------------------
    const [theme, setThemeState] = useState(() => (window.HYTheme ? window.HYTheme.get() : 'default'));
    const [displayScale, setDisplayScaleState] = useState(() => (window.HYDisplayScale ? window.HYDisplayScale.get() : 100));
    const applyDisplayScale = (val) => {
        const next = window.HYDisplayScale ? window.HYDisplayScale.set(val) : 100;
        setDisplayScaleState(next);
    };
    useEffect(() => {
        const timer = setTimeout(() => { if (window.lucide) window.lucide.createIcons(); }, 50);
        return () => clearTimeout(timer);
    }, [settingsTab]);
    const themeList = (window.HYTheme && window.HYTheme.list()) || [];
    const applyTheme = (id) => {
        if (!window.HYTheme || !window.HYTheme.set(id)) return;
        setThemeState(id);
        const found = themeList.find(t => t.id === id);
        notify.show('موفقیت', `تم «${found ? found.name : id}» اعمال شد.`, 'success');
        // رندر مجدد آیکون‌های Lucide پس از تغییر وضعیت
        setTimeout(() => { if (window.lucide) window.lucide.createIcons(); }, 50);
    };
    
    // استفاده از توابع کمکی سراسری برای اعلان و دیالوگ (تعریف شده در Main Application)
    const notify = useNotify();
    const dialog = useDialog();

    // ------------------------------------------------------------------------------------------------
    // [تگ: دریافت تنظیمات]
    // دریافت تنظیمات فعلی ذخیره شده در فایل کانفیگ سرور هنگام لود صفحه.
    // ------------------------------------------------------------------------------------------------
    useEffect(() => {
        const loadSettings = async () => {
            try {
                // فراخوانی API اختصاصی تنظیمات سرور
                const { ok, data } = await fetchAPI('/admin/server-settings');
                // ترکیب داده‌های دریافتی با مقادیر پیش‌فرض استیت
                if (ok) setConfig(prev => ({ ...prev, ...data }));
            } catch (e) {
                console.error("Error loading server settings", e);
            }
        };
        loadSettings();
        fetchAPI('/admin/allowed-origins').then(({ok, data}) => {
            if (!ok || !Array.isArray(data.origins)) throw new Error('load failed');
            setOriginsText(data.origins.join('\n')); setProtectionEnabled(data.protection_enabled !== false); setOriginsReady(true);
        }).catch(() => notify.show('خطا', 'دریافت آدرس‌های مجاز ممکن نشد؛ ذخیره غیرفعال است.', 'error'));
    }, []);

    // رفرش آیکون‌های Lucide در صورت تغییر وضعیت لودینگ
    useEffect(() => {
        if (window.lucide) window.lucide.createIcons();
    }, [loading]);

    // ------------------------------------------------------------------------------------------------
    // [تگ: ذخیره تنظیمات]
    // ارسال تنظیمات جدید به سرور برای ذخیره‌سازی.
    // شامل نمایش هشدار جدی به کاربر، زیرا تنظیمات غلط باعث از کار افتادن برنامه می‌شود.
    // ------------------------------------------------------------------------------------------------
    const handleSave = async () => {
        const confirmed = await dialog.ask(
            "تغییر تنظیمات سرور", 
            "هشدار: تغییر اشتباه مشخصات سرور باعث قطع دسترسی کل سیستم به دیتابیس می‌شود. آیا از صحت اطلاعات اطمینان دارید؟", 
            "warning"
        );

        if (confirmed) {
            setLoading(true);
            try {
                const { ok, data } = await fetchAPI('/admin/server-settings', {
                    method: 'POST',
                    body: config
                });
                if (ok) {
                    setConfig(prev => ({...prev, password: '', password_configured: prev.password_configured || !!prev.password}));
                    notify.show('موفقیت', "تنظیمات با موفقیت در فایل server_config.json ذخیره شد. لطفاً یک بار برنامه پایتون را بازنشانی کنید.", 'success');
                } else {
                    notify.show('خطا', data.error || "خطا در ذخیره‌سازی تنظیمات", 'error');
                }
            } catch (e) {
                notify.show('خطای شبکه', "ارتباط با سرور برقرار نشد.", 'error');
            } finally {
                setLoading(false);
            }
        }
    };

    const saveOrigins = async () => {
        const origins = originsText.split('\n').map(value => value.trim()).filter(Boolean);
        if (!await dialog.ask('دسترسی سایت‌ها', 'فقط آدرس سایت مورد اعتماد را وارد کنید. آدرس اشتباه می‌تواند دسترسی را قطع یا امنیت را کاهش دهد. ادامه می‌دهید؟', 'warning')) return;
        setOriginsLoading(true);
        try {
            const {ok, data} = await fetchAPI('/admin/allowed-origins', {method:'POST', body:{origins}});
            if (!ok) { notify.show('خطا', data.error || 'ذخیره آدرس‌ها ممکن نشد.', 'error'); return; }
            setOriginsText(data.origins.join('\n'));
            notify.show('موفقیت', 'آدرس‌های مجاز ذخیره شدند.', 'success');
        } catch (_) { notify.show('خطا', 'ارتباط با سرور برقرار نشد؛ نتیجه را دوباره بررسی کنید.', 'error'); }
        finally { setOriginsLoading(false); }
    };

    const toggleOriginProtection = async () => {
        const next = !protectionEnabled;
        const message = next ? 'محافظت دوباره فعال می‌شود و فقط سایت‌های مجاز دسترسی مرورگری دارند.' : 'هشدار: با خاموش‌کردن محافظت، سایت‌های دیگر هم می‌توانند از مرورگر به سرور درخواست بدهند و امنیت کمتر می‌شود. ادامه می‌دهید؟';
        if (!await dialog.ask(next ? 'فعال‌کردن محافظت سایت‌ها' : 'خاموش‌کردن محافظت سایت‌ها', message, 'warning')) return;
        setOriginsLoading(true);
        try {
            const {ok, data} = await fetchAPI('/admin/allowed-origins', {method:'POST', body:{protection_enabled:next}});
            if (!ok) { notify.show('خطا', data.error || 'تغییر وضعیت ممکن نشد.', 'error'); return; }
            setProtectionEnabled(data.protection_enabled);
            notify.show('موفقیت', next ? 'محافظت سایت‌ها فعال شد.' : 'محافظت سایت‌ها خاموش شد؛ امنیت کمتر است.', 'success');
        } catch (_) { notify.show('خطا', 'نتیجه تغییر نامشخص است؛ صفحه را دوباره باز و وضعیت را بررسی کنید.', 'error'); }
        finally { setOriginsLoading(false); }
    };

    // ------------------------------------------------------------------------------------------------
    // [تگ: رندر رابط کاربری]
    // ساختار فرم تنظیمات شامل کارت‌های شیشه‌ای، اینپوت‌ها و توضیحات راهنما.
    // ------------------------------------------------------------------------------------------------
    const settingsHeader = settingsTab === 'server'
        ? { title: 'تنظیمات هسته سیستم', description: 'پیکربندی پارامترهای اتصال به سرور MySQL' }
        : settingsTab === 'appearance'
            ? { title: 'ظاهر برنامه', description: 'انتخاب تم و ظاهر کلی برنامه' }
            : { title: 'تنظیمات ورود قطعه', description: 'تنظیم نمایش قیمت دلاری در صفحهٔ ورود' };

    return (
        <div className="flex-1 p-8 overflow-y-auto custom-scroll" dir="rtl">
            <header className="mb-8 pb-6 border-b border-white/5">
                <h2 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
                    <i data-lucide="server" className="w-8 h-8 text-blue-400"></i>
                    {settingsHeader.title}<window.GuideHelp section="settings" label="تنظیمات" />
                </h2>
                <p className="text-gray-400 text-sm mt-1 font-medium">{settingsHeader.description}</p>
            </header>

            {/* نوار تب‌های تنظیمات: سرور | ظاهر برنامه | ورود قطعه */}
            <div className="inline-flex gap-1 p-1.5 mb-6 rounded-2xl bg-white/[0.04] border border-white/10 shadow-inner" role="tablist" aria-label="بخش‌های تنظیمات">
                <button type="button" role="tab" aria-selected={settingsTab === 'server'} onClick={() => setSettingsTab('server')}
                    className={`px-5 py-2.5 rounded-xl text-sm font-black transition-all ${settingsTab === 'server' ? 'bg-blue-600 text-white shadow-lg' : 'bg-white/5 text-gray-400 hover:text-white'}`}>تنظیمات سرور</button>
                <button type="button" role="tab" aria-selected={settingsTab === 'appearance'} onClick={() => setSettingsTab('appearance')}
                    className={`px-5 py-2.5 rounded-xl text-sm font-black transition-all ${settingsTab === 'appearance' ? 'bg-blue-600 text-white shadow-lg' : 'bg-white/5 text-gray-400 hover:text-white'}`}>ظاهر برنامه</button>
                <button type="button" role="tab" aria-selected={settingsTab === 'entry'} onClick={() => setSettingsTab('entry')}
                    className={`px-5 py-2.5 rounded-xl text-sm font-black transition-all ${settingsTab === 'entry' ? 'bg-blue-600 text-white shadow-lg' : 'bg-white/5 text-gray-400 hover:text-white'}`}>ورود قطعه</button>
            </div>

            {settingsTab === 'server' && (
            <div className="max-w-2xl mx-auto glass-panel p-8 rounded-[2.5rem] border border-white/10 shadow-2xl relative bg-[#0f172a]/90 overflow-hidden">
                {/* دکوراسیون گرافیکی بالای کارت */}
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 to-indigo-600"></div>
                
                {/* بخش اول: اطلاعات اتصال به دیتابیس */}
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><i data-lucide="database" className="w-5 h-5 text-blue-400"></i>اتصال دیتابیس (MySQL)</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 relative z-10">
                    {/* استفاده از کامپوننت NexusInput برای ظاهر یکپارچه */}
                    <NexusInput 
                        label="آدرس سرور (Host)" 
                        value={config.host} 
                        onChange={e => setConfig({...config, host: e.target.value})} 
                        dir="ltr" 
                        className="text-center font-mono text-blue-300"
                        placeholder="127.0.0.1"
                    />
                    <NexusInput 
                        label="پورت (Port)" 
                        type="number"
                        value={config.port} 
                        onChange={e => setConfig({...config, port: parseInt(e.target.value) || 0})}
                        dir="ltr" 
                        className="text-center font-mono"
                        placeholder="3306"
                    />
                    <NexusInput 
                        label="نام کاربری دیتابیس" 
                        value={config.user} 
                        onChange={e => setConfig({...config, user: e.target.value})} 
                        dir="ltr" 
                        className="text-center"
                        placeholder="root"
                    />
                    <NexusInput 
                        label="نام دیتابیس (Schema)" 
                        value={config.database} 
                        onChange={e => setConfig({...config, database: e.target.value})} 
                        dir="ltr" 
                        className="text-center text-nexus-accent font-bold"
                        placeholder="HY"
                    />
                    <div className="md:col-span-2 relative">
                        <NexusInput 
                            label="رمز عبور MySQL" 
                            type={showPass ? "text" : "password"}
                            value={config.password} 
                            disabled={config.password_from_environment}
                            onChange={e => setConfig({...config, password: e.target.value})} 
                            dir="rtl" 
                            className="nexus-input w-full px-3 py-2 text-sm placeholder-gray-500 text-center font-mono"
                            placeholder={config.password_from_environment ? "رمز از محیط سرور تأمین می‌شود" : (config.password_configured ? "برای حفظ رمز فعلی خالی بگذارید" : "رمز جدید را وارد کنید") }
                        />
                        {/* دکمه نمایش/مخفی کردن رمز */}
                        <button 
                            type="button"
                            onClick={() => setShowPass(!showPass)}
                            className="absolute left-3 top-9 text-gray-500 hover:text-white transition-colors"
                        >
                            <i data-lucide={showPass ? "eye-off" : "eye"} className="w-5 h-5"></i>
                        </button>
                    </div>
                </div>

                {/* بخش دوم: تنظیمات مسیر فایل‌های اجرایی (برای بک‌آپ/ریستور) */}
                <div className="glass-panel p-6 rounded-[2rem] border border-white/10 shadow-2xl relative bg-[#0f172a]/90">
                    <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2"><i data-lucide="folder-cog" className="w-5 h-5 text-orange-400"></i>مسیر فایل‌های اجرایی (Binaries)</h3>
                    <div className="space-y-4">
                        <div className="p-3 bg-orange-500/5 border border-orange-500/20 rounded-xl text-xs text-orange-300 leading-relaxed mb-4">
                            <i data-lucide="info" className="w-4 h-4 inline-block ml-1 align-middle"></i>
                            برای بک‌آپ و ریستور، سیستم نیاز دارد بداند MySQL کجا نصب شده است. آدرس فایل‌های <b>mysqldump.exe</b> و <b>mysql.exe</b> را در زیر وارد کنید.
                        </div>
                        
                        <NexusInput 
                            label="مسیر فایل mysqldump.exe (برای بک‌آپ)" 
                            value={config.mysqldump_path || ''} 
                            onChange={e => setConfig({...config, mysqldump_path: e.target.value})} 
                            dir="ltr" 
                            className="text-left font-mono text-xs text-gray-300"
                            placeholder="C:\Program Files\MySQL\MySQL Server 8.0\bin\mysqldump.exe"
                        />
                        
                        <NexusInput 
                            label="مسیر فایل mysql.exe (برای ریستور)" 
                            value={config.mysql_client_path || ''} 
                            onChange={e => setConfig({...config, mysql_client_path: e.target.value})} 
                            dir="ltr" 
                            className="text-left font-mono text-xs text-gray-300"
                            placeholder="C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"
                        />
                    </div>
                </div>

                <div className="glass-panel p-6 rounded-[2rem] border border-white/10 my-6" dir="rtl">
                    <h3 className="text-lg font-bold text-white mb-3">دسترسی سایت‌ها</h3>
                    <p className="text-sm text-gray-300 leading-7">برنامه از آدرس خودش استفاده می‌کند. فقط اگر سایت جداگانه و مورد اعتمادی باید به سرور وصل شود، آدرس دقیق آن را با HTTPS وارد کنید؛ هر آدرس در یک خط. وقتی محافظت فعال است، فهرست خالی دسترسی سایت جداگانه را مجاز نمی‌کند.</p>
                    <p className="text-xs text-orange-300 leading-6 mt-2">آدرس اشتباه ممکن است ارتباط را قطع یا امنیت را کم کند. این تنظیم به‌تنهایی برنامه را روی اینترنت منتشر نمی‌کند.</p>
                    <p role="status" className={`text-sm mt-3 font-bold ${protectionEnabled ? 'text-emerald-300' : 'text-red-300'}`}>{protectionEnabled ? 'محافظت سایت‌ها فعال است.' : 'هشدار: محافظت سایت‌ها خاموش است؛ امنیت کمتر است.'}</p>
                    <button type="button" aria-pressed={!protectionEnabled} disabled={!originsReady || originsLoading || !serverStatus} onClick={toggleOriginProtection} className="mt-3 rounded-xl bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 disabled:opacity-50">{protectionEnabled ? 'خاموش‌کردن محافظت سایت‌ها' : 'فعال‌کردن محافظت سایت‌ها'}</button>
                    <label htmlFor="allowed-origins" className="block text-sm text-gray-200 mt-4 mb-2">آدرس سایت‌های مجاز</label>
                    <textarea id="allowed-origins" dir="ltr" rows="3" value={originsText} onChange={e=>setOriginsText(e.target.value)} disabled={!originsReady} placeholder="https://example.com" className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 text-white text-left" />
                    <button type="button" disabled={!originsReady || originsLoading || !serverStatus} onClick={saveOrigins} className="mt-3 rounded-xl bg-blue-700 hover:bg-blue-600 text-white px-4 py-2 disabled:opacity-50">ذخیره آدرس‌های مجاز</button>
                </div>
                {/* راهنمای انتهایی */}
                <div className="bg-blue-500/5 border border-blue-500/20 p-5 rounded-2xl flex items-start gap-4 mb-8">
                    <div className="p-2 bg-blue-500/20 rounded-lg text-blue-400">
                        <i data-lucide="info" className="w-5 h-5"></i>
                    </div>
                    <div>
                        <h4 className="text-blue-200 font-bold text-sm mb-1">راهنمای سیستمی:</h4>
                        <p className="text-xs text-gray-400 leading-relaxed">
                            رمز ذخیره‌شده نمایش داده نمی‌شود. در صورت قطع اتصال، از ابزار تنظیم رمز بانک در رایانه سرور استفاده کنید؛ حذف فایل تنظیمات می‌تواند اتصال را قطع کند.
                        </p>
                    </div>
                </div>

                {/* دکمه ذخیره نهایی */}
                <button 
                    onClick={handleSave} 
                    disabled={loading || !serverStatus}
                    className="w-full py-4 rounded-2xl font-black text-white text-sm shadow-xl transition-all flex items-center justify-center gap-3 bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-500 hover:to-indigo-600 hover:scale-[1.01] active:scale-95 disabled:opacity-50 disabled:grayscale"
                >
                    {loading ? (
                        <i data-lucide="refresh-cw" className="animate-spin w-5 h-5"></i>
                    ) : (
                        <i data-lucide="save" className="w-5 h-5"></i>
                    )}
                    <span>ذخیره و ثبت نهایی در هسته</span>
                </button>
            </div>
            )}

            {settingsTab === 'entry' && (
                <EntrySettingsTab globalConfig={globalConfig} onConfigUpdate={onConfigUpdate} serverStatus={serverStatus} />
            )}

            {settingsTab === 'appearance' && (
            <div className="max-w-2xl mx-auto glass-panel p-8 rounded-[2.5rem] border border-white/10 shadow-2xl relative bg-[#0f172a]/90 overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 to-indigo-600"></div>
                {/* بخش ظاهر برنامه (انتخاب تم) */}
                <div className="mb-8 relative z-10 border-t border-white/5 pt-6">
                    <h3 className="text-lg font-bold text-white mb-1 flex items-center gap-2">
                        <i data-lucide="palette" className="w-5 h-5 text-blue-400"></i>
                        ظاهر برنامه (تم)
                    </h3>
                    <p className="text-xs text-gray-400 mb-4">انتخاب تم فقط روی همین رایانه ذخیره می‌شود و به حساب کاربری وابسته نیست؛ تم پیش‌فرض عین ظاهر فعلی برنامه است.</p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3" id="theme-list">
                        {themeList.map(t => (
                            <button
                                type="button"
                                key={t.id}
                                onClick={() => applyTheme(t.id)}
                                aria-pressed={theme === t.id}
                                className={`theme-option rounded-xl border px-3 py-3 text-right transition-all ${theme === t.id ? 'border-blue-500/50 bg-blue-500/10' : 'border-white/10 bg-white/5 hover:border-white/20'}`}
                            >
                                <div className="flex items-center gap-2 justify-between">
                                    <span className="text-sm font-bold text-white">{t.name}</span>
                                    {theme === t.id && <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="w-4 h-4 text-blue-400 shrink-0" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
                                </div>
                                <div className="flex gap-1.5 mt-2" dir="ltr">
                                    {t.swatches.map((c, i) => (
                                        <span key={i} className="w-4 h-4 rounded-full border border-white/10" style={{ background: c }}></span>
                                    ))}
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* مقیاس نمایش و ابعاد (ذخیره محلی در مرورگر/سیستم فعلی) */}
                <div className="mt-6 pt-5 border-t border-white/10 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <h4 className="text-sm font-bold text-white">مقیاس نمایش و ابعاد</h4>
                            <p className="text-[11px] text-gray-400">اگر ابعاد برنامه روی این مانیتور کوچک یا بزرگ است، مقیاس نمایش را تنظیم کنید (فقط روی همین سیستم ذخیره می‌شود).</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-mono font-bold text-cyan-300 bg-cyan-500/10 border border-cyan-500/30 rounded-lg px-2.5 py-1" dir="ltr">{displayScale}%</span>
                            <button type="button" onClick={() => applyDisplayScale(100)} className="text-[11px] px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10 transition">بازنشانی</button>
                        </div>
                    </div>
                    <input
                        id="display-scale-range"
                        type="range"
                        min="70"
                        max="140"
                        step="5"
                        value={displayScale}
                        onChange={(e) => applyDisplayScale(e.target.value)}
                        className="w-full accent-blue-500 cursor-pointer"
                        dir="ltr"
                    />
                    <div className="flex flex-wrap gap-2" dir="ltr">
                        {[80, 90, 100, 110, 125].map(pct => (
                            <button
                                key={pct}
                                type="button"
                                onClick={() => applyDisplayScale(pct)}
                                className={`px-3 py-1 rounded-lg text-xs font-mono font-bold border transition ${displayScale === pct ? 'border-blue-500/50 bg-blue-500/20 text-blue-300' : 'border-white/10 bg-white/5 text-gray-400 hover:bg-white/10'}`}
                            >
                                {pct}%
                            </button>
                        ))}
                    </div>
                </div>
            </div>
            )}

            {/* لوگوی تزئینی پایین صفحه */}
            <div className="flex justify-center mt-12 opacity-10 grayscale invert pointer-events-none">
                <img src="/static/logo.png" alt="" className="h-12 w-auto" />
            </div>
        </div>
    );
};

// ----------------------------------------------------------------------------------------------------
// [تگ: اتصال به فضای جهانی]
// اتصال کامپوننت به شیء window جهت دسترسی در سایر فایل‌ها بدون نیاز به ایمپورت ماژولار.
// ----------------------------------------------------------------------------------------------------
window.ServerSettingsPage = ServerSettingsPage;