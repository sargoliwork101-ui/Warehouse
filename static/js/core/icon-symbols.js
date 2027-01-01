// ====================================================================================================
// نسخه: 0.2.31
// فایل: core/icon-symbols.js
//
// توضیحات کلی ماژول:
// «نمادهای خطی الکترونیک» — ۶۸ آیکون اختصاصی همین برنامه برای قطعاتی که نماد جهانی دارند
// (مقاومت، خازن، سلف، دیود، LED، ترانزیستور، تریستور، تریاک، آی‌سی، کریستال، کانکتور، …).
//   • خواستهٔ صاحب پروژه: آیکون خازن باید شکل خازن باشد، نه باتری؛ دیود باید نماد دیود باشد، نه فلش.
//     کتابخانهٔ لوکال (lucide) این نمادها را ندارد، پس خودشان با «خط» رسم شده‌اند (قانون ۳:
//     هیچ کتابخانه یا اینترنت تازه‌ای اضافه نمی‌شود).
//   • قالب داده دقیقاً همان قالب لوکال است: آرایه‌ای از [تگ، ویژگی‌ها]، تا `<window.IconSvg>`
//     و `svgMarkup` (چاپ) بدون کد جداگانه‌ای آن را رسم کنند.
//   • همه در کادر ۲۴×۲۴ و فقط با خط (stroke) کشیده شده‌اند؛ پس در تم روشن/تیره و در چاپ
//     با `currentColor` رنگ می‌گیرند.
// ====================================================================================================

