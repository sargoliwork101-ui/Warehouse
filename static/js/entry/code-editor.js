// ====================================================================================================
// نسخه: 0.2.19
// فایل: code-editor.js
// تهیه‌کننده: ------
// توضیحات کلی فایل:
// کادر ویرایش کد قطعه در فرم ورود/ویرایش: سه حرف اول (مال دستهٔ قطعه) قفل و فقط‌خواندنی است و
// نه رقم بعدی را خود کاربر تایپ می‌کند. خالی گذاشتن رقم‌ها همان رفتار قبلی است: برنامه خودش کد
// بعدی همان دسته را می‌سازد. یکتا بودن کد را سرور چک می‌کند و پیام فارسی برمی‌گرداند.
// تصمیم صاحب پروژه (۰.۲۰۱): «اعداد کدش قابل اصلاح باشه ولی نمی‌تونه تکراری باشه»
// و «نمی‌تونه سه حرف اول رو دستی تغییر بده چون اون مربوط به دسته‌ست».
//
// [۰.۲۰۵] بررسی زنده حین تایپ (درخواست صاحب پروژه):
//   «کد هر قطعه باید در حال تایپ بررسی بشه؛ اگر تعداد اعداد یا تکراری بودن ایراد داشت
//    قرمز بشه و زیرش متن توضیح کوچک نوشته بشه، اگر اوکی بود سبز بشه.»
//   • کمتر از ۹ رقم → همان‌جا قرمز، بدون رفتن به سرور («۹ رقم لازم است؛ الان ۷ رقم»).
//   • ۹ رقم → بعد از ۳۵۰ میلی‌ثانیه توقف تایپ، `/api/parts/code-check` یکتایی را می‌گوید.
//   • کد آزاد → کادر سبز و پیام کوتاه؛ تکراری → قرمز با نام صاحب کد.
//   • خالی → خاکستری (خودکار ساخته می‌شود)؛ این حالت خطا نیست.
// ====================================================================================================

const PART_CODE_DIGITS = 9;
const PART_CODE_CHECK_DELAY = 350;

// [۰.۲.۱۹] جداکننده‌هایی که هنگام خواندن کد نادیده گرفته می‌شوند. «_» عمداً این‌جا نیست:
// خودش می‌تواند بخشی از پیشوند دسته باشد (`_12`) و حذفش کد را به هم می‌ریخت.
const PART_CODE_SEPARATORS = /[\s\-.]+/g;
// پیشوند دسته هر سه کاراکتری می‌تواند باشد (#، _، رقم، حرف)؛ پس الگو روی «هر کاراکتر» است،
// نه فقط حروف انگلیسی. آخرین نه رقم هم همان رقم‌های دست کاربر است.
const CODE_PARTS = /^([\s\S]{3})([0-9]{0,9})$/;
const FULL_CODE = /^([\s\S]{3})?([0-9]{9})$/;

// جدا کردن سه حرف و نه رقم از هر شکلی که در فرم نشسته باشد (کد کامل ذخیره‌شده، فقط رقم‌ها، یا خالی)
// [۰.۲۰۱] حین تایپ، رقم‌ها کم و زیاد می‌شوند؛ پس هر چیزی که «سه حرف + صفر تا نه رقم» باشد
// ویرایش‌پذیر است (وگرنه با پاک کردن یک رقم، کادر قفل می‌شد). فقط کدهای نامتعارف
// (حرف/علامت اضافه، مثل کدهای دستی قدیمی) خواندنی می‌مانند تا با یک ویرایش بی‌ربط عوض نشوند.
const splitPartCode = (value) => {
    const raw = String(value === null || value === undefined ? '' : value)
        .replace(PART_CODE_SEPARATORS, '').toUpperCase();
    if (!raw) return { letters: '', digits: '', standard: true };
    if (/^[0-9]{1,9}$/.test(raw)) return { letters: '', digits: raw, standard: true };
    const matched = CODE_PARTS.exec(raw);
    if (matched) return { letters: matched[1], digits: matched[2], standard: true };
    return { letters: '', digits: '', standard: false };
};

