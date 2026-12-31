// ====================================================================================================
// نسخه: 0.204
// فایل: code-editor.js
// تهیه‌کننده: ------
// توضیحات کلی فایل:
// کادر ویرایش کد قطعه در فرم ورود/ویرایش: سه حرف اول (مال دستهٔ قطعه) قفل و فقط‌خواندنی است و
// نه رقم بعدی را خود کاربر تایپ می‌کند. خالی گذاشتن رقم‌ها همان رفتار قبلی است: برنامه خودش کد
// بعدی همان دسته را می‌سازد. یکتا بودن کد را سرور چک می‌کند و پیام فارسی برمی‌گرداند.
// تصمیم صاحب پروژه (۰.۲۰۱): «اعداد کدش قابل اصلاح باشه ولی نمی‌تونه تکراری باشه»
// و «نمی‌تونه سه حرف اول رو دستی تغییر بده چون اون مربوط به دسته‌ست».
// ====================================================================================================

const PART_CODE_DIGITS = 9;

// جدا کردن سه حرف و نه رقم از هر شکلی که در فرم نشسته باشد (کد کامل ذخیره‌شده، فقط رقم‌ها، یا خالی)
// [۰.۲۰۱] حین تایپ، رقم‌ها کم و زیاد می‌شوند؛ پس هر چیزی که «سه حرف + صفر تا نه رقم» باشد
// ویرایش‌پذیر است (وگرنه با پاک کردن یک رقم، کادر قفل می‌شد). فقط کدهای نامتعارف
// (حرف/علامت اضافه، مثل کدهای دستی قدیمی) خواندنی می‌مانند تا با یک ویرایش بی‌ربط عوض نشوند.
const splitPartCode = (value) => {
    const raw = String(value === null || value === undefined ? '' : value).replace(/[\s\-_.]/g, '').toUpperCase();
    if (!raw) return { letters: '', digits: '', standard: true };
    if (/^[0-9]{1,9}$/.test(raw)) return { letters: '', digits: raw, standard: true };
    const matched = /^([A-Z]{3})([0-9]{0,9})$/.exec(raw);
    if (matched) return { letters: matched[1], digits: matched[2], standard: true };
    return { letters: '', digits: '', standard: false };
};

// پیش‌نمایش کد کامل (فرم و خلاصهٔ ثبت): ۹ رقم دست کاربر + سه حرف دستهٔ قطعه.
const partCodePreview = (p, globalConfig) => {
    const raw = (p && p.part_code ? String(p.part_code).trim().toUpperCase().replace(/[\s\-_.]/g, '') : '');
    const config = (p && p.type && globalConfig) ? globalConfig[p.type] : null;
    const prefix = (config && config.prefix) || 'PRT';
    const digits = /^([A-Z]{3})?([0-9]{9})$/.exec(raw);
    // قطعهٔ ذخیره‌شده کد خودش را نگه می‌دارد؛ قطعهٔ تازه پیشوندش را از دسته می‌گیرد.
    if (digits) return (p && p.id && raw.length === 12) ? raw : `${prefix}${digits[2]}`;
    if (raw) return raw;
    if (!p || !p.id) return 'کد پس از ذخیره ساخته می‌شود';
    return `${prefix}${String(p.id).padStart(9, '0')}`;
};

// اعتبارسنجی سمت کاربر پیش از ارسال: خالی مجاز است (ساخت خودکار)، وگرنه فقط ۹ رقم.
const isPartCodeValid = (value) => {
    const raw = String(value === null || value === undefined ? '' : value).replace(/[\s\-_.]/g, '').toUpperCase();
    return !raw || /^([A-Z]{3})?[0-9]{9}$/.test(raw);
};

const PART_CODE_ERROR = 'کد قطعه باید دقیقاً نه رقم باشد؛ سه حرف اول را برنامه از دستهٔ قطعه می‌گذارد.';

const PartCodeEditor = ({ prefix, value, onChange, disabled, error }) => {
    const parts = splitPartCode(value);
    const lockedPrefix = String(prefix || 'PRT').toUpperCase().slice(0, 3);

    // کد قدیمی که قالب سه‌حرف‌و‌نه‌رقم ندارد دست نمی‌خورد؛ فقط نشان داده می‌شود.
    if (!parts.standard) {
        return (
            <span dir="ltr" data-testid="part-code-legacy" title="کد قدیمی خارج از قالب ۳ حرف + ۹ رقم است و از این کادر تغییر نمی‌کند"
                className="text-xs font-bold text-white font-mono">
                {String(value)}
            </span>
        );
    }

    const handleChange = (event) => {
        const digits = String(event.target.value || '').replace(/[^0-9]/g, '').slice(0, PART_CODE_DIGITS);
        onChange(digits ? `${lockedPrefix}${digits}` : '');
    };

    return (
        <div className="flex items-center gap-1.5" dir="ltr" data-testid="part-code-editor">
            <span data-testid="part-code-prefix" title="سه حرف اول از دستهٔ قطعه می‌آید؛ جای تغییرش صفحهٔ مدیریت است"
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
                title="۹ رقم کد را خودتان وارد کنید؛ خالی بگذارید تا برنامه خودکار بسازد"
                placeholder="۹ رقم"
                value={parts.digits}
                onChange={handleChange}
                disabled={disabled}
                className={`nexus-input w-28 px-2 py-0.5 text-xs font-mono text-center tracking-wider placeholder-gray-600 placeholder:font-sans ${error ? '!border-red-500 !bg-red-500/10' : ''} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            />
        </div>
    );
};

window.PartCodeEditor = PartCodeEditor;
window.splitPartCode = splitPartCode;
window.partCodePreview = partCodePreview;
window.isPartCodeValid = isPartCodeValid;
window.PART_CODE_ERROR = PART_CODE_ERROR;