window.IconSymbols = {
    // ── قطعات پایه ────────────────────────────────────────────────────────────────────────────
    'symbol-resistor': [
        ['path', { d: 'M2 12h4l1.5-5 3 10 3-10 3 10 1.5-5h4' }],
    ],
    'symbol-potentiometer': [
        ['path', { d: 'M2 14h4l1.5-4 3 8 3-8 3 8 1.5-4h4' }],
        ['path', { d: 'M12 4v4' }],
        ['path', { d: 'M9.5 6.5 12 9l2.5-2.5' }],
    ],
    'symbol-capacitor': [
        ['path', { d: 'M2 12h8' }],
        ['path', { d: 'M14 12h8' }],
        ['path', { d: 'M10 5v14' }],
        ['path', { d: 'M14 5v14' }],
    ],
    'symbol-capacitor-polarized': [
        ['path', { d: 'M2 12h8' }],
        ['path', { d: 'M15 12h7' }],
        ['path', { d: 'M10 5v14' }],
        ['path', { d: 'M15 5c2.2 3.6 2.2 10.4 0 14' }],
        ['path', { d: 'M18.5 5.5h4' }],
        ['path', { d: 'M20.5 3.5v4' }],
    ],
    'symbol-inductor': [
        ['path', { d: 'M2 12h2' }],
        ['path', { d: 'M20 12h2' }],
        ['path', { d: 'M4 12a2.7 2.7 0 0 1 5.4 0' }],
        ['path', { d: 'M9.4 12a2.7 2.7 0 0 1 5.4 0' }],
        ['path', { d: 'M14.8 12a2.7 2.7 0 0 1 5.2 0' }],
    ],
    'symbol-transformer': [
        ['path', { d: 'M2 12h2' }],
        ['path', { d: 'M20 12h2' }],
        ['path', { d: 'M8 5v14' }],
        ['path', { d: 'M16 5v14' }],
        ['path', { d: 'M4 12a2 2 0 0 1 4 0 2 2 0 0 1-4 0' }],
        ['path', { d: 'M4 12a2 2 0 0 0 4 0' }],
        ['path', { d: 'M16 12a2 2 0 0 0 4 0 2 2 0 0 0-4 0' }],
        ['path', { d: 'M16 12a2 2 0 0 1 4 0' }],
    ],
    'symbol-diode': [
        ['path', { d: 'M2 12h6' }],
        ['path', { d: 'M8 6v12l8-6z' }],
        ['path', { d: 'M17 6v12' }],
        ['path', { d: 'M17 12h5' }],
    ],
    'symbol-led': [
        ['path', { d: 'M2 14h6' }],
        ['path', { d: 'M8 8v12l7-6z' }],
        ['path', { d: 'M16 8v12' }],
        ['path', { d: 'M16 14h6' }],
        ['path', { d: 'M15 6l4-4' }],
        ['path', { d: 'M19 2h-2.5' }],
        ['path', { d: 'M19 2v2.5' }],
    ],
    'symbol-thyristor': [
        ['path', { d: 'M2 12h7' }],
        ['path', { d: 'M9 6v12l8-6z' }],
        ['path', { d: 'M18 6v12' }],
        ['path', { d: 'M18 12h4' }],
        ['path', { d: 'M12 18.5 15 22' }],
    ],
    'symbol-triac': [
        ['path', { d: 'M2 12h4' }],
        ['path', { d: 'M18 12h4' }],
        ['path', { d: 'M6 6v12l7-6z' }],
        ['path', { d: 'M18 6v12l-7-6z' }],
        ['path', { d: 'M12 18.5 15 22' }],
    ],
    'symbol-transistor': [
        ['circle', { cx: '12', cy: '12', r: '9' }],
        ['path', { d: 'M3 12h5' }],
        ['path', { d: 'M8 7.5v9' }],
        ['path', { d: 'M8 10l6-4h6' }],
        ['path', { d: 'M8 14l6 4h6' }],
        ['path', { d: 'M12.4 16.6l2.2 1.2-1.2 2.2' }],
    ],
    'symbol-mosfet': [
        ['circle', { cx: '12', cy: '12', r: '9' }],
        ['path', { d: 'M3 12h4' }],
        ['path', { d: 'M7 7v10' }],
        ['path', { d: 'M10 7v3' }],
        ['path', { d: 'M10 10.5v3' }],
        ['path', { d: 'M10 14v3' }],
        ['path', { d: 'M10 9h7V6h4' }],
        ['path', { d: 'M10 15h7v3h4' }],
    ],
    'symbol-ic': [
        ['rect', { x: '6', y: '6', width: '12', height: '12', rx: '1.5' }],
        ['path', { d: 'M6 9.5H2' }],
        ['path', { d: 'M6 12H2' }],
        ['path', { d: 'M6 14.5H2' }],
        ['path', { d: 'M18 9.5h4' }],
        ['path', { d: 'M18 12h4' }],
        ['path', { d: 'M18 14.5h4' }],
        ['circle', { cx: '9', cy: '9', r: '1' }],
    ],
    'symbol-microcontroller': [
        ['rect', { x: '7', y: '7', width: '10', height: '10', rx: '1' }],
        ['path', { d: 'M12 2v5' }],
        ['path', { d: 'M12 17v5' }],
        ['path', { d: 'M2 12h5' }],
        ['path', { d: 'M17 12h5' }],
        ['circle', { cx: '10.5', cy: '10.5', r: '1.1' }],
    ],
    'symbol-crystal': [
        ['path', { d: 'M2 12h6' }],
        ['path', { d: 'M16 12h6' }],
        ['path', { d: 'M8 6v12' }],
        ['path', { d: 'M16 6v12' }],
        ['rect', { x: '10', y: '8.5', width: '4', height: '7', rx: '0.8' }],
    ],
    'symbol-oscillator': [
        ['rect', { x: '3', y: '6', width: '18', height: '12', rx: '2' }],
        ['path', { d: 'M6 14h3V10h4v4h4v-4h1' }],
    ],
    'symbol-connector': [
        ['path', { d: 'M3 7h18' }],
        ['path', { d: 'M3 17h18' }],
        ['path', { d: 'M8 7v10' }],
        ['path', { d: 'M12 7v10' }],
        ['path', { d: 'M16 7v10' }],
    ],
    'symbol-header': [
        ['rect', { x: '4', y: '8', width: '16', height: '8', rx: '1' }],
        ['path', { d: 'M8 8v8' }],
        ['path', { d: 'M12 8v8' }],
        ['path', { d: 'M16 8v8' }],
        ['path', { d: 'M8 4v4' }],
        ['path', { d: 'M12 4v4' }],
        ['path', { d: 'M16 4v4' }],
    ],
    'symbol-speaker': [
        ['path', { d: 'M3 9h3l5-4v14l-5-4H3z' }],
        ['path', { d: 'M15 9.5a4 4 0 0 1 0 5' }],
        ['path', { d: 'M17.5 7a8 8 0 0 1 0 10' }],
    ],
    'symbol-buzzer': [
        ['path', { d: 'M6 16a6 6 0 0 1 12 0z' }],
        ['path', { d: 'M3 19h18' }],
        ['path', { d: 'M12 10v3' }],
    ],
    'symbol-spacer': [
        ['path', { d: 'M5 5h14' }],
        ['path', { d: 'M5 19h14' }],
        ['path', { d: 'M9 5v14' }],
        ['path', { d: 'M15 5v14' }],
        ['path', { d: 'M9 12h6' }],
    ],
    'symbol-pcb': [
        ['rect', { x: '3', y: '3', width: '18', height: '18', rx: '2' }],
        ['path', { d: 'M7 8h5v5h5' }],
        ['circle', { cx: '7', cy: '8', r: '1.2' }],
        ['circle', { cx: '17', cy: '13', r: '1.2' }],
        ['circle', { cx: '7', cy: '16', r: '1.2' }],
    ],
    // ── قطعات و اجزای دیگر ────────────────────────────────────────────────────────────────────
    'symbol-battery': [
        ['path', { d: 'M2 12h2' }],
        ['path', { d: 'M20 12h2' }],
        ['path', { d: 'M4 6v12' }],
        ['path', { d: 'M8 8.5v7' }],
        ['path', { d: 'M12 6v12' }],
        ['path', { d: 'M16 8.5v7' }],
        ['path', { d: 'M20 6v12' }],
    ],
    'symbol-fuse': [
        ['path', { d: 'M2 12h4' }],
        ['path', { d: 'M18 12h4' }],
        ['rect', { x: '6', y: '8', width: '12', height: '8', rx: '1' }],
        ['path', { d: 'M6 12h12' }],
    ],
    'symbol-switch': [
        ['path', { d: 'M2 12h4' }],
        ['path', { d: 'M18 12h4' }],
        ['path', { d: 'M6 12l10-6' }],
        ['circle', { cx: '6', cy: '12', r: '1.4' }],
        ['circle', { cx: '18', cy: '12', r: '1.4' }],
    ],
    'symbol-relay': [
        ['rect', { x: '3', y: '10', width: '6', height: '8', rx: '1' }],
        ['path', { d: 'M6 10V7' }],
        ['path', { d: 'M12 17h2' }],
        ['path', { d: 'M15 17l4-7' }],
        ['path', { d: 'M19 10v7' }],
        ['path', { d: 'M12 6h6' }],
        ['path', { d: 'M15 6v4' }],
    ],
    'symbol-motor': [
        ['circle', { cx: '12', cy: '12', r: '9' }],
        ['path', { d: 'M9 16V8l3 5 3-5v8' }],
    ],
    'symbol-antenna': [
        ['path', { d: 'M12 21v-8' }],
        ['path', { d: 'M12 13 6 4' }],
        ['path', { d: 'M12 13l6-9' }],
        ['path', { d: 'M4 21h16' }],
    ],
    'symbol-ground': [
        ['path', { d: 'M12 3v9' }],
        ['path', { d: 'M5 12h14' }],
        ['path', { d: 'M8 16h8' }],
        ['path', { d: 'M10 20h4' }],
    ],
    'symbol-sensor': [
        ['circle', { cx: '12', cy: '12', r: '3' }],
        ['path', { d: 'M12 3v3' }],
        ['path', { d: 'M12 18v3' }],
        ['path', { d: 'M3 12h3' }],
        ['path', { d: 'M18 12h3' }],
        ['path', { d: 'M5.6 5.6 7.8 7.8' }],
        ['path', { d: 'M16.2 16.2l2.2 2.2' }],
        ['path', { d: 'M18.4 5.6 16.2 7.8' }],
        ['path', { d: 'M7.8 16.2l-2.2 2.2' }],
    ],
    'symbol-jumper': [
        ['path', { d: 'M2 16h3' }],
        ['path', { d: 'M19 16h3' }],
        ['path', { d: 'M5 16c0-5 3-8 7-8s7 3 7 8' }],
        ['circle', { cx: '5', cy: '16', r: '1.2' }],
        ['circle', { cx: '19', cy: '16', r: '1.2' }],
    ],    // ── دیودها و نیمه‌هادی‌های ویژه ─────────────────────────────────────────────────────────────
    'symbol-zener': [
        ['path', { d: 'M2 12h6' }], ['path', { d: 'M8 6v12l8-6z' }],
        ['path', { d: 'M17 6v12' }], ['path', { d: 'M20 6h-3M20 18h-3' }],
        ['path', { d: 'M17 12h5' }],
    ],
    'symbol-schottky': [
        ['path', { d: 'M2 12h6' }], ['path', { d: 'M8 6v12l8-6z' }],
        ['path', { d: 'M17 4v16' }], ['path', { d: 'M14 4h3M17 20h3' }],
        ['path', { d: 'M17 12h5' }],
    ],
    'symbol-varactor': [
        ['path', { d: 'M2 12h6' }], ['path', { d: 'M8 6v12l8-6z' }],
        ['path', { d: 'M16 6v12' }], ['path', { d: 'M20 5v14' }],
        ['path', { d: 'M20 12h2' }],
    ],
    'symbol-capacitor-variable': [
        ['path', { d: 'M2 12h8' }], ['path', { d: 'M14 12h8' }],
        ['path', { d: 'M10 5v14' }], ['path', { d: 'M14 5v14' }],
        ['path', { d: 'M16 4l5 5' }], ['path', { d: 'M21 9h-2.4M21 9V6.6' }],
    ],
    'symbol-photodiode': [
        ['path', { d: 'M2 12h6' }], ['path', { d: 'M8 6v12l8-6z' }],
        ['path', { d: 'M17 6v12' }], ['path', { d: 'M17 12h5' }],
        ['path', { d: 'M3 3l4 4' }], ['path', { d: 'M7 7H4.6M7 7V4.6' }],
        ['path', { d: 'M8 1l4 4' }], ['path', { d: 'M12 5H9.6M12 5V2.6' }],
    ],
    'symbol-phototransistor': [
        ['circle', { cx: '12', cy: '12', r: '9' }],
        ['path', { d: 'M3 12h5' }], ['path', { d: 'M8 7.5v9' }],
        ['path', { d: 'M8 10l6-4h6' }], ['path', { d: 'M8 14l6 4h6' }],
        ['path', { d: 'M4 2l3 3' }], ['path', { d: 'M7 5H4.8M7 5V2.8' }],
    ],
    'symbol-bridge': [
        ['path', { d: 'M12 3l9 9-9 9-9-9z' }],
        ['path', { d: 'M12 7l5 5-5 5-5-5z' }],
        ['path', { d: 'M12 3v4M12 17v4M3 12h4M17 12h4' }],
    ],
    'symbol-regulator': [
        ['rect', { x: '6', y: '6', width: '12', height: '12', rx: '1.5' }],
        ['path', { d: 'M6 10H2M18 10h4M12 18v4' }],
        ['path', { d: 'M9 13h6' }],
    ],
    'symbol-opamp': [
        ['path', { d: 'M5 4l14 8-14 8z' }],
        ['path', { d: 'M2 8h3M2 16h3M19 12h3' }],
        ['path', { d: 'M7.5 8h3M9 6.5v3' }], ['path', { d: 'M7.5 16h3' }],
    ],
    'symbol-gate-and': [
        ['path', { d: 'M5 5v14h4a7 7 0 0 0 0-14z' }],
        ['path', { d: 'M2 12h3M16 12h6' }],
    ],
    'symbol-gate-or': [
        ['path', { d: 'M5 5c4 1 6 4 6 7s-2 6-6 7' }],
        ['path', { d: 'M5 5c3 4 3 10 0 14' }],
        ['path', { d: 'M2 12h3M11 12h8' }],
    ],
    'symbol-gate-not': [
        ['path', { d: 'M5 5v14l10-7z' }],
        ['circle', { cx: '17', cy: '12', r: '1.6' }],
        ['path', { d: 'M2 12h3M18.6 12h3.4' }],
    ],
    'symbol-mic': [
        ['rect', { x: '9', y: '2', width: '6', height: '10', rx: '3' }],
        ['path', { d: 'M5 11a7 7 0 0 0 14 0' }],
        ['path', { d: 'M12 18v3M9 21h6' }],
    ],
    'symbol-thermistor': [
        ['path', { d: 'M2 16h3l1.5-5 3 10 3-10 3 10 1.5-5h3' }],
        ['path', { d: 'M13 3l7 7' }], ['path', { d: 'M20 10h-2.4M20 10V7.6' }],
    ],
    'symbol-ldr': [
        ['path', { d: 'M2 16h3l1.5-5 3 10 3-10 3 10 1.5-5h3' }],
        ['path', { d: 'M4 3l4 4' }], ['path', { d: 'M8 7H5.6M8 7V4.6' }],
        ['path', { d: 'M9 1l4 4' }], ['path', { d: 'M13 5h-2.4M13 5V2.6' }],
    ],
    // ── قطعات و بوردکشی ───────────────────────────────────────────────────────────────────────
    'symbol-terminal': [
        ['rect', { x: '3', y: '6', width: '18', height: '12', rx: '2' }],
        ['circle', { cx: '8', cy: '12', r: '1.6' }], ['circle', { cx: '12', cy: '12', r: '1.6' }],
        ['circle', { cx: '16', cy: '12', r: '1.6' }],
    ],
    'symbol-jack': [
        ['rect', { x: '2', y: '8', width: '18', height: '8', rx: '4' }],
        ['circle', { cx: '17', cy: '12', r: '1.6' }], ['path', { d: 'M20 12h3' }],
    ],
    'symbol-display': [
        ['rect', { x: '3', y: '3', width: '18', height: '18', rx: '2' }],
        ['path', { d: 'M8 7h8M8 12h8M8 17h8' }],
        ['path', { d: 'M8 7v10M16 7v10' }],
    ],
    'symbol-dip-switch': [
        ['rect', { x: '3', y: '7', width: '18', height: '10', rx: '1.5' }],
        ['path', { d: 'M6 14l3-3M10.5 14l3-3M15 14l3-3' }],
        ['path', { d: 'M5 15h14' }],
    ],
    'symbol-heatsink': [
        ['path', { d: 'M8 4h8' }], ['path', { d: 'M4 8h16' }],
        ['path', { d: 'M6 8v10M10 8v10M14 8v10M18 8v10' }],
    ],
    'symbol-solar': [
        ['rect', { x: '2', y: '3', width: '20', height: '13', rx: '1.5' }],
        ['path', { d: 'M2 9.5h20M9 3v13M15 3v13' }],
        ['path', { d: 'M12 16v4M8 21h8' }],
    ],
    // ── مشخصات فنی و قطعات مکانیکی ───────────────────────────────────────────────────────────
    'symbol-power': [
        ['rect', { x: '3', y: '3', width: '18', height: '18', rx: '5' }],
        ['path', { d: 'M13 7l-4 6h3l-1 4 4-6h-3z' }],
    ],
    'symbol-voltage': [
        ['circle', { cx: '12', cy: '12', r: '9' }], ['path', { d: 'M9 8l3 8 3-8' }],
    ],
    'symbol-current': [
        ['circle', { cx: '12', cy: '12', r: '9' }],
        ['path', { d: 'M9 16l3-8 3 8' }], ['path', { d: 'M10.2 13h3.6' }],
    ],
    'symbol-screw': [
        ['path', { d: 'M8 3h8v3H8z' }], ['path', { d: 'M10 6v12M14 6v12' }],
        ['path', { d: 'M10 9h4M10 12h4M10 15h4' }], ['path', { d: 'M10 18l2 3 2-3' }],
    ],
    'symbol-thread': [
        ['path', { d: 'M3 5h18M3 19h18' }], ['path', { d: 'M4 19l4-14 4 14 4-14 4 14' }],
    ],
    'symbol-nut': [
        ['path', { d: 'M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9z' }],
        ['circle', { cx: '12', cy: '12', r: '4' }],
    ],
    'symbol-washer': [
        ['circle', { cx: '12', cy: '12', r: '9' }], ['circle', { cx: '12', cy: '12', r: '4.5' }],
    ],
    'symbol-thickness': [
        ['path', { d: 'M3 7h18M3 17h18' }], ['path', { d: 'M12 9v6' }],
        ['path', { d: 'M10.2 10.4L12 8.6l1.8 1.8' }], ['path', { d: 'M10.2 13.6L12 15.4l1.8-1.8' }],
    ],
    // ── مکانیک، ماشین‌کاری و ابزار کارگاه (۰.۲.۱۹) ──────────────────────────────────────────────
    // خواستهٔ صاحب پروژه: «به لیست آیکون‌ها چند نماد مکانیکی هم اضافه کن، مثل پیچ، مته، الماس برش،
    // دستگاه تراش و …». پیچ/رزوه/مهره/واشر/ضخامت از ۰.۲.۱۷ بودند؛ این هشت نماد همان مجموعه را
    // برای کارگاه و انبار مکانیکی کامل می‌کند. همه فقط خط‌اند و شکل واقعی ابزار را می‌رسانند
    // (مته شیار مارپیچ و نوک تیز دارد، قلاویز شیارهای راست، الماس لوزی با تیغهٔ برش …).
    'symbol-drill-bit': [
        ['path', { d: 'M10 2h4v3h-4z' }],
        ['path', { d: 'M9.5 5h5v11h-5z' }],
        ['path', { d: 'M9.5 7l5 4M14.5 7l-5 4M9.5 12l5 4M14.5 12l-5 4' }],
        ['path', { d: 'M9.5 16l2.5 6 2.5-6' }],
    ],
    'symbol-tap': [
        ['path', { d: 'M10.5 2h3v3h-3z' }],
        ['path', { d: 'M9.5 5h5v12h-5z' }],
        ['path', { d: 'M9.5 8h5M9.5 11.5h5M9.5 15h5' }],
        ['path', { d: 'M9.5 17l2.5 4 2.5-4' }],
    ],
    'symbol-cutting-diamond': [
        ['path', { d: 'M12 3l6 6.5-6 11.5-6-11.5z' }],
        ['path', { d: 'M6 9.5h12' }],
        ['path', { d: 'M9 4l3 5.5 3-5.5' }],
        ['path', { d: 'M18.5 3v3M17 4.5h3' }],
    ],
    'symbol-lathe': [
        ['path', { d: 'M2 19h20' }],
        ['path', { d: 'M3 19V10h4v9' }],
        ['circle', { cx: '9', cy: '13.5', r: '2' }],
        ['path', { d: 'M11 13.5h7' }],
        ['path', { d: 'M18 13.5h3M21 19v-5.5' }],
        ['path', { d: 'M13 19v-3h2' }],
    ],
    'symbol-gear': [
        ['circle', { cx: '12', cy: '12', r: '6' }],
        ['circle', { cx: '12', cy: '12', r: '2' }],
        ['path', { d: 'M12 2.5v3.5M12 18v3.5M2.5 12H6M18 12h3.5M5.3 5.3l2 2M16.7 16.7l2 2M18.7 5.3l-2 2M7.3 16.7l-2 2' }],
    ],
    'symbol-bearing': [
        ['circle', { cx: '12', cy: '12', r: '9' }],
        ['circle', { cx: '12', cy: '12', r: '5.5' }],
        ['circle', { cx: '12', cy: '5', r: '1.3' }],
        ['circle', { cx: '12', cy: '19', r: '1.3' }],
        ['circle', { cx: '5', cy: '12', r: '1.3' }],
        ['circle', { cx: '19', cy: '12', r: '1.3' }],
    ],
    'symbol-spring': [
        ['path', { d: 'M3 12h3' }],
        ['path', { d: 'M18 12h3' }],
        ['path', { d: 'M6 12l2-5 2.5 10L13 7l2.5 10 2-5' }],
    ],
    'symbol-caliper': [
        ['path', { d: 'M2 8h20' }],
        ['path', { d: 'M5 4v10h4' }],
        ['path', { d: 'M19 4v10h-4' }],
        ['circle', { cx: '12', cy: '11', r: '1.6' }],
    ],
};