// پیش‌نمایش کد کامل (فرم و خلاصهٔ ثبت): ۹ رقم دست کاربر + سه حرف دستهٔ قطعه.
const partCodePreview = (p, globalConfig) => {
    const raw = (p && p.part_code ? String(p.part_code).trim().toUpperCase().replace(PART_CODE_SEPARATORS, '') : '');
    const config = (p && p.type && globalConfig) ? globalConfig[p.type] : null;
    const prefix = (config && config.prefix) || 'PRT';
    const digits = FULL_CODE.exec(raw);
    // قطعهٔ ذخیره‌شده کد خودش را نگه می‌دارد؛ قطعهٔ تازه پیشوندش را از دسته می‌گیرد.
    if (digits) return (p && p.id && raw.length === 12) ? raw : `${prefix}${digits[2]}`;
    if (raw) return raw;
    if (!p || !p.id) return 'کد پس از ذخیره ساخته می‌شود';
    return `${prefix}${String(p.id).padStart(9, '0')}`;
};

// اعتبارسنجی سمت کاربر پیش از ارسال: خالی مجاز است (ساخت خودکار)، وگرنه فقط ۹ رقم.
const isPartCodeValid = (value) => {
    const raw = String(value === null || value === undefined ? '' : value)
        .replace(PART_CODE_SEPARATORS, '').toUpperCase();
    return !raw || FULL_CODE.test(raw);
};

const PART_CODE_ERROR = 'کد قطعه باید دقیقاً نه رقم باشد؛ سه کاراکتر اول (پیشوند دسته) را برنامه می‌گذارد.';

