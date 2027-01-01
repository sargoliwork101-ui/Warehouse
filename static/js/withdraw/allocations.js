// ====================================================================================================
// نسخه: 0.2.30
// فایل: withdraw/allocations.js
//
// منطق پیشنهاد برداشت محصول از چند انبار و آماده‌سازی payload. دسترسی شبکه از
// `fetchAPI` تزریق‌شده می‌آید؛ کاربر قبل از ارسال `/withdraw` تأیید می‌کند.
// ====================================================================================================

(() => {
    const quantity = value => {
        const number = Number(value);
        return Number.isSafeInteger(number) && number >= 0 ? number : 0;
    };

    const rowId = row => row && (row.id !== undefined ? row.id : row.warehouse_id);

    const productTotal = product => {
        if (!product) return 0;
        if (product.stock_quantity !== undefined && product.stock_quantity !== null) {
            return quantity(product.stock_quantity);
        }
        if (product.totalQuantity !== undefined && product.totalQuantity !== null) {
            return quantity(product.totalQuantity);
        }
        return quantity(product.quantity);
    };

    // قطعه هنوز از موجودی همان انبار محدود می‌شود؛ محصول می‌تواند از جمع انبارها استفاده کند.
    const availableStock = (item, row) => {
        const source = row || {};
        return item && item.kind === 'product' ? productTotal(source) : quantity(source.quantity);
    };

    // بعد از تغییر انبار، ردیف سبد باید از ردیف تازهٔ همان محصول بخواند، نه عدد قبلی.
    const cartStock = (item, rows) => {
        if (!item || item.kind !== 'product') {
            return { quantity: quantity(item && item.quantity), total: quantity(item && item.totalQuantity) };
        }
        const current = (Array.isArray(rows) ? rows : [])
            .find(row => String(row.id) === String(item.id));
        const source = current || item;
        return { quantity: quantity(source.quantity), total: productTotal(source) };
    };

    const buildAllocation = ({ product, quantity: requested, warehouseId = '', rows = [], activeWarehouseIds = null } = {}) => {
        const amount = quantity(requested);
        if (amount <= 0) return { ok: false, error: 'تعداد برداشت باید بزرگ‌تر از صفر باشد.' };
        const sourceRows = Array.isArray(rows) ? rows : [];
        const activeIds = Array.isArray(activeWarehouseIds)
            ? new Set(activeWarehouseIds.map(String)) : null;
        const usableRows = sourceRows.filter(row => {
            if (!row || row.is_active === false) return false;
            return !activeIds || activeIds.has(String(rowId(row)));
        });
        const selectedId = String(warehouseId || '');
        const ordered = [...usableRows].sort((a, b) => {
            const aSelected = String(rowId(a)) === selectedId ? 0 : 1;
            const bSelected = String(rowId(b)) === selectedId ? 0 : 1;
            return aSelected - bSelected;
        });
        let remaining = amount;
        const allocations = [];
        ordered.forEach(row => {
            if (remaining <= 0) return;
            const take = Math.min(quantity(row.quantity), remaining);
            if (take <= 0) return;
            allocations.push({
                warehouse_id: Number(rowId(row)),
                qty: take,
                warehouse_name: row.name || '',
            });
            remaining -= take;
        });
        if (remaining > 0) {
            const total = amount - remaining;
            return {
                ok: false,
                error: `موجودی فعال کافی نیست؛ ${total} از ${amount} عدد تخصیص داده شد و ${remaining} عدد کسری دارد.`,
                missing: remaining,
            };
        }
        const projections = usableRows.map(row => {
            const id = Number(rowId(row));
            const allocation = allocations.find(item => String(item.warehouse_id) === String(id));
            const taken = allocation ? allocation.qty : 0;
            const before = quantity(row.quantity);
            return {
                warehouse_id: id,
                warehouse_name: row.name || '',
                before,
                after: before - taken,
                qty: taken,
            };
        });
        return { ok: true, allocations, projections, product };
    };

    const allocationSummary = (product, allocations, projections = []) => {
        const name = (product && (product.name || product.val)) || `محصول ${product && product.id ? product.id : ''}`;
        const hasProjections = Array.isArray(projections) && projections.length > 0;
        const parts = (hasProjections ? projections : (allocations || [])).map(item =>
            hasProjections
                ? `${item.warehouse_name || `انبار ${item.warehouse_id}`}: ${item.before} → ${item.after} (برداشت ${item.qty})`
                : `${item.warehouse_name || `انبار ${item.warehouse_id}`}: ${item.qty}`
        );
        return parts.length ? `${name} — ${parts.join('، ')}` : '';
    };

    const prepareProductAllocations = async ({ cart, warehouseId, warehouses = [], projectReason, fetchAPI }) => {
        const allocationMap = new Map();
        const allocationLines = [];
        const activeWarehouseIds = warehouses.length
            ? warehouses.filter(w => w.is_active).map(w => w.id) : null;
        for (const item of cart.filter(i => i.kind === 'product')) {
            if (typeof buildAllocation !== 'function') {
                return { ok: false, title: 'خطا در موجودی', message: 'ماژول تقسیم انبار بارگذاری نشده است.', type: 'error' };
            }
            const response = await fetchAPI(`/projects/${item.id}/stock_breakdown`);
            if (!response.ok || !response.data || !Array.isArray(response.data.warehouses)) {
                return {
                    ok: false, title: 'خطا در موجودی', type: 'error',
                    message: (response.data && response.data.error) || 'تفکیک موجودی انبارها خوانده نشد.',
                };
            }
            const built = buildAllocation({
                product: item,
                quantity: item.qty,
                warehouseId,
                rows: response.data.warehouses,
                activeWarehouseIds,
            });
            if (!built.ok) return { ok: false, title: 'موجودی ناکافی', message: built.error, type: 'info' };
            allocationMap.set(item.key, built.allocations);
            const line = allocationSummary(item, built.allocations, built.projections);
            if (line) allocationLines.push(line);
        }

        const selectedWarehouse = warehouses.find(w => String(w.id) === String(warehouseId));
        const selectionLine = allocationLines.length && selectedWarehouse
            ? `\nانبار انتخاب‌شده: ${selectedWarehouse.name}` : '';
        const confirmation = `آیا از خروج ${cart.length} ردیف کالا (قطعه/محصول) برای "${projectReason}" اطمینان دارید؟`
            + selectionLine
            + (allocationLines.length ? `\n\nتقسیم انبارها (موجودی قبل → بعد، برداشت):\n${allocationLines.join('\n')}` : '');
        const cartToPrint = cart.map(item => allocationMap.has(item.key)
            ? { ...item, allocations: allocationMap.get(item.key) } : item);
        const partRows = cart.filter(i => i.kind !== 'product').map(i => ({ id: i.id, qty: i.qty }));
        const productRows = cart.filter(i => i.kind === 'product').map(i => ({
            id: i.id,
            qty: i.qty,
            ...(allocationMap.has(i.key) ? { allocations: allocationMap.get(i.key) } : {}),
        }));
        return { ok: true, allocationLines, confirmation, cartToPrint, partRows, productRows };
    };

    window.withdrawProductTotal = productTotal;
    window.withdrawAvailableStock = availableStock;
    window.withdrawCartStock = cartStock;
    window.buildProductAllocation = buildAllocation;
    window.productAllocationSummary = allocationSummary;
    window.prepareProductAllocations = prepareProductAllocations;
})();
