// ====================================================================================================
// نسخه: 0.29
// فایل: projects page-print.js
// تهیه کننده: ------
//
// توضیحات کلی فایل:
// سازندهٔ HTML برگهٔ چاپ BOM که از «projects page-logic.js» جدا شد تا آن فایل کوتاه‌تر شود.
// یک تابع خالص است: داده می‌گیرد و همان رشتهٔ HTML قبلی را برمی‌گرداند
// (قالب چاپ حتی یک کاراکتر تغییر نکرده). باز کردن و نوشتن پنجرهٔ چاپ در منطق می‌ماند.
// ====================================================================================================

window.buildBOMPrintHtml = ({ bomItems, productionCount, activeProject, liveUsdRate, totals }) => {
            const purchaseList = bomItems.filter(item => (item.inventory_qty || 0) < (item.required_qty * productionCount));

            const htmlContent = `
                <html dir="rtl">
                <head>
                    <title>H&Y BOM - ${activeProject?.name}</title>
                    <style>
                        body { font-family: 'Tahoma', sans-serif; padding: 30px; color: #000; font-size: 12px; }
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
                <body>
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
                                <th style="width: 90px;">محل انبار</th>
                                <th style="width: 90px;">قیمت واحد ($)</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${bomItems.map((item, idx) => {
                                const unitUSD = parseFloat(item.toman_price || 0) / parseFloat(item.usd_rate || 1);
                                const totalNeeded = item.required_qty * productionCount;
                                const specs = [item.package, item.watt, item.tolerance, item.tech].filter(Boolean).join(' | ');
                                return `
                                    <tr>
                                        <td><div class="check-box"></div></td>
                                        <td>${idx + 1}</td>
                                        <td style="font-family: monospace;">${item.part_code}</td>
                                        <td style="text-align: right;">
                                            <strong>${item.val}</strong>
                                            <span class="specs">${specs}</span>
                                        </td>
                                        <td>${item.unit || 'عدد'}</td>
                                        <td>${item.required_qty}</td>
                                        <td style="font-weight: bold;">${totalNeeded}</td>
                                        <td style="font-size: 10px; font-weight: bold;">${item.storage_location || '-'}</td>
                                        <td style="font-family: monospace;">${unitUSD.toFixed(6)}</td>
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
                    <script>window.onload = function() { window.print(); };</script>
                </body>
                </html>
            `;

    return htmlContent;
};
