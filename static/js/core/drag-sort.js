// ====================================================================================================
// نسخه: 0.2.08
// فایل: core/drag-sort.js
//
// توضیحات کلی ماژول:
// یک ماژول مشترک «کشیدن و جابه‌جا کردن» (drag & drop) برای همهٔ فهرست‌های برنامه.
// تا ۰.۱۹۵ هر فهرست هندلر خودش را داشت و کاربر نمی‌فهمید قلمِ کشیده‌شده کجا می‌نشیند؛
// این ماژول همان تجربهٔ نرم‌افزارهای روز را می‌دهد:
//   • جابه‌جایی زنده: با رسیدن نشانگر به هر قلم، فهرست همان‌جا بازچینی می‌شود، پس قلمِ
//     کشیده‌شده فوراً در «جای واقعی خودش» می‌نشیند و بقیه کنار می‌روند.
//   • قلمِ کشیده‌شده به شکل جای‌خالی خط‌چین (outline) دیده می‌شود؛ جای فرود کاملاً روشن است.
//   • در فهرست افقی (چیپ‌های آدرس) و عمودی (ردیف‌ها) هر دو درست کار می‌کند.
//
// ۰.۲۰۳ — چرا موتور از drag بومی مرورگر به Pointer Events تغییر کرد؟
//   ردیف‌های BOM داخل جدول (`<tr>`) هستند و کروم روی `<tr>` هرگز درگ بومی را شروع
//   نمی‌کند (حتی با draggable="true")؛ نتیجه: در BOM پروژه هیچ ردیفی جابه‌جا نمی‌شد.
//   حالا کشیدن با pointerdown/pointermove/pointerup انجام می‌شود که برای هر عنصری —
//   ردیف جدول، کارت یا چیپ — یکسان کار می‌کند و به پشتیبانی مرورگر وابسته نیست.
//   کلیک روی دکمه/ورودی/لینک داخل قلم، به‌عنوان کشیدن شناخته نمی‌شود.
// خروجی: `window.DragSort` با `moveItem` (تابع خالص بازچینی) و `useSortable` (هوک).
// ====================================================================================================

