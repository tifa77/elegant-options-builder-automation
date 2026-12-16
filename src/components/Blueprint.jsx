import { Fragment, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, HelpCircle, PenLine, Info, CalendarCheck, BellRing, Headset, Flag, CornerDownLeft, Link2, Pencil, Plus, X, Trash2, Wand2, Check, Loader2 } from 'lucide-react';
import { strings, num } from '../lib/i18n';
import { buttonCharLimit, messageCharLimit } from '../../shared/platformLimits.js';
import { textDir } from '../lib/textDir';

const ICONS = {
    'ترحيب': Sparkles, 'تأهيل': HelpCircle, 'جمع بيانات': PenLine, 'عرض': Info,
    'حجز': CalendarCheck, 'متابعة': BellRing, 'تحويل لموظف': Headset, 'إنهاء': Flag,
};

const newId = () => `opt_${Math.random().toString(36).slice(2, 7)}`;

// Route of a button as one select value: a stage id, or one of the actions.
const routeValue = (next) => {
    if (next?.kind === 'goToStage') return `stage:${next.stageId}`;
    if (next?.kind === 'handoffHuman') return 'agent';
    if (next?.kind === 'sendLink') return 'link';
    if (next?.kind === 'endChat') return 'end';
    return 'next';
};
const routeFrom = (value, url = '') => {
    if (value.startsWith('stage:')) return { kind: 'goToStage', stageId: value.slice(6) };
    if (value === 'agent') return { kind: 'handoffHuman' };
    if (value === 'link') return { kind: 'sendLink', url };
    if (value === 'end') return { kind: 'endChat' };
    return { kind: 'nextAuto' };
};

