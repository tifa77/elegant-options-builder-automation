import { motion } from 'framer-motion';
import { ArrowRight, Wand2, CalendarCheck, ShoppingBag, MessagesSquare, Star, UserPlus, BellRing } from 'lucide-react';
import { strings } from '../lib/i18n';
import { GOAL_IDS } from '../../shared/niches.js';
import { questionsFor } from '../../shared/blueprints.js';
import { Screen, StepHeading, GoldButton, GhostButton, Label } from '../components/ui';

const GOAL_ICONS = { appointments: CalendarCheck, sales: ShoppingBag, support: MessagesSquare, reviews: Star, newLeads: UserPlus, abandoned: BellRing };

const Details = ({ lang, state, set, setDetail, onBack, onDesign }) => {
    const S = strings(lang);
    const questions = questionsFor(state.niche);
    const toggleGoal = (g) => set(s => ({ goals: s.goals.includes(g) ? s.goals.filter(x => x !== g) : [...s.goals, g] }));
    const reveal = (i) => ({ initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.1 + i * 0.08, duration: 0.7, ease: [0.2, 0.8, 0.2, 1] } });

    return (
        <Screen>
            <StepHeading index={2} total={4} eyebrow={S.steps[1]} title={S.qTitle} body={S.qBody} lang={lang} />

            <motion.div {...reveal(0)}>
                <Label>{S.goalsLabel}</Label>
                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                    {GOAL_IDS.map(g => {
                        const Icon = GOAL_ICONS[g];
                        const on = state.goals.includes(g);
                        return (
                            <button key={g} type="button" aria-pressed={on} onClick={() => toggleGoal(g)}
                                className="chip flex items-center gap-3 rounded-2xl px-4 py-3.5 text-start text-[15px] text-ivory/85">
                                <Icon size={17} strokeWidth={1.5} className={on ? 'text-gold-100' : 'text-gold-300/80'} />
                                <span className="flex-1">{S.goals[g]}</span>
                                <span className={`h-4 w-4 rounded-full border transition-all ${on ? 'border-gold-200 bg-gold-200 shadow-[0_0_12px_rgba(233,211,160,.7)]' : 'border-gold-300/30'}`} />
                            </button>
                        );
                    })}
                </div>
            </motion.div>

            <div className="mt-12 grid gap-10 lg:grid-cols-2 lg:gap-x-14">
                {questions.map((q, i) => (
                    <motion.div key={q.id} {...reveal(i + 1)}>
                        <Label optional={q.optional} optionalText={S.optional}>{q.label[lang]}</Label>
                        {q.type === 'choice' ? (
                            <div role="radiogroup" className="flex flex-wrap gap-2">
                                {q.options.map(o => (
                                    <button key={o.value} type="button" role="radio" aria-checked={state.details[q.detail] === o.value}
                                        onClick={() => setDetail(q.detail, o.value)}
                                        className="chip rounded-full px-4 py-2.5 text-sm text-ivory/85">
                                        {o[lang]}
                                    </button>
                                ))}
                            </div>
                        ) : (
                            <input className="lux-field" dir={q.inputMode === 'url' ? 'ltr' : undefined} inputMode={q.inputMode}
                                value={state.details[q.detail] || ''} onChange={e => setDetail(q.detail, e.target.value)}
                                placeholder={q.placeholder[lang]} maxLength={300} />
                        )}
                    </motion.div>
                ))}
            </div>

            <motion.div {...reveal(questions.length + 1)} className="mt-12 max-w-3xl">
                <Label optional optionalText={S.optional}>{S.notesLabel}</Label>
                <textarea className="lux-field min-h-[110px] resize-none leading-relaxed" value={state.notes}
                    onChange={e => set({ notes: e.target.value })} placeholder={S.notesPh} maxLength={800} />
            </motion.div>

            <div className="mt-16 flex items-center justify-between gap-3">
                <GhostButton onClick={onBack}><ArrowRight size={17} className="ltr:rotate-180" /> {S.back}</GhostButton>
                <GoldButton onClick={onDesign} disabled={!state.goals.length}><Wand2 size={18} /> {S.design}</GoldButton>
            </div>
        </Screen>
    );
};

export default Details;
