import { useState } from 'react';
import { ArrowRight, Send } from 'lucide-react';
import { strings } from '../lib/i18n';
import { Screen, StepHeading, GoldButton, GhostButton, Label } from '../components/ui';
import { textDir } from '../lib/textDir';
import { teamWhatsappLink } from '../lib/teamLink';

const PREVIEW = import.meta.env.VITE_PREVIEW === '1';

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

    // Preview has no server: the details reach the team only through WhatsApp,
    // so the confirm button opens WhatsApp with everything filled in.
    const waLink = teamWhatsappLink(state);
    const confirmByWhatsapp = (e) => {
        if (!ready) { e.preventDefault(); return; }
        if (!/^\s*(\+|00)/.test(c.phone)) { e.preventDefault(); setError(S.phoneNeedsCode); return; }
        setError('');
        onConfirm().catch(() => {});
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
                    <input className="lux-input text-xl" dir="ltr" inputMode="tel" value={c.phone} onChange={e => { setContact('phone', e.target.value); setError(''); }} autoComplete="tel" placeholder="+966 5x xxx xxxx" maxLength={30} />
                    {!PREVIEW && <p className="mt-2 text-xs text-smoke">{S.phoneHint}</p>}
                </div>
                <div>
                    <Label optional optionalText={S.optional}>{S.email}</Label>
                    <input className="lux-input text-xl" dir="ltr" type="email" value={c.email} onChange={e => setContact('email', e.target.value)} autoComplete="email" maxLength={120} />
                </div>
                {PREVIEW && <p className="rounded-xl border border-gold-300/30 bg-gold-300/[0.06] px-4 py-3 text-sm leading-relaxed text-gold-100">{S.pressSendNote}</p>}
                {error && <p className="text-sm text-[#e8a598]">{error}</p>}
                <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
                    <GhostButton type="button" onClick={onBack} disabled={busy} className="w-full sm:w-auto"><ArrowRight size={17} className="ltr:rotate-180" /> {S.back}</GhostButton>
                    {PREVIEW
                        ? <GoldButton href={waLink} target="_blank" rel="noopener noreferrer" onClick={confirmByWhatsapp}
                            aria-disabled={!ready} className={`w-full whitespace-nowrap sm:w-auto ${!ready ? 'pointer-events-none opacity-50' : ''}`}><Send size={17} className="rtl-flip" /> {S.confirmWhatsapp}</GoldButton>
                        : <GoldButton type="submit" loading={busy} disabled={!ready || busy} className="w-full whitespace-nowrap sm:w-auto">{!busy && <Send size={17} className="rtl-flip" />} {busy ? S.saving : S.confirm}</GoldButton>}
                </div>
            </form>
        </Screen>
    );
};

export default Approve;
