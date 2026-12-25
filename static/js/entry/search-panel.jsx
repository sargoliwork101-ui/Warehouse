// نسخه: 0.131
// رابط مستقل ساخت شرط‌های جستجو، بدون تغییر فیلترهای قبلی
(function () {
    const fields = [
        ['name', 'نام قطعه'], ['code', 'کد قطعه'], ['category', 'دسته'],
        ['package', 'بسته‌بندی'], ['specs', 'مشخصات فنی'],
        ['location', 'محل نگهداری'], ['vendor', 'فروشنده'], ['description', 'توضیحات']
    ];
    function EntrySearchPanel({tokens, setTokens, error, oldFiltersActive, partCount = null, categoryOptions = []}) {
        const [field, setField] = React.useState('name');
        const [value, setValue] = React.useState('');
        const [editing, setEditing] = React.useState(null);
        // مورد ۱: ارتفاع واقعی پنل به متغیر CSS داده می‌شود تا هدر لیست زیر پنل ثابت بچسبد
        const panelRef = React.useRef(null);
        React.useEffect(() => {
            const el = panelRef.current;
            if (!el) return undefined;
            const apply = () => {
                const host = el.closest('.glass-panel');
                if (host) host.style.setProperty('--entry-search-h', el.offsetHeight + 'px');
            };
            apply();
            if (window.ResizeObserver) {
                const observer = new ResizeObserver(apply);
                observer.observe(el);
                return () => observer.disconnect();
            }
            window.addEventListener('resize', apply);
            return () => window.removeEventListener('resize', apply);
        });
        const label = key => (fields.find(item => item[0] === key) || [key, key])[1];
        const append = token => setTokens(previous => {
            const last = previous[previous.length - 1];
            const needsAnd = last && (last.type === 'condition' || last.type === ')') && (token.type === 'condition' || token.type === '(');
            return [...previous, ...(needsAnd ? [{type: 'AND'}] : []), token];
        });
        const addCondition = () => {
            if (!value.trim()) return;
            const token = {type: 'condition', field, value: value.trim()};
            if (editing !== null) {
                setTokens(previous => previous.map((item, index) => index === editing ? token : item));
                setEditing(null);
            } else append(token);
            setValue('');
        };
        const remove = index => {
            setTokens(previous => {
                const skip = new Set([index]);
                if (previous[index].type === 'condition') {
                    const isOperator = item => item && (item.type === 'AND' || item.type === 'OR');
                    if (isOperator(previous[index - 1])) skip.add(index - 1);
                    else if (isOperator(previous[index + 1])) skip.add(index + 1);
                }
                return previous.filter((_, i) => !skip.has(i));
            });
            setEditing(null);
            setValue('');
        };
        const clear = () => { setTokens([]); setValue(''); setEditing(null); };
        return (
            <section ref={panelRef} className="entry-search-panel" aria-label="جستجوی قطعات">
                <div className="entry-search-heading"><strong>جستجوی قطعه{partCount !== null ? ` (${partCount})` : ''}</strong></div>
                <div className="entry-search-inputs">
                    <select aria-label="نوع شرط جستجو" value={field} onChange={e => setField(e.target.value)}>
                        {fields.map(([key, text]) => <option value={key} key={key}>{text}</option>)}
                    </select>
                    {/* مورد ۲ و ۳: پاک‌کن و افزودنِ سبز داخل خود کادرِ ورودی (ردیف کم‌شلوغ‌تر) */}
                    <div className="entry-search-field">
                        {field === 'category' && categoryOptions.length > 0 ? (
                            <select aria-label="مقدار دسته" value={value} onChange={e => setValue(e.target.value)}>
                                <option value="">دسته را انتخاب کنید</option>
                                {categoryOptions.map(category => <option key={category} value={category}>{category}</option>)}
                            </select>
                        ) : (
                            <input aria-label="عبارت جستجو" placeholder="عبارت جستجو را وارد کنید" value={value} onChange={e => setValue(e.target.value)} onKeyDown={e => {if (e.key === 'Enter') {e.preventDefault(); addCondition();}}} />
                        )}
                        <button type="button" className="entry-search-add" onClick={addCondition} title={editing !== null ? 'ذخیره شرط' : 'افزودن شرط'} aria-label={editing !== null ? 'ذخیره شرط' : 'افزودن شرط'}>{editing !== null ? '✓' : '+'}</button>
                        <button type="button" className="entry-search-clear" onClick={clear} title="پاک کردن جستجو" aria-label="پاک کردن جستجو">×</button>
                    </div>
                    {editing !== null && <button type="button" onClick={() => {setEditing(null); setValue('');}}>انصراف</button>}
                    <button type="button" title="باز کردن پرانتز" aria-label="باز کردن پرانتز" onClick={() => append({type:'('})}>(</button>
                    <button type="button" title="بستن پرانتز" aria-label="بستن پرانتز" onClick={() => append({type:')'})}>)</button>
                </div>
                <div className="entry-search-actions">
                    <span>روی AND یا OR کلیک کنید تا تغییر کند. شرط‌ها به ترتیب نمایش بررسی می‌شوند؛ پرانتز اولویت دارد.</span>
                </div>
                {tokens.length > 0 && <div className="entry-search-expression" aria-label="شرط‌های جستجو">
                    {tokens.map((token, index) => token.type === 'condition' ?
                        <span className="entry-search-token" key={index}>
                            <button type="button" onClick={() => {setField(token.field); setValue(token.value); setEditing(index);}} title="ویرایش شرط">{label(token.field)}: {token.value}</button>
                            <button type="button" aria-label={'حذف شرط ' + label(token.field)} onClick={() => remove(index)}>×</button>
                        </span> : token.type === 'AND' || token.type === 'OR' ?
                        <button type="button" className="entry-search-operator" key={index} onClick={() => setTokens(previous => previous.map((v, i) => i === index ? {type: v.type === 'AND' ? 'OR' : 'AND'} : v))}>{token.type}</button> :
                        <button type="button" className="entry-search-paren" key={index} title="حذف پرانتز" onClick={() => remove(index)}>{token.type} ×</button>
                    )}
                </div>}
                {error && <div className="entry-search-error" role="alert">{error}</div>}
                {oldFiltersActive && <div className="entry-search-hint">فیلترهای قدیمی نیز فعال‌اند و نتیجه را محدود می‌کنند؛ در نوار فیلترها می‌توانید آن‌ها را پاک کنید.</div>}
            </section>
        );
    }
    window.EntrySearchPanel = EntrySearchPanel;
})();
