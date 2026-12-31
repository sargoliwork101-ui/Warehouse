// ====================================================================================================
// نسخه: 0.131
// فایل: projects/print.js
// تهیه کننده: ------
//
// توضیحات کلی فایل:
// سازندهٔ HTML برگهٔ چاپ BOM که از «projects/logic.js» جدا شد تا آن فایل کوتاه‌تر شود.
// یک تابع خالص است: داده می‌گیرد و یک رشتهٔ HTML کامل برمی‌گرداند.
// ۰.۸۷: ستون‌های موجودی فعلی، وضعیت تامین و جمع ارزش ردیف به برگه BOM اضافه شدند؛
// مقدارها فقط از همان پاسخ /projects/<id>/details خوانده می‌شوند و هیچ درخواست تازه‌ای ساخته نمی‌شود.
// ====================================================================================================

// توکن نشست در همان صفحه پویا گذاشته می‌شود تا پیش‌نمایش بتواند تنظیمات را در سرور ذخیره کند.
window.printAuthMeta = () => {
    const token = typeof getAuthToken === 'function' ? getAuthToken() : '';
    return token ? `<meta name="print-auth-token" content="${token}">` : '';
};

window.buildBOMPrintHtml = ({ bomItems, productionCount, activeProject, liveUsdRate, totals, globalConfig }) => {
            const authHeader = window.printAuthMeta();
            // [۰.۲.۱۲] آیکون دستهٔ هر قطعه در چاپ (SVG درون‌خطی؛ چاپ بدون شبکه و بدون React)
            const printIcon = (name) => (window.IconCatalog && window.IconCatalog.svgMarkup
                ? window.IconCatalog.svgMarkup(name, 12) : '');
            const printCategoryIcon = (type) => (window.IconCatalog && window.IconCatalog.categoryIcon
                ? printIcon(window.IconCatalog.categoryIcon(globalConfig, type)) : '');
            const purchaseList = bomItems.filter(item => (item.inventory_qty || 0) < (item.required_qty * productionCount));

            const htmlContent = `
                <html dir="rtl">
                <head>
                    <title>H&Y BOM - ${activeProject?.name}</title>
                    <style>
                    @font-face { font-family: 'Vazirmatn'; src: url('/static/fonts/Vazirmatn-Regular.ttf') format('truetype'); font-weight: normal; }
                    @font-face { font-family: 'Vazirmatn'; src: url('/static/fonts/Vazirmatn-Bold.ttf') format('truetype'); font-weight: bold; }

                        body { font-family: 'Vazirmatn', sans-serif; padding: 30px; color: #000; font-size: 12px; }
                        .header { text-align: center; border-bottom: 3px double #000; padding-bottom: 10px; margin-bottom: 20px; }
                        .header h1 { margin: 0; font-size: 24px; }
                        .project-info { display: flex; justify-content: space-between; margin-bottom: 15px; background: #eee; padding: 12px; border: 1px solid #333; font-weight: bold; }
                        table { width: 100%; border-collapse: collapse; margin-top: 10px; }
                        th, td { border: 1px solid #000; padding: 6px; text-align: center; }
                        th { background-color: #ddd; }
                        .specs { font-size: 9px; color: #333; display: block; margin-top: 2px; }
                        .footer { margin-top: 30px; display: flex; justify-content: flex-start; }
                        .totals-box { width: 400px; background: #f9f9f9; padding: 15px; border: 2px solid #000; }
                        .totals-row { display: flex; justify-content: space-between; margin-bottom: 5px; }
                        .final-price { font-size: 15px; font-weight: bold; border-top: 1px solid #000; padding-top: 8px; margin-top: 8px; }
                        .check-box { width: 16px; height: 16px; border: 1px solid #000; display: inline-block; }
                        .purchase-title { color: #d32f2f; border-right: 5px solid #d32f2f; padding-right: 10px; margin-top: 30px; font-size: 16px; font-weight: bold; }
                    </style>
                </head>
                <body data-report-name="bom">
                    <div class="header">
                        <h1>لیست قطعات پروژه (BOM)</h1>
                        <div style="font-weight: bold;">سیستم مدیریت هوشمند انبار H&Y</div>
                    </div>
                
                    <div class="project-info">
                        <span>پروژه: ${activeProject?.name}</span>
                        <span>تاریخ: ${toShamsi ? toShamsi(new Date().toISOString()) : new Date().toLocaleDateString('fa-IR')}</span>
                        <span>تعداد واحد تولید: ${productionCount} واحد</span>
                    </div>

                    <table>
                        <thead>
                            <tr>
                                <th style="width: 40px;">برداشت</th>
                                <th style="width: 30px;">ردیف</th>
                                <th style="width: 80px;">کد انبار</th>
                                <th>نام و مشخصات فنی کامل</th>
                                <th style="width: 40px;">واحد</th>
                                <th style="width: 40px;">تعداد</th>
                                <th style="width: 50px;">نیاز کل</th>
                                <th style="width: 55px;">موجودی فعلی</th>
                                <th style="width: 70px;">وضعیت</th>
                                <th style="width: 90px;">محل انبار</th>
                                <th style="width: 90px;">قیمت واحد ($)</th>
                                <th style="width: 85px;">جمع ارزش ردیف ($)</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${bomItems.map((item, idx) => {
                                const unitUSD = parseFloat(item.toman_price || 0) / parseFloat(item.usd_rate || 1);
                                const totalNeeded = item.required_qty * productionCount;
                                const specs = [item.package, item.watt, item.tolerance, item.tech].filter(Boolean).join(' | ');
                                // موجودی همان لحظه باز شدن پروژه است؛ ستون تازه هیچ درخواست یا محاسبه سروری ندارد.
                                const inStock = Number(item.inventory_qty || 0);
                                const shortage = Math.max(0, totalNeeded - inStock);
                                const statusText = shortage > 0 ? `کسری (${shortage})` : 'کافی';
                                const statusStyle = shortage > 0 ? 'font-weight: bold; color: #d32f2f;' : 'font-weight: bold; color: #1b5e20;';
                                const rowValueUSD = Number.isFinite(unitUSD) ? unitUSD * totalNeeded : 0;
                                return `
                                    <tr>
                                        <td><div class="check-box"></div></td>
                                        <td>${idx + 1}</td>
                                        <td style="font-family: 'Vazirmatn', sans-serif;">${item.part_code}</td>
                                        <td style="text-align: right;">
                                            ${printCategoryIcon(item.type)} <strong>${item.val}</strong>
                                            <span class="specs">${specs}</span>
                                        </td>
                                        <td>${item.unit || 'عدد'}</td>
                                        <td>${item.required_qty}</td>
                                        <td style="font-weight: bold;">${totalNeeded}</td>
                                        <td>${inStock}</td>
                                        <td style="${statusStyle}">${statusText}</td>
                                        <td style="font-size: 10px; font-weight: bold;">${item.storage_location || '-'}</td>
                                        <td style="font-family: 'Vazirmatn', sans-serif;">${unitUSD.toFixed(6)}</td>
                                        <td style="font-family: 'Vazirmatn', sans-serif;">${rowValueUSD.toFixed(6)}</td>
                                    </tr>
                                `;
                            }).join('')}
                        </tbody>
                    </table>

                    ${purchaseList.length > 0 ? `
                        <div class="purchase-title">لیست خرید قطعات کسری (نیاز به تامین)</div>
                        <table>
                            <thead>
                                <tr>
                                    <th style="width: 30px;">ردیف</th>
                                    <th>نام قطعه و پکیج</th>
                                    <th>کد انبار</th>
                                    <th>موجودی فعلی</th>
                                    <th>نیاز کل</th>
                                    <th style="color: #d32f2f;">کسری خرید</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${purchaseList.map((item, idx) => `
                                    <tr>
                                        <td>${idx + 1}</td>
                                        <td style="text-align: right;"><strong>${item.val}</strong> (${item.package})</td>
                                        <td>${item.part_code}</td>
                                        <td>${item.inventory_qty || 0}</td>
                                        <td>${item.required_qty * productionCount}</td>
                                        <td style="font-weight: bold; color: #d32f2f;">${(item.required_qty * productionCount) - (item.inventory_qty || 0)}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    ` : ''}

                    <div class="footer">
                        <div class="totals-box">
                            <div class="totals-row"><span>تنوع قطعات:</span> <span>${totals.variety} ردیف</span></div>
                            <div class="totals-row"><span>هزینه دلاری قطعات ($):</span> <span>${totals.usdBatch.toFixed(6)}</span></div>
                            <div class="totals-row"><span>کل هزینه ارزی ($):</span> <span>${totals.totalProductionUSD.toFixed(6)}</span></div>
                            <div class="totals-row"><span>نرخ دلار (روز):</span> <span>${liveUsdRate.toLocaleString()} تومان</span></div>
                            <div class="final-price totals-row">
                                <span>قیمت نهایی کل پارت:</span> 
                                <span>${Math.round(totals.totalProductionToman).toLocaleString()} تومان</span>
                            </div>
                        </div>
                    </div>
                    ${authHeader}
                    <script src="/static/js/core/print-profile.js"></script>
                    <script src="/static/js/core/print-preview.js"></script>
                </body>
                </html>
            `;

    return htmlContent;
};

// برگه مستقل خرید از آخرین پاسخ کسری سرور؛ هیچ نرخ یا موجودی جدیدی تولید نمی‌کند.
window.buildShortagePrintHtml = ({ items, projectName, count, checkedAt, finalQuantities = {}, liveUsdRate }) => {
    const authHeader = window.printAuthMeta();
    const escape = value => String(value == null || value === '' ? '—' : value)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    const checked = Number(checkedAt) > 0 ? new Date(Number(checkedAt) * 1000).toLocaleString('fa-IR') : 'نامشخص';
    const rows = items.map((item, index) => {
        const specs = [item.package, item.watt, item.tolerance, item.tech].filter(Boolean).join(' | ');
        const suggested = Math.ceil(Number(item.missing) * 11 / 10);
        const price = Number(item.last_purchase_price), oldRate = Number(item.last_purchase_usd_rate), rate = Number(liveUsdRate);
        const validPurchase = Number.isFinite(price) && price > 0 && Number.isFinite(oldRate) && oldRate > 0;
        const dollars = validPurchase ? price / oldRate : null;
        const usdText = dollars !== null && Number.isFinite(dollars) ? dollars.toFixed(6) : 'نامشخص';
        const tomanText = dollars !== null && Number.isFinite(rate) && rate > 0 && Number.isFinite(dollars * rate)
            ? Math.round(dollars * rate).toLocaleString('en-US') : 'نامشخص';
        const raw = finalQuantities[item.id];
        const final = raw != null && /^\d+$/.test(String(raw)) && Number(raw) <= 2147483647 ? String(raw) : '';
        return `<tr><td>${index + 1}</td><td>${escape(item.part_code)}</td><td>${escape(item.val)}</td><td>${escape(specs)}</td>
          <td>${escape(item.vendor_name)}</td><td>${escape(item.location)}</td><td>${escape(item.required)}</td><td>${escape(item.in_stock)}</td>
          <td>${escape(item.missing)}</td><td>${escape(suggested)}</td><td>${final === '' ? '' : escape(final)}</td><td>${escape(usdText)}</td><td>${escape(tomanText)}</td></tr>`;
    }).join('');
    return `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><title>لیست خرید کسری پروژه</title>
      <style>
                    @font-face { font-family: 'Vazirmatn'; src: url('/static/fonts/Vazirmatn-Regular.ttf') format('truetype'); font-weight: normal; }
                    @font-face { font-family: 'Vazirmatn'; src: url('/static/fonts/Vazirmatn-Bold.ttf') format('truetype'); font-weight: bold; }
                    @page { size: A4 landscape; margin: 10mm; } body { font-family: 'Vazirmatn', sans-serif; color:#111; font-size:10px; }
      h1 { font-size:18px; text-align:center; } .meta { display:flex; justify-content:space-between; gap:12px; margin:12px 0; }
      table { width:100%; border-collapse:collapse; table-layout:auto; } th,td { border:1px solid #444; padding:5px; text-align:center; overflow-wrap:anywhere; }
      th { background:#eee; } tr { break-inside:avoid; } thead { display:table-header-group; } .note { margin-top:12px; } .signatures { display:flex; justify-content:space-between; gap:12px; margin-top:35px; break-inside:avoid; }</style></head>
      <body data-report-name="purchase"><h1>لیست خرید قطعات کسری پروژه</h1><div class="meta"><span>پروژه: ${escape(projectName)}</span><span>تعداد تولید: ${escape(count)}</span><span>زمان بررسی موجودی: ${escape(checked)}</span></div>
      <table><thead><tr><th>ردیف</th><th>کد قطعه</th><th>نام</th><th>مشخصات فنی</th><th>فروشنده</th><th>محل انبار</th><th>نیاز کل</th><th>موجودی</th><th>تعداد خرید</th><th>با ۱۰٪ بیشتر</th><th>تعداد نهایی</th><th>قیمت واحد آخرین خرید (دلار)</th><th>معادل واحد با نرخ دلار فعلی (تومان)</th></tr></thead><tbody>${rows}</tbody></table>
      <p class="note">نرخ دلار مبنای محاسبه: ${Number.isFinite(Number(liveUsdRate)) && Number(liveUsdRate) > 0 ? escape(Number(liveUsdRate).toLocaleString('en-US')) + ' تومان' : 'نامشخص'}؛ قیمت‌ها برای یک عدد قطعه هستند و معادل تومانی قیمت قطعی خرید نیست.</p>
      <p class="note">موجودی مربوط به زمان بررسی است و ممکن است تغییر کرده باشد. تعداد نهایی خالی یعنی هنوز تعیین نشده است.</p>
      <div class="signatures"><div>امضا یا مهر مسئول خرید: ........................</div><div>امضا یا مهر تأیید انبار: ........................</div><div>امضا یا مهر تأیید مدیر: ........................</div></div>
      ${authHeader}<script src="/static/js/core/print-profile.js"></script><script src="/static/js/core/print-preview.js"></script></body></html>`;
};

// ورود نهایی فقط در حافظه پنجره خرید است؛ null یعنی ورودی نامعتبر.
window.normalizePurchaseQuantity = value => {
    const normalized = String(value).replace(/[۰-۹]/g, c => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c))
        .replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c));
    return !normalized || (/^\d+$/.test(normalized) && Number.isSafeInteger(Number(normalized)) && Number(normalized) <= 2147483647) ? normalized : null;
};
window.openShortagePrint = data => {
    const html = window.buildShortagePrintHtml(data);
    window.printHtmlDocument(html);
};

// استخراج همان ردیف‌های چاپ برای فایل اکسل؛ اطلاعات در حافظه باقی می‌ماند.
window.downloadPurchaseXlsx = async ({items, info, finalQuantities, liveUsdRate, apiUrl, token}) => {
            const html = window.buildShortagePrintHtml({ items, ...info, finalQuantities, liveUsdRate });
            const doc = new DOMParser().parseFromString(html, 'text/html');
            const table = doc.querySelector('table');
            const rows = [
                ['لیست خرید قطعات کسری پروژه'],
                ['پروژه', info.projectName || '', 'تعداد تولید', info.count, 'زمان بررسی', info.checkedAt > 0 ? new Date(info.checkedAt * 1000).toLocaleString('fa-IR') : 'نامشخص'],
                ['نرخ دلار مبنای محاسبه (تومان)', Number(liveUsdRate) > 0 ? Number(liveUsdRate) : 'نامشخص'],
                Array.from(table.tHead.rows[0].cells, cell => cell.textContent.trim())
            ];
            const numericColumns = new Set([0, 6, 7, 8, 9, 10, 11, 12]);
            for (const row of table.tBodies[0].rows) {
                rows.push(Array.from(row.cells, (cell, i) => {
                    const text = cell.textContent.trim();
                    if (text === '') return null;
                    const number = Number(text.replace(/,/g, ''));
                    return numericColumns.has(i) && Number.isFinite(number) ? number : text;
                }));
            }
            const response = await fetch(`${apiUrl}/projects/purchase-xlsx`, {
                method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }, body: JSON.stringify({rows})
            });
            if (!response.ok) throw new Error('export failed');
            const url = URL.createObjectURL(await response.blob());
            const link = document.createElement('a'); link.href = url; link.download = 'purchase-list.xlsx';
            document.body.appendChild(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
};
