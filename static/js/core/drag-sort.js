// ====================================================================================================
// نسخه: 0.201
// فایل: core/drag-sort.js
//
// توضیحات کلی ماژول:
// یک ماژول مشترک «کشیدن و جابه‌جا کردن» (drag & drop) برای همهٔ فهرست‌های برنامه.
// تا ۰.۱۹۵ هر فهرست هندلر خودش را داشت و کاربر نمی‌فهمید قلمِ کشیده‌شده کجا می‌نشیند؛
// این ماژول همان تجربهٔ نرم‌افزارهای روز را می‌دهد:
//   • جابه‌جایی زنده: با عبور از وسط هر قلم، فهرست همان‌جا بازچینی می‌شود، پس قلمِ
//     کشیده‌شده فوراً در «جای واقعی خودش» می‌نشیند و بقیه کنار می‌روند.
//   • قلمِ کشیده‌شده به شکل جای‌خالی خط‌چین (outline) دیده می‌شود و خودِ مرورگر
//     تصویر محوِ آن را زیر نشانگر می‌برد؛ جای فرود کاملاً روشن است.
//   • در فهرست افقی (چیپ‌های آدرس) محور و جهت راست‌به‌چپ در نظر گرفته می‌شود و در
//     فهرست عمودی (ردیف‌ها) محور عمودی؛ پس هر جا درست کار می‌کند.
// خروجی: `window.DragSort` با `moveItem` (تابع خالص بازچینی) و `useSortable` (هوک).
// ====================================================================================================

window.DragSort = (() => {
    const STYLE_ID = 'drag-sort-styles';
    const React_ = window.React || {};
    const useRef = React_.useRef;
    const useState = React_.useState;

    // استایل یک‌بار به صفحه اضافه می‌شود (بدون فایل CSS جدا و بدون اینترنت)
    const ensureStyles = () => {
        if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
        const style = document.createElement('style');
        style.id = STYLE_ID;
        style.textContent = [
            '.drag-sort-item { touch-action: manipulation; }',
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

    // آیا نشانگر از وسط قلمِ زیر خود گذشته است؟ (تا جابه‌جایی‌ها «لرزان» نشوند)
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

    const useSortable = ({ onMove, onEnd } = {}) => {
        const from = useRef(-1);
        const moved = useRef(false);   // آیا در این کشیدن، فهرست واقعاً بازچینی شد؟
        const dragging = useState(-1);
        const over = useState(-1);
        const draggingIndex = dragging[0];
        const setDragging = dragging[1];
        const overIndex = over[0];
        const setOver = over[1];

        const start = (event, index) => {
            ensureStyles();
            from.current = index;
            moved.current = false;
            setDragging(index);
            setOver(index);
            if (event && event.dataTransfer) {
                event.dataTransfer.effectAllowed = 'move';
                try {
                    event.dataTransfer.setData('text/plain', String(index));
                } catch (error) {
                    // بعضی مرورگرها setData را در درگ محدود می‌کنند؛ جابه‌جایی به آن وابسته نیست.
                }
            }
        };

        const enter = (event, index) => {
            if (!event) return;
            event.preventDefault();
            if (from.current < 0) return;
            setOver(index);
            if (index === from.current) return;
            if (!passedMiddle(event, event.currentTarget)) return;
            if (typeof onMove === 'function') onMove(from.current, index);
            from.current = index;
            moved.current = true;
            // جای‌خالی خط‌چین باید با قلمِ جابه‌جاشده حرکت کند، نه در جای اولش بماند
            setDragging(index);
        };

        const end = () => {
            const changed = moved.current;
            from.current = -1;
            moved.current = false;
            setDragging(-1);
            setOver(-1);
            if (changed && typeof onEnd === 'function') onEnd();
        };

        // پراپ‌های هر قلم؛ baseClass همان کلاس ظاهری قبلی همان فهرست است
        const props = (index, baseClass = '') => ({
            draggable: true,
            onDragStart: (event) => start(event, index),
            // جابه‌جایی فقط روی dragOver انجام می‌شود؛ مرورگر هم dragenter و هم dragover
            // می‌فرستد و اگر هر دو جابه‌جا کنند، قلم دو خانه می‌پرد.
            onDragEnter: (event) => event.preventDefault(),
            onDragOver: (event) => enter(event, index),
            onDrop: (event) => { event.preventDefault(); end(); },
            onDragEnd: end,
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
