import { motion } from 'framer-motion';
import { ArrowLeft, Check, UtensilsCrossed, Coffee, Stethoscope, Scissors, ShoppingBag, Building2, Dumbbell, BedDouble, GraduationCap, Sparkles, MessageCircle, Instagram, Layers } from 'lucide-react';
import { strings } from '../lib/i18n';
import { NICHES } from '../../shared/niches.js';
import { Screen, StepHeading, GoldButton, Spotlight, Label } from '../components/ui';
import { textDir } from '../lib/textDir';

const NICHE_ICONS = { UtensilsCrossed, Coffee, Stethoscope, Scissors, ShoppingBag, Building2, Dumbbell, BedDouble, GraduationCap, Sparkles };
const PLATFORM_ICONS = { whatsapp: MessageCircle, instagram: Instagram, both: Layers };

const Identity = ({ lang, state, set, chooseNiche, onNext }) => {
    const S = strings(lang);
    const ready = state.company.trim() && state.niche && (state.niche !== 'other' || state.nicheOther.trim());
    return (
        <Screen>
            <StepHeading index={1} total={4} eyebrow={S.steps[0]} title={S.idTitle} body={S.idBody} lang={lang} />

            <div className="max-w-2xl">
                <Label>{S.company}</Label>
                <input
                    className="lux-input font-display text-3xl md:text-4xl"
                    dir={textDir(state.company)}
                    value={state.company}
                    onChange={e => set({ company: e.target.value })}
                    placeholder={S.companyPh}
                    maxLength={80}
                    autoFocus
                />
            </div>

            <div className="mt-14">
                <Label>{S.nicheLabel}</Label>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                    {NICHES.map((n, i) => {
                        const Icon = NICHE_ICONS[n.icon] || Sparkles;
                        const on = state.niche === n.id;
                        return (
                            <motion.div key={n.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.04, duration: 0.6 }}>
                                <Spotlight
                                    as="button"
                                    type="button"
                                    aria-pressed={on}
                                    onClick={() => chooseNiche(n.id)}
                                    className={`glass relative flex h-full w-full flex-col items-start gap-6 overflow-hidden rounded-2xl p-5 text-start transition-all duration-500 ${on ? 'shadow-gold !border-gold-200/70' : 'hover:!border-gold-300/35 hover:-translate-y-0.5'}`}
                                >
                                    <span className={`flex h-11 w-11 items-center justify-center rounded-full border transition-colors ${on ? 'border-gold-200 bg-gold-200/15' : 'border-gold-300/25'}`}>
                                        <Icon size={19} strokeWidth={1.4} className={on ? 'text-gold-100' : 'text-gold-300'} />
                                    </span>
                                    <span className={`font-display text-[17px] ${on ? 'text-gold-50' : 'text-ivory/90'}`}>{n.name[lang]}</span>
                                    {on && (
                                        <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute top-4 end-4 flex h-5 w-5 items-center justify-center rounded-full bg-gold-200 text-obsidian">
                                            <Check size={12} strokeWidth={3} />
                                        </motion.span>
                                    )}
                                </Spotlight>
                            </motion.div>
                        );
                    })}
                </div>
                {state.niche === 'other' && (
                    <motion.input
                        initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
                        className="lux-field mt-4 max-w-xl"
                        dir={textDir(state.nicheOther)}
                        value={state.nicheOther}
                        onChange={e => set({ nicheOther: e.target.value })}
                        placeholder={S.nicheOtherPh}
                        maxLength={80}
                    />
                )}
            </div>

            <div className="mt-14">
                <Label>{S.platformLabel}</Label>
                <div role="radiogroup" className="inline-flex flex-wrap gap-2">
                    {['whatsapp', 'instagram', 'both'].map(p => {
                        const Icon = PLATFORM_ICONS[p];
                        return (
                            <button key={p} type="button" role="radio" aria-checked={state.platform === p} onClick={() => set({ platform: p })}
                                className="chip inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm text-ivory/85">
                                <Icon size={15} strokeWidth={1.6} className="text-gold-300" /> {S.platforms[p]}
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="mt-16 flex justify-end">
                <GoldButton onClick={onNext} disabled={!ready}>{S.next} <ArrowLeft size={18} className="ltr:rotate-180" /></GoldButton>
            </div>
        </Screen>
    );
};

export default Identity;
