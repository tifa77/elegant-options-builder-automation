import { useState } from 'react';
import { ArrowRight, Send } from 'lucide-react';
import { strings } from '../lib/i18n';
import { Screen, StepHeading, GoldButton, GhostButton, Label } from '../components/ui';
import { textDir } from '../lib/textDir';

const Approve = ({ lang, state, setContact, onBack, onConfirm }) => {
    const S = strings(lang);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const c = state.contact;
    const phoneOk = c.phone.replace(/\D/g, '').length >= 7;
    const ready = c.name.trim() && phoneOk;

    const submit = async (e) => {
        e.preventDefault();
        if (!ready || busy) return;
        // The result is sent to this number on WhatsApp, so it needs the country code.
        if (!/^\s*(\+|00)/.test(c.phone)) { setError(S.phoneNeedsCode); return; }
        setBusy(true);
        setError('');
        try { await onConfirm(); } catch { setError(S.saveFailed); setBusy(false); }
    };

    return (
        <Screen className="mx-auto max-w-2xl">
            <StepHeading index={4} total={4} eyebrow={S.steps[3]} title={S.approveTitle} body={S.approveBody} lang={lang} />
            <form onSubmit={submit} className="glass space-y-8 rounded-[1.75rem] p-7 md:p-10">
                <div>
                    <Label>{S.name}</Label>
                    <input className="lux-input text-xl" dir={textDir(c.name)} value={c.name} onChange={e => setContact('name', e.target.value)} autoComplete="name" maxLength={80} autoFocus />
                </div>
                <div>
                    <Label>{S.phone}</Label>
                    <input className="lux-input text-xl" dir="ltr" inputMode="tel" value={c.phone} onChange={e => setContact('phone', e.target.value)} autoComplete="tel" placeholder="+966 5x xxx xxxx" maxLength={30} />
                    <p className="mt-2 text-xs text-smoke">{S.phoneHint}</p>
                </div>
                <div>
                    <Label optional optionalText={S.optional}>{S.email}</Label>
                    <input className="lux-input text-xl" dir="ltr" type="email" value={c.email} onChange={e => setContact('email', e.target.value)} autoComplete="email" maxLength={120} />
                </div>
                {error && <p className="text-sm text-[#e8a598]">{error}</p>}
                <div className="flex items-center justify-between gap-3 pt-2">
                    <GhostButton type="button" onClick={onBack} disabled={busy}><ArrowRight size={17} className="ltr:rotate-180" /> {S.back}</GhostButton>
                    <GoldButton type="submit" loading={busy} disabled={!ready || busy}>{!busy && <Send size={17} className="rtl-flip" />} {busy ? S.saving : S.confirm}</GoldButton>
                </div>
            </form>
        </Screen>
    );
};

export default Approve;
