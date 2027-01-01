// ====================================================================================================
// نسخه: 0.2.28
// فایل: admin/icon-picker.jsx
// انتخاب آیکون داخلی و SVG سفارشی؛ آپلود و حذف فقط برای ادمین نمایش داده می‌شود.
// ====================================================================================================

window.IconPicker = ({ open, title = 'انتخاب آیکون', hint = '', current = '', onSelect, onClose, canManage = false }) => {
    const { useState, useEffect, useMemo, useRef } = React;
    const [query, setQuery] = useState('');
    const [customRevision, setCustomRevision] = useState(0);
    const [uploading, setUploading] = useState(false);
    const [uploadError, setUploadError] = useState('');
    const [deleting, setDeleting] = useState('');
    const inputRef = useRef(null);
    const custom = window.CustomIcons || null;
    const catalog = window.IconCatalog;

    useEffect(() => { if (open) { setQuery(''); setUploadError(''); } }, [open]);
    useEffect(() => {
        if (!open) return undefined;
        const timer = setTimeout(() => { if (inputRef.current) inputRef.current.focus(); }, 40);
        const onKey = (event) => { if (event.key === 'Escape' && onClose) onClose(); };
        document.addEventListener('keydown', onKey);
        return () => { clearTimeout(timer); document.removeEventListener('keydown', onKey); };
    }, [open, onClose]);
    useEffect(() => {
        if (!open || !custom) return undefined;
        const unsubscribe = custom.subscribe(() => setCustomRevision(revision => revision + 1));
        custom.load();
        return unsubscribe;
    }, [open, custom]);

    const items = useMemo(() => (catalog ? catalog.search(query) : []), [query, catalog]);
    const normalizedQuery = String(query || '').toLowerCase().trim();
    const customItems = custom && custom.pickerItems ? custom.pickerItems().filter(item => {
        if (!normalizedQuery) return true;
        return `${item.name} ${item.label} ${item.keywords}`.toLowerCase().includes(normalizedQuery);
    }) : [];
    // customRevision در dependencies باعث می‌شود بعد از load/upload/delete همین پنجره تازه شود.
    const allItems = useMemo(() => items.concat(customItems), [items, customItems, customRevision]);
    const grouped = normalizedQuery === '';
    if (!open || !catalog) return null;

    const selectItem = (item) => { if (onSelect) onSelect(item.name); };
    const renderItem = (item) => {
        const selected = item.name === current;
        return (
            <button
                key={item.name}
                type="button"
                data-icon-option={item.name}
                title={`${item.name} — ${item.keywords}`}
                onClick={() => selectItem(item)}
                className={`flex flex-col items-center justify-center gap-1 py-2 rounded-xl border transition ${selected
                    ? 'bg-nexus-primary/25 border-nexus-primary text-white shadow-lg'
                    : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10 hover:text-white'}`}
            >
                <window.IconSvg name={item.name} className="w-5 h-5" />
                <span className="text-[9px] leading-none truncate w-full text-center px-0.5">
                    {item.keywords.split(' ')[0]}
                </span>
            </button>
        );
    };

    const renderCustomItem = (item) => {
        const selected = item.name === current;
        return (
            <div key={item.name} className="relative">
                <button
                    type="button"
                    data-icon-option={item.name}
                    data-custom-icon-option={item.id}
                    title={`${item.label} — آیکون سفارشی SVG`}
                    onClick={() => selectItem(item)}
                    className={`w-full flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-xl border transition ${selected
                        ? 'bg-nexus-primary/25 border-nexus-primary text-white shadow-lg'
                        : 'bg-white/5 border-white/10 text-gray-300 hover:bg-white/10 hover:text-white'}`}
                >
                    <window.IconSvg name={item.name} className="w-5 h-5" />
                    <span className="text-[9px] leading-none truncate w-full text-center px-0.5">{item.label}</span>
                </button>
                {canManage && (
                    <button
                        type="button"
                        data-icon-delete={item.id}
                        aria-label={`حذف آیکون ${item.label}`}
                        title="حذف آیکون سفارشی"
                        disabled={deleting === item.id}
                        onClick={() => deleteCustom(item)}
                        className="absolute top-0.5 left-0.5 px-1.5 py-0.5 rounded-md bg-red-500/20 text-red-300 hover:bg-red-500/40 text-xs disabled:opacity-40"
                    >×</button>
                )}
            </div>
        );
    };

    const uploadCustom = async (event) => {
        const file = event.target.files && event.target.files[0];
        event.target.value = '';
        if (!file || !custom) return;
        setUploading(true);
        setUploadError('');
        const result = await custom.upload(file);
        setUploading(false);
        if (result.ok && result.data && result.data.icon) {
            setCustomRevision(revision => revision + 1);
            if (onSelect) onSelect(result.data.icon.name);
        } else {
            setUploadError((result.data && (result.data.error || result.data.message)) || 'آپلود SVG انجام نشد.');
        }
    };

    async function deleteCustom(item) {
        if (!custom || !canManage) return;
        if (item.name === current) {
            setUploadError('ابتدا آیکون دیگری را برای این تنظیمات انتخاب کنید؛ سپس حذف را انجام دهید.');
            return;
        }
        if (typeof window.confirm === 'function' && !window.confirm(`آیکون «${item.label}» حذف شود؟`)) return;
        setDeleting(item.id);
        setUploadError('');
        const result = await custom.remove(item.id);
        setDeleting('');
        if (!result.ok) setUploadError((result.data && (result.data.error || result.data.message)) || 'حذف آیکون ممکن نشد.');
        else setCustomRevision(revision => revision + 1);
    }

    return (
        <div
            data-icon-picker
            className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
            onClick={onClose}
        >
            <div
                className="glass-panel w-full max-w-3xl max-h-[88vh] flex flex-col rounded-2xl border border-white/10 shadow-2xl overflow-hidden"
                onClick={(event) => event.stopPropagation()}
            >
                <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-white/10 bg-white/[0.02]">
                    <div>
                        <h3 className="text-base font-bold text-white flex items-center gap-2">
                            <window.IconSvg name={current || 'box'} className="w-5 h-5 text-nexus-accent" />
                            {title}
                        </h3>
                        {hint && <p className="text-[11px] text-gray-400 mt-1">{hint}</p>}
                    </div>
                    <button type="button" onClick={onClose} aria-label="بستن پنجرهٔ انتخاب آیکون" className="text-gray-400 hover:text-white text-lg leading-none px-2">×</button>
                </div>

                <div className="px-5 py-3 border-b border-white/10 space-y-2">
                    <input
                        ref={inputRef}
                        data-icon-search
                        className="nexus-input w-full px-3 py-2 text-sm"
                        placeholder="جستجو: مثلاً مقاومت، ولتاژ، وزن، بسته، قفل…"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                    />
                    {canManage && (
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-gray-400">
                            <label className="cursor-pointer px-3 py-1.5 rounded-lg bg-nexus-primary/20 border border-nexus-primary/40 text-nexus-accent hover:bg-nexus-primary/30">
                                {uploading ? 'در حال پاک‌سازی و آپلود…' : 'افزودن SVG شخصی'}
                                <input
                                    type="file"
                                    accept=".svg,image/svg+xml"
                                    data-icon-upload
                                    className="hidden"
                                    disabled={uploading}
                                    onChange={uploadCustom}
                                />
                            </label>
                            <span>حداکثر ۱۲۸ کیلوبایت؛ اسکریپت و لینک خارجی حذف می‌شود.</span>
                        </div>
                    )}
                    {uploadError && <p role="alert" className="text-[11px] text-red-300">{uploadError}</p>}
                    <div className="flex items-center justify-between text-[11px] text-gray-400">
                        <span>{allItems.length} آیکون از {catalog.total + customItems.length}</span>
                        <span>آیکون فعلی: <span className="font-mono text-nexus-accent">{current || '—'}</span></span>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto custom-scroll px-5 py-4">
                    {allItems.length === 0 && (
                        <p className="text-sm text-gray-400 text-center py-10">آیکونی با این عبارت پیدا نشد؛ واژهٔ دیگری بنویسید.</p>
                    )}
                    {grouped ? (
                        <div>
                            {customItems.length > 0 && (
                                <div data-icon-group="آیکون‌های سفارشی" className="mb-4">
                                    <p className="flex items-center gap-2 text-[11px] font-bold text-gray-400 mb-2">
                                        <span className="h-px flex-1 bg-white/10"></span>
                                        <span>آیکون‌های سفارشی</span>
                                        <span className="h-px flex-1 bg-white/10"></span>
                                    </p>
                                    <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
                                        {customItems.map(renderCustomItem)}
                                    </div>
                                </div>
                            )}
                            {catalog.GROUPS.map(group => (
                                <div key={group.title} data-icon-group={group.title} className="mb-4">
                                    <p className="flex items-center gap-2 text-[11px] font-bold text-gray-400 mb-2">
                                        <span className="h-px flex-1 bg-white/10"></span>
                                        <span>{group.title}</span>
                                        <span className="h-px flex-1 bg-white/10"></span>
                                    </p>
                                    <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
                                        {group.items.map(([name, keywords]) => renderItem({ name, keywords, group: group.title }))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
                            {allItems.map(item => item.custom ? renderCustomItem(item) : renderItem(item))}
                        </div>
                    )}
                </div>

                <div className="px-5 py-3 border-t border-white/10 bg-white/[0.02] flex items-center justify-between gap-3">
                    <p className="text-[11px] text-gray-400">انتخاب هر آیکون همان لحظه اعمال می‌شود؛ برای ثبت دائمی، دکمهٔ «ذخیرهٔ تنظیمات» این صفحه را بزنید.</p>
                    <button type="button" onClick={onClose} className="shrink-0 px-4 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 text-xs font-bold">بستن</button>
                </div>
            </div>
        </div>
    );
};
