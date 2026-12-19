import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Wand2, RefreshCw, BadgeCheck, Sparkles } from 'lucide-react';
import { strings, num } from '../lib/i18n';
import Phone from '../components/Phone';
import Blueprint from '../components/Blueprint';
import { Screen, GoldButton, GhostButton, Ornament } from '../components/ui';
import { textDir } from '../lib/textDir';

const Reveal = ({ lang, state, onRefine, onEditStages, onAiEditStage, onRegenerate, onApprove, onBack, busy, error }) => {
    const S = strings(lang);
    const { journey } = state;
    const [request, setRequest] = useState('');
    const stages = journey?.stages || [];
    const sections = new Set(stages.map(s => s.section).filter(Boolean)).size;
    // Restart the phone whenever the journey changes.
    const phoneKey = JSON.stringify(stages).length + stages.map(s => s.id).join('|') + lang;

    const submit = async (e) => {
        e.preventDefault();
        if (!request.trim() || busy) return;
        const ok = await onRefine(request.trim());
        if (ok) setRequest('');
    };

    return (
        <Screen>
            {/* Headline */}
            <div className="mb-12 text-center md:mb-16">
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8 }}
                    className="mb-5 inline-flex items-center gap-2 rounded-full border border-gold-300/30 bg-gold-300/[0.06] px-4 py-1.5 text-xs text-gold-100">
                    <Sparkles size={13} /> {S.revealEyebrow}
                </motion.div>
                <h1 className={`font-display text-4xl leading-tight md:text-6xl ${lang === 'en' ? 'font-serif font-medium' : ''}`}>
                    <span className="gold-text">{S.revealTitle(state.company)}</span>
                </h1>
                {journey?.summary && <p className="mx-auto mt-5 max-w-2xl text-base leading-loose text-mist md:text-lg">{journey.summary}</p>}
                {journey?.highlights?.length > 0 && (
                    <div className="mt-6 flex flex-wrap justify-center gap-2">
                        {journey.highlights.map(h => (
                            <span key={h} className="inline-flex items-center gap-2 rounded-full border border-line bg-white/[0.02] px-4 py-1.5 text-sm text-ivory/85">
                                <span className="h-1 w-1 rotate-45 bg-gold-200" /> {h}
                            </span>
                        ))}
                    </div>
                )}
                <Ornament className="mt-10 justify-center" />
            </div>

            <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,380px)_1fr] lg:gap-16">
                {/* Phone */}
                <div className="lg:sticky lg:top-28">
                    <p className="eyebrow mb-6 text-center">{S.tryIt}</p>
                    <Phone key={phoneKey} stages={stages} platform={state.platform === 'instagram' ? 'instagram' : 'whatsapp'} language={lang} company={state.company} />
                </div>

                {/* Map + refine */}
                <div className="space-y-6">
                    <div className="glass rounded-[1.75rem] p-6 md:p-8">
                        <div className="mb-7 flex items-center justify-between">
                            <h2 className="font-display text-2xl text-ivory">{S.blueprint}</h2>
                            <span className="text-sm text-mist">
                                {sections > 1 && <>{S.sectionsCount(num(sections, lang))} · </>}{S.stagesCount(num(stages.length, lang))}
                            </span>
                        </div>
                        <div className={`transition-opacity duration-500 ${busy ? 'pointer-events-none opacity-60' : ''}`}>
                            <Blueprint stages={stages} language={lang} platform={state.platform} onChange={onEditStages} onAiEdit={onAiEditStage} busy={busy} error={error} />
                        </div>
                        <p className="mt-7 flex items-center gap-2 border-t border-line pt-5 text-xs text-smoke">
                            <BadgeCheck size={14} className="text-gold-400" /> {journey?.source === 'ai' ? S.aiNote : S.templateNote}
                        </p>
                    </div>

                    <form onSubmit={submit} className="glass rounded-[1.75rem] p-6 md:p-7">
                        <label htmlFor="refine" className="mb-3 block text-sm text-ivory/90">{S.refineLabel}</label>
                        <div className="flex flex-col gap-3 sm:flex-row">
                            <input id="refine" dir={textDir(request)} className="lux-field flex-1" value={request} onChange={e => setRequest(e.target.value)}
                                placeholder={S.refinePh} maxLength={600} disabled={busy} />
                            <GoldButton size="md" type="submit" loading={busy} disabled={!request.trim() || busy} className="shrink-0">
                                {!busy && <Wand2 size={16} />} {busy ? S.refining : S.refine}
                            </GoldButton>
                        </div>
                        {error && <p className="mt-3 text-sm text-[#e8a598]">{error}</p>}
                    </form>

                    <div className="flex flex-col-reverse items-stretch gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex gap-2">
                            <GhostButton onClick={onBack} disabled={busy}><ArrowRight size={17} className="ltr:rotate-180" /> {S.back}</GhostButton>
                            <GhostButton onClick={onRegenerate} disabled={busy}><RefreshCw size={16} /> {S.regenerate}</GhostButton>
                        </div>
                        <GoldButton onClick={onApprove} disabled={busy || !stages.length}><BadgeCheck size={19} /> {S.approve}</GoldButton>
                    </div>
                </div>
            </div>
        </Screen>
    );
};

export default Reveal;
