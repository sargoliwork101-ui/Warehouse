// ====================================================================================================
// نسخه: 0.2.31
// فایل: withdraw/products.js
//
// توضیحات کلی ماژول:
// خروج محصول از همان «میز کار برداشت» (فاز ۳ ورود/خروج یکپارچه).
// صاحب پروژه: «هر چی میره توی انبار باید بشه خروج هم زد دیگه».
//   • فهرست محصول‌ها با موجودی همان انبار و جمع کل خوانده می‌شود (`/products/stock?warehouse_id=`).
//   • کلیک روی جمع کل، تفکیک موجودی انبارها را از `stock_breakdown` نشان می‌دهد.
//   • محصول‌ها با همان شرط‌های جست‌وجوی قطعه پیدا می‌شوند (نام و کد).
//   • کارت محصول زمینهٔ نیلی دارد تا با قطعه اشتباه نشود.
//   • هیچ موجودی خودکار ساخته یا کم نمی‌شود؛ خروج فقط با ثبت نهایی خود کاربر.
// ====================================================================================================

window.useWithdrawProducts = ({ tokens = [], warehouseId = '', search } = {}) => {
    const { useState, useEffect, useCallback, useMemo } = React;
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(false);

    const reload = useCallback(async () => {
        if (!warehouseId) return;
        setLoading(true);
        try {
            const res = await window.fetchAPI(`/products/stock?warehouse_id=${encodeURIComponent(warehouseId)}`);
            if (res && res.ok && Array.isArray(res.data)) setRows(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }, [warehouseId]);

    useEffect(() => { reload(); }, [reload]);

    // همان موتور جست‌وجوی قطعه؛ نام در فیلد «نام» و کد در فیلد «کد» می‌نشیند
    const products = useMemo(() => {
        if (!Array.isArray(tokens) || tokens.length === 0 || !search || !search.matches) return [];
        return (rows || [])
            .map(item => ({
                ...item,
                kind: 'product',
                val: item.name,
                part_code: item.code,
                type: 'محصول',
                quantity: Number(item.warehouse_quantity || 0),
                totalQuantity: Number(item.stock_quantity || 0),
            }))
            .filter(item => search.matches(item))
            .slice(0, 30);
    }, [rows, tokens, search]);

    // بعد از پاسخ کسری سرور، عدد نمایشی همان انبار اصلاح می‌شود
    const applyShortage = useCallback((shortageRows) => {
        setRows(previous => previous.map(product => {
            const shortage = (shortageRows || []).find(row => row.kind === 'product' && row.id === product.id);
            return shortage ? { ...product, warehouse_quantity: shortage.in_stock } : product;
        }));
    }, []);

    return { products, loading, reload, applyShortage };
};

window.WithdrawProductCards = ({ products = [], cart = [], onAdd }) => {
    if (!products.length) return null;
    return (
        <>
            {products.map(product => {
                const inCart = cart.find(c => c.key === `product-${product.id}`);
                const stockNow = Number(product.quantity || 0);
                const totalStock = window.withdrawProductTotal
                    ? window.withdrawProductTotal(product) : Number(product.stock_quantity || product.totalQuantity || 0);
                return (
                    <div
                        key={`product-${product.id}`}
                        data-withdraw-product={product.id}
                        className={`col-span-1 rounded-2xl p-4 border transition-all duration-200 flex flex-col justify-between ${inCart ? 'bg-indigo-500/15 border-indigo-400/60' : 'bg-indigo-500/10 border-indigo-500/25 hover:border-indigo-400/50'}`}
                    >
                        <div>
                            <div className="flex justify-between items-start mb-2">
                                <span dir="ltr" className="text-[10px] font-bold text-indigo-300 font-mono tracking-tighter">{product.code}</span>
                                <span className="text-[9px] font-bold text-indigo-200 bg-indigo-500/25 border border-indigo-400/40 rounded px-1.5 py-0.5">محصول</span>
                            </div>
                            <h4 className="text-lg font-black text-white mb-1 truncate" title={product.name}>{product.name}</h4>
                            <div className="flex flex-wrap items-center gap-2 text-[10px] text-indigo-200/80">
                                <span>موجودی انبار انتخاب‌شده: <span className="font-mono font-bold text-white">{stockNow}</span></span>
                                <span>جمع کل: </span>
                                {window.StockBreakdown ? (
                                    <window.StockBreakdown
                                        partId={product.id}
                                        quantity={totalStock}
                                        endpoint={`/projects/${product.id}/stock_breakdown`}
                                        title="موجودی محصول در همهٔ انبارها"
                                    />
                                ) : (
                                    <span data-withdraw-product-total className="font-mono font-bold text-white">{totalStock}</span>
                                )}
                            </div>
                        </div>
                        <div className="mt-auto pt-3 border-t border-indigo-500/20 flex gap-2">
                            <button
                                type="button"
                                onClick={(event) => { event.stopPropagation(); onAdd(product, 1); }}
                                disabled={totalStock <= 0}
                                aria-label={`افزودن محصول ${product.name} به سبد`}
                                className="flex-1 bg-indigo-500/30 hover:bg-indigo-500 text-white py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 disabled:opacity-30 disabled:cursor-not-allowed"
                            >
                                <i data-lucide="plus" className="w-4 h-4"></i>افزودن به سبد
                            </button>
                            {inCart && (
                                <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-indigo-500/30 text-white font-mono font-bold border border-indigo-400/40">{inCart.qty}</div>
                            )}
                        </div>
                    </div>
                );
            })}
        </>
    );
};
