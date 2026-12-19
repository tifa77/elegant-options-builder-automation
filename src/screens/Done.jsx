import { motion } from 'framer-motion';
import { Check, ExternalLink, MessageCircle, Plus } from 'lucide-react';
import { strings } from '../lib/i18n';
import ExportPanel from '../components/ExportPanel';
import { Screen, GoldButton, GhostButton, Ornament } from '../components/ui';

import { teamWhatsappLink } from '../lib/teamLink';

const Done = ({ lang, state, onNew }) => {
    const S = strings(lang);
    const slug = state.saved?.slug || '';
    const ref = slug ? `EO-${slug.split('-').pop().toUpperCase()}` : '';
    const record = { ...state, slug };
    const sent = state.saved?.whatsapp?.client;
    const waNote = { sent: S.waSent, failed: S.waFailed, invalid: S.waFailed, preview: S.notSentYet }[sent];
    const resultUrl = slug ? (import.meta.env.VITE_PREVIEW === '1' ? `#j=${slug}` : `${import.meta.env.BASE_URL}j/${slug}`) : '';
    const wa = teamWhatsappLink(state, ref);

    return (
        <Screen className="mx-auto max-w-3xl text-center">
            <div className="relative mx-auto mb-10 flex h-36 w-36 items-center justify-center">
                <motion.div initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
                    className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(201,163,94,.4),transparent_65%)] blur-xl" />
                <motion.svg viewBox="0 0 120 120" className="absolute inset-0" initial="a" animate="b">
                    <motion.circle cx="60" cy="60" r="56" fill="none" stroke="#DCBF85" strokeWidth="1"
                        variants={{ a: { pathLength: 0 }, b: { pathLength: 1 } }} transition={{ duration: 1.4, ease: 'easeInOut' }} />
                    <circle cx="60" cy="60" r="48" fill="none" stroke="rgba(233,211,160,.2)" strokeWidth=".6" strokeDasharray="2 5" />
                </motion.svg>
                <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.7, type: 'spring', stiffness: 200, damping: 14 }}
                    className="btn-gold flex h-16 w-16 items-center justify-center rounded-full">
                    <Check size={30} strokeWidth={2.4} />
                </motion.span>
            </div>

            <h1 className={`gold-text font-display text-5xl md:text-6xl ${lang === 'en' ? 'font-serif font-medium' : ''}`}>{S.doneTitle}</h1>
            <p className="mx-auto mt-5 max-w-xl text-lg leading-loose text-mist">{sent === 'preview' ? S.doneBodyWhatsapp(state.company) : S.doneBody(state.company)}</p>
            {ref && (
                <p className="mt-5 text-sm text-smoke">
                    {S.reference}: <span dir="ltr" className="font-serif text-base tracking-[0.2em] text-gold-200">{ref}</span>
                </p>
            )}

            {waNote && (
                <p className={`mx-auto mt-6 flex max-w-xl items-center justify-center gap-2 text-sm ${sent === 'preview' ? 'rounded-xl border border-gold-300/30 bg-gold-300/[0.06] px-4 py-3 text-start leading-relaxed text-gold-100' : sent === 'sent' ? 'text-gold-100' : 'text-mist'}`}>
                    <MessageCircle size={16} className="shrink-0 text-gold-300" /> {waNote}
                </p>
            )}

            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <GoldButton href={wa} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} /> {S.notifyTeam}</GoldButton>
                {resultUrl && <GhostButton href={resultUrl} target="_blank" rel="noopener noreferrer"><ExternalLink size={17} /> {S.viewResult}</GhostButton>}
                <GhostButton onClick={onNew}><Plus size={17} /> {S.newDesign}</GhostButton>
            </div>

            <Ornament className="my-14 justify-center" />

            <div className="text-start">
                <h2 className="font-display text-2xl text-ivory">{S.exportsTitle}</h2>
                <p className="mb-6 mt-1 text-sm text-mist">{S.exportsBody}</p>
                <ExportPanel record={record} language={lang} />
            </div>
        </Screen>
    );
};

export default Done;