// حالت ظاهری و پیام کوتاه کادر کد بر اساس طول رقم‌ها و پاسخ سرور
const partCodeLiveState = (digits, server) => {
    const typed = String(digits || '').replace(/[^0-9]/g, '');
    if (!typed) return { tone: 'empty', message: 'خالی = برنامه خودش کد بعدی این دسته را می‌سازد.' };
    if (typed.length < PART_CODE_DIGITS) {
        const countFa = String(typed.length).replace(/[0-9]/g, d => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
        return { tone: 'invalid', message: `۹ رقم لازم است؛ الان ${countFa} رقم نوشته شده.` };
    }
    if (!server || server.status === 'checking') return { tone: 'checking', message: 'بررسی یکتایی کد…' };
    if (server.status === 'duplicate') return { tone: 'duplicate', message: server.message || 'این کد قبلاً ثبت شده است.' };
    if (server.status === 'ok') {
        return { tone: 'ok', message: server.code ? `کد ${server.code} آزاد است.` : 'کد آزاد است.' };
    }
    if (server.status === 'invalid') return { tone: 'invalid', message: server.message || PART_CODE_ERROR };
    if (server.status === 'empty') return { tone: 'empty', message: server.message || 'خالی = خودکار' };
    return { tone: 'invalid', message: PART_CODE_ERROR };
};

const PART_CODE_TONES = {
    ok: { input: '!border-emerald-500 !bg-emerald-500/10', text: 'text-emerald-300' },
    duplicate: { input: '!border-red-500 !bg-red-500/10', text: 'text-rose-300' },
    invalid: { input: '!border-red-500 !bg-red-500/10', text: 'text-rose-300' },
    checking: { input: '!border-amber-500/60 !bg-amber-500/10', text: 'text-amber-300' },
    empty: { input: '', text: 'text-gray-400' },
};

const PartCodeEditor = ({ prefix, value, onChange, disabled, error, partId, partType }) => {
    const parts = splitPartCode(value);
    const lockedPrefix = String(prefix || 'PRT').toUpperCase().slice(0, 3);
    // [۰.۲۰۵] پاسخ سرور برای یکتایی: {status, message, code} — با دیبانس تا هر رقم یک درخواست نفرستد
    const [serverCheck, setServerCheck] = window.React.useState({ status: 'checking' });
    const requestSeq = window.React.useRef(0);

    window.React.useEffect(() => {
        if (!parts.standard) return undefined;
        const digits = parts.digits || '';
        if (digits.length !== PART_CODE_DIGITS || disabled) {
            setServerCheck({ status: 'checking' });
            return undefined;
        }
        const seq = ++requestSeq.current;
        let cancelled = false;
        const timer = setTimeout(async () => {
            try {
                const query = `/parts/code-check?code=${encodeURIComponent(lockedPrefix + digits)}`
                    + `&type=${encodeURIComponent(partType || '')}`
                    + `&part_id=${encodeURIComponent(partId || '')}`;
                const { ok, data } = await fetchAPI(query);
                if (cancelled || seq !== requestSeq.current) return;
                if (ok && data && data.status) setServerCheck(data);
                else setServerCheck({ status: 'invalid', message: (data && data.error) || 'بررسی کد انجام نشد؛ دوباره تلاش کنید.' });
            } catch (e) {
                if (!cancelled && seq === requestSeq.current) {
                    setServerCheck({ status: 'invalid', message: 'ارتباط با سرور برای بررسی کد برقرار نشد.' });
                }
            }
        }, PART_CODE_CHECK_DELAY);
        return () => { cancelled = true; clearTimeout(timer); };
    }, [parts.digits, parts.standard, lockedPrefix, partType, partId, disabled]);

    // کد قدیمی که قالب سه‌حرف‌و‌نه‌رقم ندارد دست نمی‌خورد؛ فقط نشان داده می‌شود.
    if (!parts.standard) {
        return (
            <span dir="ltr" data-testid="part-code-legacy" title="کد قدیمی خارج از قالب ۳ کاراکتر + ۹ رقم است و از این کادر تغییر نمی‌کند"
                className="text-xs font-bold text-white font-mono">
                {String(value)}
            </span>
        );
    }

    const handleChange = (event) => {
        const digits = String(event.target.value || '').replace(/[^0-9]/g, '').slice(0, PART_CODE_DIGITS);
        onChange(digits ? `${lockedPrefix}${digits}` : '');
    };

    const live = partCodeLiveState(parts.digits, serverCheck);
    const tone = PART_CODE_TONES[live.tone] || PART_CODE_TONES.empty;

    return (
        <div className="flex flex-col gap-0.5" dir="ltr" data-testid="part-code-editor" data-code-tone={live.tone}>
            <div className="flex items-center gap-1.5">
                <span data-testid="part-code-prefix" title="سه کاراکتر اول همان پیشوند دستهٔ قطعه است (هر چه در «لیست‌ها و انبارها» تعریف شده باشد)؛ جای تغییرش صفحهٔ مدیریت است"
                    className="text-xs font-bold text-nexus-accent bg-black/30 border border-nexus-accent/30 rounded px-1.5 py-0.5 font-mono select-none">
                    {lockedPrefix}
                </span>
                <input
                    type="text"
                    inputMode="numeric"
                    dir="ltr"
                    maxLength={PART_CODE_DIGITS}
                    data-testid="part-code-digits"
                    aria-label="نه رقم کد قطعه"
                    aria-invalid={live.tone === 'invalid' || live.tone === 'duplicate' ? 'true' : 'false'}
                    title="۹ رقم کد را خودتان وارد کنید؛ خالی بگذارید تا برنامه خودکار بسازد"
                    placeholder="۹ رقم"
                    value={parts.digits}
                    onChange={handleChange}
                    disabled={disabled}
                    className={`nexus-input w-28 px-2 py-0.5 text-xs font-mono text-center tracking-wider placeholder-gray-600 placeholder:font-sans ${error ? '!border-red-500 !bg-red-500/10' : tone.input} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                />
            </div>
            <p data-testid="part-code-hint" data-code-status={live.tone} dir="rtl"
               className={`text-[9px] leading-tight font-bold max-w-[15rem] text-right ${tone.text}`}>
                {live.message}
            </p>
        </div>
    );
};

window.PartCodeEditor = PartCodeEditor;
window.splitPartCode = splitPartCode;
window.partCodePreview = partCodePreview;
window.isPartCodeValid = isPartCodeValid;
window.partCodeLiveState = partCodeLiveState;
window.PART_CODE_ERROR = PART_CODE_ERROR;
