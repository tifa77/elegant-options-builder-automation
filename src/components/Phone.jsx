import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, List, Send, ChevronLeft, Phone as PhoneIcon, Video, CheckCheck } from 'lucide-react';
import { strings } from '../lib/i18n';
import { WAITS_FOR_TEXT } from '../../shared/journey.js';

const wait = (ms) => new Promise(r => setTimeout(r, ms));
const MAX_AUTO = 15;

// A phone that plays the journey like the real bot: typing, messages,
// buttons, lists, hand-off and links. Re-mount it (key) to restart.
const Phone = ({ stages, platform = 'whatsapp', language, company }) => {
    const T = strings(language).sim;
    const ig = platform === 'instagram';
    const [msgs, setMsgs] = useState([]);
    const [typing, setTyping] = useState(false);
    const [ended, setEnded] = useState(false);
    const runRef = useRef(0);
    const currentRef = useRef(null);
    const autoRef = useRef(0);
    const scrollRef = useRef(null);

    useEffect(() => {
        const el = scrollRef.current;
        if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }, [msgs, typing]);

    const live = (run) => run === runRef.current;
    const push = (m) => setMsgs(prev => [...prev, { id: `${Date.now()}-${Math.random()}`, ...m }]);

    const bot = async (run, text, replies = [], display = 'buttons') => {
        setTyping(true);
        await wait(700 + Math.min(1100, text.length * 8));
        if (!live(run)) return false;
        setTyping(false);
        push({ from: 'bot', text, replies, display });
        return true;
    };

    const end = () => { setTyping(false); setEnded(true); };

    const nextAfter = (id, run) => {
        const i = stages.findIndex(s => s.id === id);
        const n = stages[i + 1];
        if (n && n.trigger !== 'followup') play(n.id, run); else end();
    };

    const route = async (next, fromId, run) => {
        if (!live(run)) return;
        const k = next?.kind || 'nextAuto';
        if (k === 'goToStage') return next.stageId ? play(next.stageId, run) : end();
        if (k === 'handoffHuman') { await bot(run, T.handoff); return live(run) && end(); }
        if (k === 'sendLink') { await bot(run, `🔗 ${next.url || T.noLink}`); return live(run) && end(); }
        if (k === 'endChat') return end();
        return nextAfter(fromId, run);
    };

    const play = async (id, run) => {
        if (!live(run)) return;
        const stage = stages.find(s => s.id === id);
        if (!stage) return end();
        autoRef.current += 1;
        if (autoRef.current > MAX_AUTO) { await bot(run, T.loop); return live(run) && end(); }
        currentRef.current = stage.id;
        if (!(await bot(run, stage.message, stage.quickReplies || [], stage.display))) return;
        if (stage.type === 'إنهاء' || stage.type === 'تحويل لموظف') return end();
        if (!(stage.quickReplies || []).length) {
            // The customer would type here; show it and carry on.
            if (WAITS_FOR_TEXT.includes(stage.type)) {
                await wait(900);
                if (!live(run)) return;
                push({ from: 'user', text: T.typed, ghost: true });
            }
            await wait(600);
            route(stage.defaultNext, stage.id, run);
        }
    };

    const start = () => {
        runRef.current += 1;
        autoRef.current = 0;
        setMsgs([]);
        setTyping(false);
        setEnded(false);
        const first = stages.find(s => s.trigger !== 'followup') || stages[0];
        if (first) play(first.id, runRef.current);
    };

    useEffect(() => {
        start();
        return () => { runRef.current += 1; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const tap = (qr) => {
        if (ended) return;
        setMsgs(prev => [...prev.map(m => (m.from === 'bot' ? { ...m, replies: [], answered: true } : m)), { id: `u-${Date.now()}`, from: 'user', text: qr.label }]);
        autoRef.current = 0;
        route(qr.next, currentRef.current, runRef.current);
    };

    const time = new Date().toLocaleTimeString(language === 'ar' ? 'ar-SA' : 'en-GB', { hour: '2-digit', minute: '2-digit' });
    const initial = (company || 'E').trim().charAt(0);

    return (
        <div className="flex flex-col items-center">
            {/* Device */}
            <div className="relative animate-floaty">
                <div className="absolute -inset-10 rounded-[4rem] bg-[radial-gradient(circle,rgba(201,163,94,0.22),transparent_65%)] blur-2xl" aria-hidden="true" />
                <div className="relative w-[300px] sm:w-[320px] h-[620px] sm:h-[650px] rounded-[3.2rem] p-[3px] bg-[linear-gradient(145deg,#f3e7c6,#7a6440_30%,#2a2620_55%,#b59a66_80%,#3a3226)] shadow-deep">
                    {/* side buttons */}
                    <span className="absolute -start-[3px] top-28 h-10 w-[3px] rounded-s bg-[#8c7650]" />
                    <span className="absolute -start-[3px] top-44 h-16 w-[3px] rounded-s bg-[#8c7650]" />
                    <span className="absolute -end-[3px] top-36 h-20 w-[3px] rounded-e bg-[#8c7650]" />
                    <div className="relative h-full w-full overflow-hidden rounded-[3rem] bg-black p-[9px]">
                        <div className={`relative flex h-full w-full flex-col overflow-hidden rounded-[2.5rem] ${ig ? 'bg-black' : 'bg-[#0b141a]'}`}>
                            {/* Dynamic island + status bar */}
                            <div className="relative z-20 flex h-11 shrink-0 items-center justify-between px-7 text-[11px] font-semibold text-white" dir="ltr">
                                <span>{time.replace(/\s?[AP]M/i, '')}</span>
                                <span className="absolute left-1/2 top-2.5 h-[26px] w-[92px] -translate-x-1/2 rounded-full bg-black" />
                                <span className="flex items-center gap-1">
                                    <span className="flex items-end gap-[2px]">{[3, 5, 7, 9].map(h => <i key={h} className="w-[3px] rounded-sm bg-white" style={{ height: h }} />)}</span>
                                    <span className="ms-1 h-[11px] w-[22px] rounded-[3px] border border-white/60 p-[1.5px]"><i className="block h-full w-3/4 rounded-[1px] bg-white" /></span>
                                </span>
                            </div>

                            {/* Chat header */}
                            <div className={`z-10 flex shrink-0 items-center gap-2.5 px-3 pb-2.5 ${ig ? 'border-b border-white/10 bg-black' : 'bg-[#1f2c34]'}`}>
                                <ChevronLeft size={20} className={`${ig ? 'text-white' : 'text-[#aebac1]'} rtl:rotate-180`} />
                                <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,#F3E7C6,#B08A47)] font-display text-[15px] font-semibold text-[#1a1407]">
                                    {initial}
                                    {ig && <span className="absolute -inset-[3px] -z-10 rounded-full bg-[conic-gradient(#f9ce34,#ee2a7b,#6228d7,#f9ce34)]" />}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="truncate text-[14px] font-semibold text-white">{company || 'Elegant'}</div>
                                    <div className={`text-[11px] ${typing ? 'text-[#25d366]' : 'text-[#8696a0]'}`}>{typing ? T.typing : T.online}</div>
                                </div>
                                {!ig && <Video size={18} className="text-[#aebac1]" />}
                                <PhoneIcon size={16} className={ig ? 'text-white' : 'text-[#aebac1]'} />
                            </div>

                            {/* Messages */}
                            <div
                                ref={scrollRef}
                                className="no-scrollbar relative flex-1 overflow-y-auto px-3 py-4"
                                style={ig ? undefined : {
                                    backgroundColor: '#0b141a',
                                    backgroundImage: 'radial-gradient(rgba(255,255,255,0.035) 1px, transparent 1px)',
                                    backgroundSize: '14px 14px',
                                }}
                            >
                                <div className="mx-auto mb-4 w-fit rounded-lg bg-[#182229] px-3 py-1 text-[10.5px] text-[#8696a0]" hidden={ig}>
                                    🔒 {language === 'ar' ? 'الرسائل مشفرة تماماً' : 'Messages are end-to-end encrypted'}
                                </div>
                                <div className="flex flex-col gap-2">
                                    <AnimatePresence initial={false}>
                                        {msgs.map(m => (
                                            <motion.div
                                                key={m.id}
                                                layout="position"
                                                initial={{ opacity: 0, y: 12, scale: 0.96 }}
                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
                                                className={`flex max-w-[84%] flex-col ${m.from === 'user' ? 'self-end' : 'self-start'}`}
                                            >
                                                <div dir="auto" className={`relative whitespace-pre-wrap break-words px-3 pb-1.5 pt-2 text-[13.5px] leading-relaxed shadow-sm ${m.from === 'user'
                                                    ? (ig ? 'rounded-[20px] bg-[linear-gradient(135deg,#7638fa,#d300c5)] text-white' : 'rounded-xl rounded-se-sm bg-[#005c4b] text-[#e9edef]')
                                                    : (ig ? 'rounded-[20px] bg-[#262626] text-white' : 'rounded-xl rounded-ss-sm bg-[#202c33] text-[#e9edef]')
                                                    } ${m.ghost ? 'italic opacity-60' : ''}`}>
                                                    {m.text}
                                                    {!ig && (
                                                        <span className="float-end ms-2 mt-1.5 flex items-center gap-0.5 text-[10px] text-[#8696a0]" dir="ltr">
                                                            {time}
                                                            {m.from === 'user' && <CheckCheck size={13} className="text-[#53bdeb]" />}
                                                        </span>
                                                    )}
                                                </div>
                                                {m.from === 'bot' && m.replies?.length > 0 && (
                                                    m.display === 'list' && !ig ? (
                                                        <div className="mt-1 overflow-hidden rounded-xl bg-[#202c33]">
                                                            <div className="flex items-center justify-center gap-1.5 border-b border-white/5 py-2 text-[12.5px] text-[#53bdeb]">
                                                                <List size={13} /> {T.list}
                                                            </div>
                                                            {m.replies.map(q => (
                                                                <button key={q.id} onClick={() => tap(q)} disabled={ended}
                                                                    className="flex w-full items-center justify-between border-b border-white/5 px-3 py-2.5 text-start text-[13px] text-[#e9edef] last:border-0 hover:bg-white/5">
                                                                    {q.label}
                                                                    <span className="h-3.5 w-3.5 rounded-full border border-[#8696a0]" />
                                                                </button>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <div className={`mt-1 flex ${ig ? 'flex-wrap gap-1.5' : 'flex-col gap-1'}`}>
                                                            {m.replies.map(q => (
                                                                <button key={q.id} onClick={() => tap(q)} disabled={ended}
                                                                    className={ig
                                                                        ? 'rounded-full border border-white/25 px-3.5 py-1.5 text-[12.5px] text-white hover:bg-white/10'
                                                                        : 'rounded-xl bg-[#202c33] py-2.5 text-[13px] font-medium text-[#53bdeb] shadow-sm hover:bg-[#2a3942]'}>
                                                                    {q.label}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    )
                                                )}
                                            </motion.div>
                                        ))}
                                        {typing && (
                                            <motion.div key="typing" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                                                className={`self-start rounded-xl px-4 py-3 ${ig ? 'rounded-[20px] bg-[#262626]' : 'rounded-ss-sm bg-[#202c33]'}`}>
                                                <div className="flex gap-1">
                                                    {[0, 150, 300].map(d => <span key={d} className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#8696a0]" style={{ animationDelay: `${d}ms` }} />)}
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            </div>

                            {/* Composer */}
                            <div className={`flex shrink-0 items-center gap-2 px-2.5 pb-6 pt-2 ${ig ? 'bg-black' : 'bg-[#0b141a]'}`}>
                                <div className={`flex-1 rounded-full px-4 py-2.5 text-[13px] ${ig ? 'border border-white/15 text-white/40' : 'bg-[#1f2c34] text-[#8696a0]'}`}>
                                    {ended ? T.ended : T.input}
                                </div>
                                {!ig && (
                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#00a884]">
                                        <Send size={17} className="text-white rtl-flip" />
                                    </div>
                                )}
                            </div>
                            <span className="absolute bottom-1.5 left-1/2 h-1 w-28 -translate-x-1/2 rounded-full bg-white/70" />
                        </div>
                    </div>
                </div>
            </div>

            <button onClick={start} className="mt-7 inline-flex items-center gap-2 text-sm text-mist transition-colors hover:text-gold-200">
                <RotateCcw size={14} /> {T.restart}
            </button>
        </div>
    );
};

export default Phone;
