// ====================================================================================================
// نسخه: 0.2.24
// فایل: core/icon-catalog.js
//
// توضیحات کلی ماژول:
// فهرست آیکون‌های آفلاین برنامه برای دسته‌ها و «هر لیست داخل هر دسته».
//   • منبع آیکون‌ها همان کتابخانهٔ لوکال پروژه است (static/libs/lucide.min.js، نسخهٔ ۰.۵۶۲ با ۱۹۰۸ آیکون)؛
//     هیچ کتابخانه یا اینترنت تازه‌ای لازم نیست (قانون ۳).
//   • هر آیکون یک یا چند «کلیدواژهٔ فارسی» دارد تا کاربر با نوشتن «ولتاژ»، «وزن» یا «بسته» پیدایش کند؛
//     جستجو نام انگلیسی آیکون را هم می‌بیند.
//   • آیکون هر لیست: انتخاب کاربر، وگرنه از «نام فیلد» (توان/قطر/رزوه/پیچ…)، وگرنه LIST_DEFAULTS؛
//     انتخاب کاربر در config دسته ذخیره می‌شود
//     (fields[listName].icon) و بر پیش‌فرض اولویت دارد.
//   • این فهرست عمداً فقط الکترونیک نیست: انبار، مواد، آزمایشگاه، صنعت، اداری و نشانه‌ها هم پوشش دارند.
// ====================================================================================================