// Inline editor for one stage: message, every option (label, where it
// leads, remove), add an option, ask AI to rework just this stage.
const StageEditor = ({ stage, stages, index, platform, language, focusOption, onSave, onCancel, onDelete, onAi, busy, error }) => {
    const E = strings(language).edit;
    const [message, setMessage] = useState(stage.message);
    const [options, setOptions] = useState(() => (stage.quickReplies || []).map(q => ({ ...q, route: routeValue(q.next), url: q.next?.url || '' })));
    const [ask, setAsk] = useState('');
    const focusRef = useRef(null);
    const display = options.length > 3 ? 'list' : 'buttons';
    const labelMax = buttonCharLimit(platform, display);
    const msgMax = messageCharLimit(platform);

    useEffect(() => { focusRef.current?.focus(); focusRef.current?.select?.(); }, []);

    const patch = (i, p) => setOptions(o => o.map((x, j) => (j === i ? { ...x, ...p } : x)));
    const save = () => onSave({
        ...stage,
        message: message.trim() || stage.message,
        quickReplies: options
            .filter(o => o.label.trim())
            .map(o => ({ id: o.id, label: o.label.trim(), next: routeFrom(o.route, o.url.trim()) })),
    });
    const runAi = async (e) => {
        e.preventDefault();
        if (!ask.trim() || busy) return;
        if (await onAi(ask.trim())) setAsk('');
    };

    const targets = stages.filter(s => s.id !== stage.id);

    return (
        <motion.div
            initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
            className="overflow-hidden"
        >
            <div className="mt-3 space-y-5 rounded-2xl border border-gold-300/30 bg-obsidian/70 p-4 shadow-[0_20px_60px_-30px_rgba(201,163,94,.5)] md:p-5">
                <div>
                    <div className="mb-2 flex items-center justify-between text-xs text-mist">
                        <span>{E.message}</span>
                        <span>{E.chars(message.length, msgMax)}</span>
                    </div>
                    <textarea
                        ref={focusOption == null ? focusRef : undefined}
                        dir={textDir(message)}
                        className="lux-field min-h-[96px] resize-y text-[15px] leading-relaxed"
                        value={message}
                        maxLength={msgMax}
                        onChange={e => setMessage(e.target.value)}
                    />
                </div>

                <div>
                    <div className="mb-2 text-xs text-mist">{E.options}</div>
                    <div className="space-y-2">
                        {options.map((o, i) => (
                            <div key={o.id} className="rounded-xl border border-line bg-white/[0.02] p-2.5">
                                <div className="flex items-center gap-2">
                                    <input
                                        ref={focusOption === o.id ? focusRef : undefined}
                                        dir={textDir(o.label)}
                                        className="lux-field min-w-0 flex-1 !rounded-lg !py-2 text-sm"
                                        value={o.label}
                                        maxLength={labelMax}
                                        placeholder={E.optionPh}
                                        onChange={e => patch(i, { label: e.target.value })}
                                    />
                                    <span className="hidden w-10 shrink-0 text-center text-[11px] text-smoke sm:block">{num(o.label.length, language)}/{num(labelMax, language)}</span>
                                    <button type="button" title={E.remove} aria-label={E.remove}
                                        onClick={() => setOptions(opts => opts.filter((_, j) => j !== i))}
                                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-mist transition-colors hover:bg-[#e8a598]/10 hover:text-[#e8a598]">
                                        <X size={15} />
                                    </button>
                                </div>
                                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-mist">
                                    <CornerDownLeft size={12} className="text-gold-400/70 rtl-flip" />
                                    <span>{E.goesTo}</span>
                                    <select
                                        className="lux-field !w-auto max-w-[14rem] !rounded-lg !py-1.5 !text-xs"
                                        value={o.route}
                                        onChange={e => patch(i, { route: e.target.value })}
                                    >
                                        {targets.map(t => <option key={t.id} value={`stage:${t.id}`}>{t.title}</option>)}
                                        <option value="agent">{E.agent}</option>
                                        <option value="link">{E.link}</option>
                                        <option value="end">{E.end}</option>
                                        <option value="next">{E.next}</option>
                                    </select>
                                    {o.route === 'link' && (
                                        <input dir="ltr" className="lux-field !w-auto flex-1 !rounded-lg !py-1.5 !text-xs" placeholder={E.linkPh}
                                            value={o.url} onChange={e => patch(i, { url: e.target.value })} />
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                    {options.length < 10 && (
                        <button type="button"
                            onClick={() => setOptions(o => [...o, { id: newId(), label: '', route: `stage:${stages[0]?.id}`, url: '' }])}
                            className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-dashed border-gold-300/35 px-3.5 py-1.5 text-xs text-gold-100 transition-colors hover:border-gold-300/70 hover:bg-gold-300/5">
                            <Plus size={13} /> {E.add}
                        </button>
                    )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
                    <div className="flex gap-2">
                        <button type="button" onClick={save} className="btn-gold inline-flex h-10 items-center gap-1.5 rounded-full px-5 text-sm font-medium">
                            <Check size={15} /> {E.save}
                        </button>
                        <button type="button" onClick={onCancel} className="btn-ghost h-10 rounded-full px-4 text-sm">{E.cancel}</button>
                    </div>
                    {index > 0 && (
                        <button type="button" onClick={onDelete} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs text-mist transition-colors hover:text-[#e8a598]">
                            <Trash2 size={13} /> {E.deleteStage}
                        </button>
                    )}
                </div>

                {onAi && (
                    <form onSubmit={runAi} className="rounded-xl bg-gold-300/[0.04] p-3">
                        <label className="mb-2 flex items-center gap-1.5 text-xs text-gold-100"><Sparkles size={12} /> {E.aiLabel}</label>
                        <div className="flex gap-2">
                            <input dir={textDir(ask)} className="lux-field !rounded-lg !py-2 text-sm" value={ask} onChange={e => setAsk(e.target.value)} placeholder={E.aiPh} maxLength={300} disabled={busy} />
                            <button type="submit" disabled={!ask.trim() || busy}
                                className="btn-gold inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm">
                                {busy ? <Loader2 size={15} className="animate-spin" /> : <Wand2 size={15} />} {E.ai}
                            </button>
                        </div>
                        {error && <p className="mt-2 text-xs text-[#e8a598]">{error}</p>}
                    </form>
                )}
            </div>
        </motion.div>
    );
};

// Vertical map of the journey: one gold node per stage with its options.
// With `onChange`, every stage and option has an edit control.
const Blueprint = ({ stages, language, platform = 'whatsapp', onChange, onAiEdit, busy, error }) => {
    const S = strings(language);
    const E = S.edit;
    const editable = Boolean(onChange);
    const [editing, setEditing] = useState(null); // { id, option }
    const titleOf = (id) => stages.find(s => s.id === id)?.title || id;
    const target = (next) => {
        if (next?.kind === 'goToStage') return { icon: CornerDownLeft, text: titleOf(next.stageId) };
        if (next?.kind === 'sendLink') return { icon: Link2, text: next.url || '—' };
        if (next?.kind === 'handoffHuman') return { icon: Headset, text: E.agent };
        if (next?.kind === 'endChat') return { icon: Flag, text: E.end };
        return null;
    };
    const open = (id, option = null) => editable && setEditing({ id, option });

    return (
        <div>
            {editable && (
                <p className="mb-6 flex items-center gap-2 rounded-xl border border-gold-300/15 bg-gold-300/[0.04] px-4 py-2.5 text-xs text-gold-100">
                    <Pencil size={13} /> {E.hint}
                </p>
            )}
            <ol className="relative">
                <span className="absolute top-3 bottom-3 start-[19px] w-px bg-gradient-to-b from-gold-300/60 via-gold-400/25 to-transparent" aria-hidden="true" />
                {stages.map((s, i) => {
                    const Icon = ICONS[s.type] || Info;
                    const isOpen = editing?.id === s.id;
                    const newSection = s.section && s.section !== stages[i - 1]?.section;
                    const sectionSize = newSection ? stages.slice(i).findIndex(x => x.section !== s.section) : 0;
                    return (
                        <Fragment key={s.id}>
                        {newSection && (
                            <motion.li
                                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                transition={{ delay: Math.min(0.1 + i * 0.05, 0.8), duration: 0.6 }}
                                className={`relative flex items-center gap-4 pb-5 ${i > 0 ? 'pt-4' : ''}`}
                            >
                                <span className="relative z-10 flex w-10 shrink-0 justify-center">
                                    <span className="h-3 w-3 rotate-45 border border-gold-200 bg-gold-300/30 shadow-[0_0_0_5px_rgba(6,6,7,1),0_0_14px_rgba(233,211,160,.6)]" />
                                </span>
                                <span dir="auto" className="font-display text-[15px] tracking-wide text-gold-100">{s.section}</span>
                                <span className="h-px flex-1 bg-gradient-to-l from-transparent to-gold-300/30 rtl:bg-gradient-to-r" />
                                <span className="text-[11px] text-smoke">{S.stagesCount(num(sectionSize === -1 ? stages.length - i : sectionSize, language))}</span>
                            </motion.li>
                        )}
                        <motion.li
                            initial={{ opacity: 0, x: language === 'ar' ? 16 : -16 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: Math.min(0.15 + i * 0.05, 0.8), duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
                            className="relative flex gap-4 pb-6 last:pb-0"
                        >
                            <span className={`relative z-10 mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border bg-obsidian shadow-[0_0_0_4px_rgba(6,6,7,1),0_0_24px_-6px_rgba(201,163,94,.6)] ${isOpen ? 'border-gold-200' : 'border-gold-300/40'}`}>
                                <Icon size={16} className="text-gold-200" strokeWidth={1.5} />
                            </span>
                            <div className="min-w-0 flex-1 pt-0.5">
                                <div className="flex items-start gap-2">
                                    <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3 gap-y-1">
                                        <span className="font-serif text-sm italic text-gold-300/80">{num(String(i + 1).padStart(2, '0'), language)}</span>
                                        <h3 dir="auto" className="font-display text-lg text-ivory">{s.title}</h3>
                                        <span className="rounded-full border border-line px-2 py-0.5 text-[10.5px] text-mist">{S.types[s.type] || s.type}</span>
                                    </div>
                                    {editable && !isOpen && (
                                        <button type="button" onClick={() => open(s.id)} aria-label={`${E.edit}: ${s.title}`}
                                            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-gold-300/25 px-3 py-1 text-xs text-gold-100 transition-all hover:border-gold-300/60 hover:bg-gold-300/10">
                                            <Pencil size={12} /> {E.edit}
                                        </button>
                                    )}
                                </div>

                                {!isOpen && (
                                    <>
                                        <p dir="auto" onClick={() => open(s.id)}
                                            className={`mt-1.5 line-clamp-3 whitespace-pre-line text-sm leading-relaxed text-mist ${editable ? '-mx-2 cursor-text rounded-lg px-2 py-1 transition-colors hover:bg-white/[0.03] hover:text-ivory/90' : ''}`}>
                                            {s.message}
                                        </p>
                                        {s.quickReplies?.length > 0 && (
                                            <div className="mt-3 flex flex-wrap gap-1.5">
                                                {s.quickReplies.map(q => {
                                                    const t = target(q.next);
                                                    const Tag = editable ? 'button' : 'span';
                                                    return (
                                                        <Tag key={q.id} {...(editable ? { type: 'button', onClick: () => open(s.id, q.id), title: E.edit } : {})}
                                                            className={`group inline-flex items-center gap-1.5 rounded-full border border-gold-300/20 bg-gold-300/[0.04] px-3 py-1 text-xs text-gold-100 ${editable ? 'transition-all hover:border-gold-300/60 hover:bg-gold-300/10' : ''}`}>
                                                            <span dir="auto">{q.label}</span>
                                                            {t && <><t.icon size={11} className="text-gold-400/70 rtl-flip" /><span className="max-w-[9rem] truncate text-mist">{t.text}</span></>}
                                                            {editable && <Pencil size={11} className="ms-0.5 text-gold-300/60 transition-colors group-hover:text-gold-100" />}
                                                        </Tag>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </>
                                )}

                                <AnimatePresence>
                                    {isOpen && (
                                        <StageEditor
                                            key={s.id}
                                            stage={s}
                                            stages={stages}
                                            index={i}
                                            platform={platform}
                                            language={language}
                                            focusOption={editing.option}
                                            busy={busy}
                                            error={error}
                                            onCancel={() => setEditing(null)}
                                            onSave={(updated) => { onChange(stages.map(x => (x.id === s.id ? updated : x))); setEditing(null); }}
                                            onDelete={() => { onChange(stages.filter(x => x.id !== s.id)); setEditing(null); }}
                                            onAi={onAiEdit ? async (req) => {
                                                const ok = await onAiEdit(s, req);
                                                if (ok) setEditing(null);
                                                return ok;
                                            } : null}
                                        />
                                    )}
                                </AnimatePresence>
                            </div>
                        </motion.li>
                        </Fragment>
                    );
                })}
            </ol>
        </div>
    );
};

export default Blueprint;
