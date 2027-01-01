// ====================================================================================================
// نسخه: 0.2.20
// فایل: projects/deduct-warehouse.js
//
// توضیحات کلی ماژول:
// انتخاب انبار برای «کسر موجودی پروژه». موجودی هر انبار جداست، پس پیش از کسر باید معلوم باشد
// از کدام انبار کم شود. انتخاب در یک انبار مشترک (store) نگه داشته می‌شود تا هم انتخابگر بالای
// دکمه و هم خود درخواست کسر از یک مقدار بخوانند. بدون انتخاب کاربر، سرور انبار پیش‌فرض را
// استفاده می‌کند (رفتار قبلی برنامه).
// ====================================================================================================

const deductWarehouseStore = { warehouses: [], warehouseId: '', listeners: new Set() };

const setDeductWarehouses = (rows) => {
    deductWarehouseStore.warehouses = Array.isArray(rows) ? rows : [];
    if (!deductWarehouseStore.warehouseId && deductWarehouseStore.warehouses.length > 0) {
        const preferred = deductWarehouseStore.warehouses.find(w => w.is_default) || deductWarehouseStore.warehouses[0];
        deductWarehouseStore.warehouseId = String(preferred.id);
    }
    deductWarehouseStore.listeners.forEach(fn => fn());
};

const useDeductWarehouse = () => {
    const [, forceRender] = useState(0);
    useEffect(() => {
        const render = () => forceRender(n => n + 1);
        deductWarehouseStore.listeners.add(render);
        if (deductWarehouseStore.warehouses.length === 0 && typeof fetchAPI === 'function') {
            fetchAPI('/warehouses').then(res => {
                if (res.ok && Array.isArray(res.data)) setDeductWarehouses(res.data);
            }).catch(() => {});
        }
        return () => { deductWarehouseStore.listeners.delete(render); };
    }, []);
    const select = (value) => { deductWarehouseStore.warehouseId = String(value || ''); deductWarehouseStore.listeners.forEach(fn => fn()); };
    return {
        warehouses: deductWarehouseStore.warehouses,
        warehouseId: deductWarehouseStore.warehouseId,
        setWarehouseId: select,
        current: deductWarehouseStore.warehouses.find(w => String(w.id) === deductWarehouseStore.warehouseId) || null,
    };
};

const ProjectDeductWarehouse = () => {
    const { warehouses, warehouseId, setWarehouseId } = useDeductWarehouse();
    if (warehouses.length === 0) return null;
    return (
        <div className="mb-3 flex items-center gap-2" dir="rtl">
            <label className="text-[11px] text-gray-400 font-bold shrink-0">انبار کسر</label>
            <select
                value={warehouseId}
                onChange={e => setWarehouseId(e.target.value)}
                className="nexus-input flex-1 px-3 py-2 text-xs cursor-pointer"
                title="موجودی از این انبار کسر می‌شود"
            >
                {warehouses.filter(w => w.is_active).map(w => (
                    <option key={`deduct-wh-${w.id}`} value={w.id}>{w.name}</option>
                ))}
            </select>
        </div>
    );
};

window.useDeductWarehouse = useDeductWarehouse;
window.ProjectDeductWarehouse = ProjectDeductWarehouse;