window.DragSort = (() => {
    const STYLE_ID = 'drag-sort-styles';
    const React_ = window.React || {};
    const useRef = React_.useRef;
    const useState = React_.useState;
    // useEffect در آرگومان‌های تست همیشه موجود نیست؛ جایگزین بی‌خطر لازم است
    const useEffect_ = typeof React_.useEffect === 'function' ? React_.useEffect : (() => {});

    // المان‌هایی که کشیدن از رویشان نباید فهرست را جابه‌جا کند (کلیک و تایپ باید سالم بماند)
    const INTERACTIVE_SELECTOR = 'input, textarea, select, button, a, label, [contenteditable="true"], [data-no-drag]';
    // آستانهٔ حرکت: تا وقتی نشانگر چند پیکسل جابه‌جا نشده، کاربر در حال «کلیک» است نه «کشیدن»
    const MOVE_THRESHOLD = 5;

    // استایل یک‌بار به صفحه اضافه می‌شود (بدون فایل CSS جدا و بدون اینترنت)
    const ensureStyles = () => {
        if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
        const style = document.createElement('style');
        style.id = STYLE_ID;
        style.textContent = [
            '.drag-sort-item { touch-action: manipulation; -webkit-user-drag: none; }',
            '.drag-sort-item.drag-sort-dragging {',
            '  opacity: .55;',
            '  background: rgba(34, 211, 238, .14) !important;',
            '  outline: 2px dashed rgba(34, 211, 238, .95);',
            '  outline-offset: 1px;',
            '  box-shadow: 0 10px 25px -10px rgba(34, 211, 238, .8);',
            '  cursor: grabbing !important;',
            '}',
            '.drag-sort-item.drag-sort-over:not(.drag-sort-dragging) {',
            '  outline: 1px solid rgba(34, 211, 238, .45);',
            '  outline-offset: 1px;',
            '}',
            '.drag-sort-list.drag-sort-active .drag-sort-item { transition: background-color .12s ease, outline-color .12s ease; }',
            'body.drag-sort-body { cursor: grabbing !important; user-select: none; }',
        ].join('\n');
        document.head.appendChild(style);
    };

    // بازچینی خالص یک فهرست: قلمِ from برداشته و در جای to گذاشته می‌شود
    const moveItem = (list, from, to) => {
        const source = Array.isArray(list) ? list : [];
        if (!Number.isInteger(from) || !Number.isInteger(to)) return source;
        if (from === to || from < 0 || to < 0 || from >= source.length || to >= source.length) return source;
        const next = source.slice();
        const moved = next.splice(from, 1)[0];
        next.splice(to, 0, moved);
        return next;
    };

    const isRtl = () => {
        if (typeof document === 'undefined') return true;
        const dir = document.documentElement.dir || (document.body && document.body.dir) || '';
        return dir.toLowerCase() !== 'ltr';
    };

    // آیا نشانگر از وسط قلمِ زیر خود گذشته است؟ (برای مصرف‌کننده‌های قدیمی و تست‌ها)
    const passedMiddle = (event, element) => {
        if (!event || !element || !element.getBoundingClientRect) return true;
        const rect = element.getBoundingClientRect();
        if (!rect.width || !rect.height) return true;
        if (rect.width >= rect.height) {
            const middle = rect.left + rect.width / 2;
            return isRtl() ? event.clientX <= middle : event.clientX >= middle;
        }
        return event.clientY >= rect.top + rect.height / 2;
    };

    // قلمی که نشانگر روی آن است (با شناسهٔ داده‌ای هر قلم پیدا می‌شود)
    const indexAtPoint = (x, y) => {
        if (typeof document === 'undefined' || !document.elementFromPoint) return -1;
        const element = document.elementFromPoint(x, y);
        const item = element && element.closest ? element.closest('[data-drag-index]') : null;
        if (!item) return -1;
        const value = Number(item.getAttribute('data-drag-index'));
        return Number.isInteger(value) ? value : -1;
    };

    const useSortable = ({ onMove, onEnd } = {}) => {
        const session = useRef(null);      // { index, x, y, active }
        const callbacks = useRef({});      // آخرین نسخهٔ onMove/onEnd تا لیسنرها کهنه نشوند
        const draggingRef = useRef(-1);    // وضعیت همگام، چون state در همان لحظه به‌روز نمی‌شود
        const overRef = useRef(-1);
        const dragging = useState(-1);
        const over = useState(-1);
        const draggingIndex = dragging[0];
        const setDragging = dragging[1];
        const overIndex = over[0];
        const setOver = over[1];

        // در هر رندر، تازه‌ترین توابع مصرف‌کننده نگه داشته می‌شوند
        callbacks.current = { onMove, onEnd };

        const setDraggingIndex = (index) => {
            if (draggingRef.current === index) return;
            draggingRef.current = index;
            setDragging(index);
        };

        const setOverIndex = (index) => {
            if (overRef.current === index) return;
            overRef.current = index;
            setOver(index);
        };

        const finish = () => {
            const current = session.current;
            session.current = null;
            const changed = Boolean(current && current.moved);
            setDraggingIndex(-1);
            setOverIndex(-1);
            if (typeof document !== 'undefined' && document.body) document.body.classList.remove('drag-sort-body');
            if (changed && typeof callbacks.current.onEnd === 'function') callbacks.current.onEnd();
        };

        const begin = (event, index) => {
            if (!event || event.button !== 0 || event.isPrimary === false) return;
            // کشیدن با انگشت روی موبایل با اسکرول قاطی می‌شود؛ این برنامه دسکتاپ است
            if (event.pointerType === 'touch') return;
            const target = event.target;
            if (target && target.closest && target.closest(INTERACTIVE_SELECTOR)) return;
            session.current = { index, x: event.clientX, y: event.clientY, active: false, moved: false };
        };

        const move = (event) => {
            const current = session.current;
            if (!current) return;
            if (!current.active) {
                const distance = Math.abs(event.clientX - current.x) + Math.abs(event.clientY - current.y);
                if (distance < MOVE_THRESHOLD) return;
                current.active = true;
                ensureStyles();
                if (typeof document !== 'undefined' && document.body) document.body.classList.add('drag-sort-body');
                setDraggingIndex(current.index);
                setOverIndex(current.index);
            }
            // جلوگیری از انتخاب متن و درگ بومی مرورگر در طول کشیدن
            if (event.cancelable) event.preventDefault();
            const target = indexAtPoint(event.clientX, event.clientY);
            if (target < 0) return;
            setOverIndex(target);
            if (target === current.index) return;
            if (typeof callbacks.current.onMove === 'function') callbacks.current.onMove(current.index, target);
            current.index = target;
            current.moved = true;
            setDraggingIndex(target);
        };

        const up = () => finish();

        // لیسنرها یک‌بار و در سطح صفحه نصب می‌شوند تا کشیدن حتی بیرون از قلم هم ادامه یابد
        // (اگر نسخهٔ React تابع useEffect نداشته باشد، کشیدن بی‌صدا غیرفعال می‌ماند و برنامه نمی‌شکند)
        useEffect_(() => {
            if (typeof document === 'undefined') return undefined;
            document.addEventListener('pointermove', move, { passive: false });
            document.addEventListener('pointerup', up);
            document.addEventListener('pointercancel', up);
            return () => {
                document.removeEventListener('pointermove', move);
                document.removeEventListener('pointerup', up);
                document.removeEventListener('pointercancel', up);
            };
        }, []);

        // پراپ‌های هر قلم؛ baseClass همان کلاس ظاهری قبلی همان فهرست است
        const props = (index, baseClass = '') => ({
            'data-drag-index': index,
            draggable: false,
            onPointerDown: (event) => begin(event, index),
            // درگ بومی مرورگر غیرفعال است؛ موتور این ماژول pointer events را می‌خواند
            onDragStart: (event) => event.preventDefault(),
            className: [
                'drag-sort-item',
                baseClass,
                draggingIndex === index ? 'drag-sort-dragging' : '',
                overIndex === index && draggingIndex !== index ? 'drag-sort-over' : '',
            ].filter(Boolean).join(' ').trim(),
        });

        const listClassName = (baseClass = '') => [
            'drag-sort-list',
            draggingIndex >= 0 ? 'drag-sort-active' : '',
            baseClass,
        ].filter(Boolean).join(' ').trim();

        return {
            props,
            listClassName,
            draggingIndex,
            overIndex,
            isDragging: draggingIndex >= 0,
        };
    };

    return { moveItem, useSortable, ensureStyles, isRtl, passedMiddle };
})();
