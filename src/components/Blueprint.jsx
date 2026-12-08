import { motion } from 'framer-motion';
import { Sparkles, HelpCircle, PenLine, Info, CalendarCheck, BellRing, Headset, Flag, CornerDownLeft, Link2 } from 'lucide-react';
import { strings, num } from '../lib/i18n';

const ICONS = {
    'ترحيب': Sparkles, 'تأهيل': HelpCircle, 'جمع بيانات': PenLine, 'عرض': Info,
    'حجز': CalendarCheck, 'متابعة': BellRing, 'تحويل لموظف': Headset, 'إنهاء': Flag,
};

// Vertical map of the journey: one gold node per stage with its buttons.
const Blueprint = ({ stages, language }) => {
    const S = strings(language);
    const titleOf = (id) => stages.find(s => s.id === id)?.title || id;
    const target = (next) => {
        if (next?.kind === 'goToStage') return { icon: CornerDownLeft, text: titleOf(next.stageId) };
        if (next?.kind === 'sendLink') return { icon: Link2, text: next.url || '—' };
        if (next?.kind === 'handoffHuman') return { icon: Headset, text: S.types['تحويل لموظف'] };
        return null;
    };

    return (
        <ol className="relative">
            <span className="absolute top-3 bottom-3 start-[19px] w-px bg-gradient-to-b from-gold-300/60 via-gold-400/25 to-transparent" aria-hidden="true" />
            {stages.map((s, i) => {
                const Icon = ICONS[s.type] || Info;
                return (
                    <motion.li
                        key={s.id}
                        initial={{ opacity: 0, x: language === 'ar' ? 16 : -16 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.15 + i * 0.06, duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
                        className="relative flex gap-4 pb-6 last:pb-0"
                    >
                        <span className="relative z-10 mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold-300/40 bg-obsidian shadow-[0_0_0_4px_rgba(6,6,7,1),0_0_24px_-6px_rgba(201,163,94,.6)]">
                            <Icon size={16} className="text-gold-200" strokeWidth={1.5} />
                        </span>
                        <div className="min-w-0 flex-1 pt-0.5">
                            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                                <span className="font-serif italic text-gold-300/80 text-sm">{num(String(i + 1).padStart(2, '0'), language)}</span>
                                <h3 dir="auto" className="font-display text-lg text-ivory">{s.title}</h3>
                                <span className="rounded-full border border-line px-2 py-0.5 text-[10.5px] text-mist">{S.types[s.type] || s.type}</span>
                            </div>
                            <p dir="auto" className="mt-1.5 line-clamp-3 whitespace-pre-line text-sm leading-relaxed text-mist">{s.message}</p>
                            {s.quickReplies?.length > 0 && (
                                <div className="mt-3 flex flex-wrap gap-1.5">
                                    {s.quickReplies.map(q => {
                                        const t = target(q.next);
                                        return (
                                            <span key={q.id} className="inline-flex items-center gap-1.5 rounded-full border border-gold-300/20 bg-gold-300/[0.04] px-3 py-1 text-xs text-gold-100">
                                                {q.label}
                                                {t && <><t.icon size={11} className="text-gold-400/70 rtl-flip" /><span className="max-w-[9rem] truncate text-mist">{t.text}</span></>}
                                            </span>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </motion.li>
                );
            })}
        </ol>
    );
};

export default Blueprint;
