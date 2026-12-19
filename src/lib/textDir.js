// Direction for a free-text field: follows the first strong letter typed
// (Arabic → right-to-left, Latin → left-to-right). An empty field follows the
// page language, so its placeholder sits on the correct side.
const RTL = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/;
const LTR = /[A-Za-z\u00C0-\u024F]/;

export const textDir = (value) => {
    for (const ch of String(value || '')) {
        if (RTL.test(ch)) return 'rtl';
        if (LTR.test(ch)) return 'ltr';
    }
    return typeof document !== 'undefined' && document.documentElement.dir === 'ltr' ? 'ltr' : 'rtl';
};
