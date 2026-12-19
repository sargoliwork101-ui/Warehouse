// ====================================================================================================
// نسخه: 0.119
// فایل: withdraw/print.js
// تهیه کننده: ------
//
// توضیحات کلی فایل:
// سازندهٔ HTML «حوالهٔ خروج» که از «withdraw/page.js» جدا شد تا آن فایل کوتاه‌تر شود.
// یک تابع خالص است: سبد و دلیل برداشت را می‌گیرد و همان رشتهٔ HTML قبلی را برمی‌گرداند
// (قالب چاپ حتی یک کاراکتر تغییر نکرده). باز کردن پنجره و پرینت در خود صفحه می‌ماند.
// ====================================================================================================

window.buildWithdrawPrintHtml = (currentCart, reason, today, globalConfig, user) => {

        // توکن نشست در همان صفحه پویا گذاشته می‌شود تا پیش‌نمایش بتواند تنظیمات را در سرور ذخیره کند.
        const authToken = typeof getAuthToken === 'function' ? getAuthToken() : '';
        const authHeader = authToken ? `<meta name="print-auth-token" content="${authToken}">` : '';

        let htmlContent = `
            <html lang="fa" dir="rtl">
            <head>
                <title>لیست برداشت انبار - ${reason || 'پروژه نامشخص'}</title>
                <style>
                    @font-face { font-family: 'Vazirmatn'; src: url('/static/fonts/Vazirmatn-Regular.ttf') format('truetype'); font-weight: normal; }
                    @font-face { font-family: 'Vazirmatn'; src: url('/static/fonts/Vazirmatn-Bold.ttf') format('truetype'); font-weight: bold; }

                    body { font-family: 'Vazirmatn', sans-serif; padding: 20px; color: #000; line-height: 1.6; }
                    .header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 20px; }
                    .meta { display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 20px; border: 1px solid #ccc; padding: 10px; border-radius: 5px; }
                    table { width: 100%; border-collapse: collapse; font-size: 11px; }
                    th, td { border: 1px solid #333; padding: 8px; text-align: center; }
                    th { background-color: #f2f2f2; }
                    .check-box { width: 20px; height: 20px; border: 1px solid #000; display: inline-block; vertical-align: middle; }
                    .ltr { direction: ltr; display: inline-block; font-family: 'Vazirmatn', sans-serif; font-weight: bold; }
                    @media print { .no-print { display: none; } body { padding: 0; } }
                </style>
            </head>
            <body data-report-name="withdraw">
                <div class="header"><h2>حواله خروج قطعات از انبار نکسوس</h2></div>
                <div class="meta">
                    <div><strong>پروژه / دلیل مصرف:</strong> ${reason || '---'}</div>
                    <div><strong>مسئول برداشت:</strong> ${user.full_name || user.username}</div>
                    <div><strong>تاریخ ثبت:</strong> ${today}</div>
                </div>
                <table>
                    <thead>
                        <tr>
                            <th style="width: 5%">#</th>
                            <th style="width: 15%">کد کالا</th>
                            <th style="width: 25%">شرح قطعه</th>
                            <th style="width: 10%">پکیج</th>
                            <th style="width: 15%">آدرس دقیق انبار</th>
                            <th style="width: 10%">تعداد درخواستی</th>
                            <th style="width: 10%">وضعیت برداشت</th>
                        </tr>
                    </thead>
                    <tbody>
        `;

        currentCart.forEach((item, index) => {
            const pCode = getPartCodeLocal(item, globalConfig);
            htmlContent += `
                <tr>
                    <td>${index + 1}</td>
                    <td><span class="ltr">${pCode}</span></td>
                    <td style="text-align: right;"><span class="ltr">${item.val}</span> <br/> <small style="color: #666;">${item.type} | ${item.watt || ''}</small></td>
                    <td><span class="ltr">${item.package}</span></td>
                    <td style="font-weight: bold;">${item.storage_location}</td>
                    <td style="font-size: 14px; font-weight: bold;">${item.qty}</td>
                    <td><div class="check-box"></div> <small>تایید</small></td>
                </tr>
            `;
        });

        htmlContent += `
                    </tbody>
                </table>
                <div style="margin-top: 50px; display: flex; justify-content: space-around; font-size: 11px;">
                    <div>امضا تحویل گیرنده: ............................</div>
                    <div>تایید واحد انبار: ............................</div>
                </div>
                ${authHeader}
                <script src="/static/js/core/print-profile.js"></script><script src="/static/js/core/print-preview.js"></script>
            </body>
            </html>
        `;

    return htmlContent;
};