window.IconCatalog = (() => {
    // [تگ: نمادهای خطی] نام هر نماد از `core/icon-symbols.js` و واژه‌های فارسی‌اش از
    // `core/icon-keywords.js` می‌آید؛ پس افزودن نماد تازه فقط دو فایل داده را تغییر می‌دهد.
    const SYMBOL_WORDS = window.IconSymbolWords || {};
    // [۰.۲.۱۹] نمادهای مکانیکی از همان فایل `core/icon-symbols.js` می‌آیند، ولی در گروه جدا
    // نشان داده می‌شوند؛ خواستهٔ صاحب پروژه: «چند نماد مکانیکی هم اضافه کن، مثل پیچ، مته،
    // الماس برش، دستگاه تراش …» — پس در پنجرهٔ انتخاب زیر «مکانیک و ماشین‌کاری» پیدایشان می‌کنند.
    const MECHANICAL = ['symbol-screw', 'symbol-thread', 'symbol-nut', 'symbol-washer', 'symbol-thickness',
        'symbol-drill-bit', 'symbol-tap', 'symbol-cutting-diamond', 'symbol-lathe', 'symbol-gear',
        'symbol-bearing', 'symbol-spring', 'symbol-caliper'];
    const symbolWord = (name) => SYMBOL_WORDS[name] || 'نماد الکترونیک قطعه';
    const allSymbolNames = Object.keys(window.IconSymbols || {});
    const symbolItems = allSymbolNames
        .filter(name => MECHANICAL.indexOf(name) === -1)
        .map(name => [name, symbolWord(name)]);
    const mechanicalItems = allSymbolNames
        .filter(name => MECHANICAL.indexOf(name) !== -1)
        .map(name => [name, symbolWord(name)]);

    // [تگ: گروه‌بندی آیکون‌ها] هر آیتم: [نام آیکون لوکال، کلیدواژه‌های فارسی برای جستجو]
    const GROUPS = [
        // [۰.۲.۱۷] نمادهای خطی از `core/icon-symbols.js` خوانده می‌شوند؛ هر نمادی که آن‌جا
        // ساخته شود خودکار در پنجرهٔ انتخاب هم می‌آید (واژه‌های جستجو: `core/icon-keywords.js`).
        { title: 'نمادهای قطعات و مشخصات فنی', items: symbolItems },
        { title: 'مکانیک و ماشین‌کاری', items: mechanicalItems },
        { title: 'برق و الکترونیک', items: [
            ['zap', 'برق ولتاژ جریان جرقه آمپر ولت مقاومت'],
            ['zap-off', 'قطع برق بی‌برق'],
            ['activity', 'نوسان سلف فرکانس موج هرتز'],
            ['waves', 'موج سینوسی سیگنال فرکانس'],
            ['audio-waveform', 'فرم موج سیگنال آنالوگ'],
            ['battery', 'باتری سلول ظرفیت ولتاژ'],
            ['battery-charging', 'خازن شارژ باتری ظرفیت'],
            ['battery-full', 'باتری پر'],
            ['battery-low', 'باتری خالی'],
            ['plug', 'دوشاخه اتصال'],
            ['plug-zap', 'برق‌رسانی اتصال برق'],
            ['plug2', 'پریز'],
            ['power', 'کلید برق روشن'],
            ['power-off', 'خاموش'],
            ['cpu', 'آی‌سی پردازنده چیپ'],
            ['circuit-board', 'برد مدار'],
            ['microchip', 'میکروچیپ تراشه'],
            ['memory-stick', 'حافظه فلش'],
            ['hard-drive', 'هارد دیسک'],
            ['server', 'سرور'],
            ['database', 'دیتابیس'],
            ['cable', 'کابل سیم'],
            ['usb', 'یواس‌بی'],
            ['ethernet-port', 'پورت شبکه لن'],
            ['network', 'شبکه'],
            ['radio', 'رادیو موج‌گیر'],
            ['radio-tower', 'آنتن دکل'],
            ['antenna', 'آنتن'],
            ['satellite', 'ماهواره'],
            ['wifi', 'وای‌فای'],
            ['bluetooth', 'بلوتوث'],
            ['signal', 'سیگنال قدرت آنتن'],
            ['lightbulb', 'لامپ چراغ ایده'],
            ['flashlight', 'چراغ‌قوه'],
            ['lamp', 'چراغ'],
            ['circle-arrow-right', 'دیود جهت جریان یکسوساز'],
            ['circle-dot', 'نقطه پایه ترانزیستور'],
            ['arrow-left-right', 'دوطرفه پل دیود'],
            ['git-branch', 'شاخه ترانزیستور انشعاب'],
            ['git-merge', 'ادغام'],
            ['toggle-left', 'سوئیچ کلید'],
            ['toggle-right', 'سوئیچ روشن'],
            ['unplug', 'قطع اتصال'],
            ['thermometer', 'دما حرارت سنج'],
            ['thermometer-sun', 'دمای بالا گرم'],
            ['thermometer-snowflake', 'دمای پایین سرد'],
            ['flame', 'شعله حرارت'],
            ['snowflake', 'سرما انجماد'],
            ['fan', 'فن خنک‌کن'],
            ['air-vent', 'دریچه هوا'],
        ] },
        { title: 'ابزار و اندازه‌گیری', items: [
            ['ruler', 'خط‌کش اندازه طول واحد میلی‌متر سایز'],
            ['ruler-dimension-line', 'ابعاد طول عرض ارتفاع اندازه‌گیری'],
            ['gauge', 'گیج فشار سنج ولتاژ جریان اندازه'],
            ['scale', 'ترازو وزن گرم کیلوگرم'],
            ['weight', 'وزن گرم کیلوگرم سنگینی'],
            ['scissors', 'قیچی برش'],
            ['wrench', 'آچار'],
            ['hammer', 'چکش'],
            ['tool-case', 'جعبه‌ابزار پیچ‌گوشتی'],
            ['drill', 'دریل سوراخ'],
            ['hard-hat', 'کلاه ایمنی'],
            ['toolbox', 'جعبه‌ابزار'],
            ['pencil-ruler', 'نقشه‌کشی اندازه'],
            ['crosshair', 'هدف نشانه'],
            ['target', 'هدف'],
            ['focus', 'فوکوس تمرکز'],
            ['scan', 'اسکن'],
            ['qr-code', 'کیوآر کد'],
            ['barcode', 'بارکد'],
            ['search', 'جستجو ذره‌بین'],
            ['eye', 'چشم مشاهده'],
            ['sliders', 'تنظیم لغزنده پارامتر مقدار'],
            ['sliders-horizontal', 'تنظیمات افقی'],
            ['settings', 'تنظیمات چرخ‌دنده'],
            ['settings2', 'تنظیمات دوم'],
            ['cog', 'چرخ‌دنده'],
            ['percent', 'درصد تولرانس تلورانس'],
            ['diameter', 'قطر دهانه سایز اندازه'],
            ['palette', 'رنگ پالت'],
            ['sigma', 'سیگما جمع'],
            ['calculator', 'ماشین‌حساب محاسبه'],
            ['sigma-square', 'فرمول'],
        ] },
        { title: 'انبار و بسته‌بندی', items: [
            ['package', 'بسته بسته‌بندی کارتن پکیج'],
            ['package-open', 'بسته باز'],
            ['package-check', 'بسته تأییدشده'],
            ['package-plus', 'افزودن بسته'],
            ['package-minus', 'کاهش بسته'],
            ['package-x', 'بسته حذف'],
            ['package-search', 'جستجوی بسته'],
            ['package2', 'بسته دوم'],
            ['boxes', 'جعبه‌ها کارتن بسته‌بندی'],
            ['box', 'جعبه'],
            ['archive', 'بایگانی انبار'],
            ['container', 'کانتینر محفظه'],
            ['warehouse', 'انبار'],
            ['store', 'فروشگاه'],
            ['shopping-cart', 'سبد خرید'],
            ['shopping-basket', 'سبد'],
            ['shopping-bag', 'کیف خرید'],
            ['truck', 'کامیون حمل'],
            ['forklift', 'لیفتراک'],
            ['scale3-d', 'ابعاد سه‌بعدی حجم'],
            ['route', 'مسیر'],
            ['map-pin', 'آدرس محل'],
            ['map-pinned', 'محل ثابت'],
            ['map', 'نقشه'],
            ['navigation', 'مسیریابی'],
            ['clipboard-list', 'فهرست کار'],
            ['clipboard-check', 'چک‌لیست'],
            ['clipboard', 'تخته یادداشت'],
            ['list', 'لیست فهرست'],
            ['list-checks', 'فهرست تیک فیلد چک‌لیست'],
            ['list-ordered', 'فهرست شماره‌دار'],
            ['layout-grid', 'شبکه چیدمان'],
            ['table', 'جدول'],
            ['grid', 'شبکه'],
            ['layers', 'لایه فیلد گروه'],
            ['layers2', 'لایه دوم'],
            ['layers3', 'لایه سوم'],
            ['tag', 'برچسب فیلد ویژگی'],
            ['tags', 'برچسب‌ها'],
            ['ticket', 'تیکت'],
            ['receipt', 'رسید فاکتور'],
            ['scan-barcode', 'اسکن بارکد'],
        ] },
        { title: 'مواد و متریال', items: [
            ['brick-wall', 'آجر دیوار مصالح'],
            ['construction', 'ساخت‌وساز'],
            ['blocks', 'بلوک‌ها'],
            ['component', 'کامپوننت قطعه'],
            ['puzzle', 'پازل'],
            ['shapes', 'شکل‌ها نوع فرم'],
            ['droplet', 'قطره مایع روغن آب'],
            ['droplets', 'قطره‌ها'],
            ['leaf', 'برگ گیاه'],
            ['sprout', 'جوانه'],
            ['trees', 'درخت چوب'],
            ['tree-pine', 'کاج'],
            ['flower', 'گل'],
            ['wheat', 'گندم'],
            ['gem', 'سنگ قیمتی'],
            ['diamond', 'الماس'],
            ['magnet', 'آهنربا'],
            ['anchor', 'لنگر'],
            ['wind', 'باد'],
            ['cloud', 'ابر'],
            ['sun', 'خورشید'],
            ['moon', 'ماه'],
            ['star', 'ستاره'],
            ['sparkles', 'درخشش'],
            ['recycle', 'بازیافت'],
            ['factory', 'کارخانه تولید'],
            ['building', 'ساختمان'],
            ['building2', 'ساختمان اداری'],
            ['landmark', 'ساختمان مهم'],
        ] },
        { title: 'شیمی و آزمایشگاه', items: [
            ['flask-conical', 'ارلن آزمایشگاه شیمی'],
            ['flask-round', 'بالن'],
            ['test-tube', 'لوله آزمایش'],
            ['test-tubes', 'لوله‌های آزمایش'],
            ['beaker', 'بشر'],
            ['microscope', 'میکروسکوپ'],
            ['atom', 'اتم مولکول تکنولوژی فناوری'],
            ['orbit', 'مدار الکترون'],
            ['dna', 'دی‌ان‌ای'],
            ['pipette', 'پیپت'],
            ['syringe', 'سرنگ'],
            ['pill', 'قرص'],
            ['stethoscope', 'گوشی پزشکی'],
            ['heart-pulse', 'ضربان'],
            ['shield-check', 'ایمنی تأیید'],
            ['shield', 'سپر محافظ'],
            ['fire-extinguisher', 'کپسول آتش‌نشانی'],
            ['alarm-smoke', 'دودگیر'],
            ['siren', 'آژیر هشدار'],
        ] },
        { title: 'صنعت و تولید', items: [
            ['tractor', 'تراکتور'],
            ['ship', 'کشتی'],
            ['plane', 'هواپیما'],
            ['train-front', 'قطار'],
            ['car', 'خودرو'],
            ['bike', 'دوچرخه'],
            ['fuel', 'سوخت'],
            ['timer', 'زمان‌سنج'],
            ['hourglass', 'ساعت شنی'],
            ['clock', 'ساعت'],
            ['calendar', 'تقویم'],
            ['calendar-days', 'تقویم روزها'],
            ['calendar-check', 'تاریخ تأیید'],
            ['history', 'تاریخچه'],
            ['refresh-cw', 'بازآوری'],
            ['repeat', 'تکرار'],
            ['shuffle', 'جابه‌جایی'],
            ['workflow', 'گردش کار'],
            ['bell', 'زنگ اعلان'],
            ['bell-ring', 'اعلان'],
        ] },
        { title: 'عمومی و اداری', items: [
            ['user', 'کاربر شخص'],
            ['users', 'کاربران'],
            ['user-check', 'کاربر تأیید'],
            ['contact', 'مخاطب'],
            ['briefcase', 'کیف اداری'],
            ['handshake', 'توافق'],
            ['mail', 'ایمیل'],
            ['phone', 'تلفن'],
            ['message-circle', 'پیام'],
            ['inbox', 'صندوق ورودی'],
            ['send', 'ارسال'],
            ['file', 'فایل سند'],
            ['file-text', 'متن سند'],
            ['files', 'فایل‌ها'],
            ['folder', 'پوشه'],
            ['folder-open', 'پوشه باز'],
            ['book', 'کتاب'],
            ['book-open', 'کتاب باز'],
            ['notebook', 'دفتر'],
            ['pencil', 'مداد ویرایش'],
            ['edit', 'ویرایش'],
            ['stamp', 'مهر'],
            ['badge-check', 'نشان تأیید فیلد ویژگی'],
            ['award', 'جایزه'],
            ['trophy', 'جام'],
            ['medal', 'مدال'],
            ['flag', 'پرچم'],
            ['bookmark', 'نشانک فیلد'],
            ['lock', 'قفل'],
            ['key', 'کلید'],
            ['fingerprint', 'اثر انگشت'],
            ['image', 'تصویر'],
            ['camera', 'دوربین'],
            ['printer', 'چاپگر'],
            ['monitor', 'نمایشگر'],
            ['laptop', 'لپ‌تاپ'],
            ['smartphone', 'گوشی'],
            ['watch', 'ساعت مچی'],
            ['glasses', 'عینک'],
            ['baby', 'کودک'],
            ['cat', 'گربه'],
            ['dog', 'سگ'],
            ['bird', 'پرنده'],
            ['fish', 'ماهی'],
            ['carrot', 'هویج'],
            ['apple', 'سیب'],
            ['coffee', 'قهوه'],
            ['utensils', 'غذا'],
            ['bone', 'استخوان'],
            ['paw-print', 'رد پا'],
            ['heart', 'قلب'],
            ['smile', 'لبخند'],
        ] },
        { title: 'نشانه‌ها و اعداد', items: [
            ['hash', 'هش شماره عدد کد'],
            ['asterisk', 'ستاره نشان'],
            ['plus', 'به‌علاوه اضافه'],
            ['minus', 'منفی کم'],
            ['divide', 'تقسیم'],
            ['equal', 'مساوی'],
            ['x', 'ضرب'],
            ['circle', 'دایره'],
            ['square', 'مربع'],
            ['triangle', 'مثلث'],
            ['hexagon', 'شش‌ضلعی'],
            ['octagon', 'هشت‌ضلعی'],
            ['circle-check', 'تیک تأیید'],
            ['circle-x', 'رد'],
            ['circle-alert', 'هشدار'],
            ['circle-help', 'سؤال'],
            ['info', 'اطلاعات'],
            ['triangle-alert', 'اخطار'],
            ['loader', 'در حال بارگذاری'],
            ['check', 'تیک'],
            ['arrow-up', 'بالا'],
            ['arrow-down', 'پایین'],
            ['arrow-right', 'راست'],
            ['arrow-left', 'چپ'],
            ['chevron-right', 'فلش'],
        ] },
    ];

    // [تگ: آیکون پیش‌فرض هر لیست] برای هر کلید لیست یک آیکون متفاوت، تا هیچ دو لیستی هم‌شکل نباشد.
    const LIST_DEFAULTS = {
        units: 'ruler',
        paramOptions: 'sliders',
        tolerances: 'percent',
        packages: 'package',
        techs: 'atom',
        list5: 'tag',
        list6: 'hash',
        list7: 'layers',
        list8: 'bookmark',
        list9: 'badge-check',
        list10: 'list-checks',
        locations: 'map-pin',
    };

    const LIST_LABELS = {
        units: 'واحدها',
        paramOptions: 'مقادیر پارامتر',
        tolerances: 'تولرانس / ویژگی فنی',
        packages: 'پکیج‌ها',
        techs: 'تکنولوژی‌ها',
        list5: 'فیلد ۵',
        list6: 'فیلد ۶',
        list7: 'فیلد ۷',
        list8: 'فیلد ۸',
        list9: 'فیلد ۹',
        list10: 'فیلد ۱۰',
        locations: 'آدرس‌های انبار',
    };

    // [تگ: نماد هر دسته] جدول «برچسب دسته → نماد» در `core/icon-keywords.js` است
    // (window.IconCategoryMap) تا این فایل زیر سقف ۵۰۰ خط بماند و افزودن نماد ساده باشد.
    const CATEGORY_SYMBOLS = window.IconCategoryMap || [];

    // آیکون‌های عمومی که در نسخه‌های پیشین پیش‌فرض بودند و شکل قطعه را نمی‌رساندند
    // (مثلاً خازن با آیکون باتری، دیود با فلش). اگر کاربر خودش عوض نکرده باشد، به نماد درست می‌رود.
    const LEGACY_GENERIC = ['zap', 'battery', 'battery-charging', 'battery-full', 'battery-low',
        'battery-medium', 'activity', 'arrow-right-circle', 'circle-arrow-right', 'cpu',
        'box-select', 'link-2', 'box', 'list', 'tag', 'component', 'microchip'];

    const symbolFor = (nameOrLabel, key) => {
        const hay = normalize(key + ' ' + nameOrLabel);
        const found = CATEGORY_SYMBOLS.find(([words]) => words.some(word => hay.includes(normalize(word))));
        return found ? found[1] : '';
    };

    // [تگ: جستجو] نرمال‌سازی فارسی/عربی و لاتین تا «ي/ك» و حروف بزرگ/کوچک نتیجه را عوض نکند
    const normalize = (value) => String(value || '')
        .replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/\u200c/g, ' ')
        .toLowerCase().trim();

    // فهرست تخت برای جستجو؛ هر آیتم یک رشتهٔ قابل‌جستجو دارد (نام + کلیدواژه‌ها)
    const FLAT = GROUPS.flatMap(group => group.items.map(([name, keywords]) => ({
        name,
        keywords,
        group: group.title,
        haystack: normalize(name + ' ' + keywords + ' ' + group.title),
    })));

    const search = (query) => {
        const term = normalize(query);
        if (!term) return FLAT;
        const words = term.split(/\s+/).filter(Boolean);
        return FLAT.filter(item => words.every(word => item.haystack.includes(word)));
    };

    const exists = (name) => FLAT.some(item => item.name === normalize(name))
        || !!(window.CustomIcons && window.CustomIcons.exists(normalize(name)));

    // [تگ: آیکون از نام فیلد] جدول «نام فیلد → آیکون» در `core/icon-keywords.js` است.
    //   خواستهٔ صاحب پروژه (۰.۲.۱۷): «آیکون برای مواردی مثل توان، نوع، ضخامت، قطر، نوع رزوه پیچ،
    //   پیچ…»؛ پس اگر کاربر فیلد ۵ را «قطر» یا پارامتر را «توان» بنامد، آیکون همان معنا می‌آید.
    const FIELD_ICONS = window.IconFieldMap || [];
    const fieldIcon = (label) => {
        const hay = normalize(label);
        if (!hay) return '';
        const found = FIELD_ICONS.find(([words]) => words.some(word => hay.includes(normalize(word))));
        return found ? found[1] : '';
    };

    // آیکون یک لیست: انتخاب کاربر → آیکون از نام فیلد → پیش‌فرض همان لیست → آیکون عمومی
    const listIcon = (categoryConfig, listName) => {
        const fields = (categoryConfig && categoryConfig.fields) || {};
        const field = fields[listName] || {};
        if (field.icon) return field.icon;
        const paramLabel = listName === 'paramOptions' && categoryConfig ? categoryConfig.paramLabel : '';
        return fieldIcon(field.label || paramLabel) || LIST_DEFAULTS[listName] || 'list';
    };

    // آیکون یک دسته: با کلید دسته یا با برچسب فارسی آن (جدول‌های آماری با برچسب می‌آیند)
    //  ۱) اگر کاربر آیکون خودش را انتخاب کرده، همان می‌ماند.
    //  ۲) اگر آیکون ذخیره‌شده یکی از آیکون‌های عمومی قدیمی باشد (مثل باتری برای خازن)،
    //     نماد خطی درستِ همان دسته جایگزین می‌شود.
    //  ۳) اگر هیچ آیکونی ذخیره نشده باشد، از روی برچسب/کلید دسته نماد انتخاب می‌شود.
    const categoryIcon = (config, nameOrLabel) => {
        const entries = Object.entries(config || {});
        const hit = entries.find(([key]) => key === nameOrLabel)
            || entries.find(([, value]) => value && (
                value.label === nameOrLabel || String(value.label || '').startsWith(String(nameOrLabel || '\u0000'))
            ));
        const key = hit ? hit[0] : '';
        const stored = hit && hit[1] ? hit[1].icon : '';
        const label = hit && hit[1] ? (hit[1].label || '') : '';
        const symbol = symbolFor(nameOrLabel + ' ' + label, key);
        if (stored && LEGACY_GENERIC.indexOf(stored) === -1) return stored;
        return symbol || stored || 'box';
    };

    // [چاپ] همان آیکون به شکل رشتهٔ SVG برای گزارش‌های HTML (بدون React و بدون شبکه)
    const svgMarkup = (name, size = 14) => {
        const customName = String(name || '').toLowerCase();
        if (customName.indexOf('custom:') === 0) {
            return window.CustomIcons ? window.CustomIcons.svgMarkup(customName, size) : '';
        }
        const symbols = window.IconSymbols || null;
        const shapesOf = (node) => node.map(([tag, attrs]) => '<' + tag + ' ' + Object.entries(attrs)
            .map(([attr, value]) => attr + '="' + value + '"').join(' ') + ' />').join('');
        const wrap = (shapes) => '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size
            + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" '
            + 'stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px">' + shapes + '</svg>';
        if (symbols && name && symbols[name]) return wrap(shapesOf(symbols[name]));
        const library = (window.lucide && window.lucide.icons) || null;
        if (!library) return '';
        const keys = Object.keys(library);
        const kebabOf = (key) => key
            .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
            .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
            .toLowerCase();
        const target = String(name || '').toLowerCase();
        const key = keys.find(item => kebabOf(item) === target) || keys.find(item => item.toLowerCase() === target);
        const node = key ? library[key] : null;
        if (!node) return '';
        return wrap(shapesOf(node));
    };

    return {
        GROUPS, LIST_DEFAULTS, LIST_LABELS, FLAT,
        normalize, search, exists, listIcon, categoryIcon, svgMarkup, symbolFor, LEGACY_GENERIC,
        fieldIcon, FIELD_ICONS, CATEGORY_SYMBOLS,
        labelOf: (name) => {
            const custom = window.CustomIcons && window.CustomIcons.get(normalize(name));
            if (custom) return custom.label;
            return (FLAT.find(item => item.name === normalize(name)) || {}).keywords || name;
        },
        total: FLAT.length,
    };
})();

