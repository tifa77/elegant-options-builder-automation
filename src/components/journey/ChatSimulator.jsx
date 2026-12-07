import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCcw, Send, List } from 'lucide-react';
import { t } from '../../utils/i18n';

const delay = (ms) => new Promise(res => setTimeout(res, ms));
const randomDelay = () => Math.floor(Math.random() * (1400 - 800 + 1) + 800);

// Safety cap: maximum number of stages the bot may show in a row without
// the user tapping a button. Stops accidental loops (A -> B -> A ...).
const MAX_AUTO_STEPS = 15;

// Phone-shaped chat preview that plays a journey (`stages`) like the real
// bot would: bot messages with buttons, auto-advance for stages without
// buttons, hand-off / link / end routes.
const ChatSimulator = ({ stages, platform, language, projectName }) => {
    const [chatHistory, setChatHistory] = useState(() => stages.length > 0 ? [] : [{
        id: 'no-stages',
        sender: 'bot',
        text: t(language, 'simNoStages')
    }]);
    const [isTyping, setIsTyping] = useState(false);
    const [demoEnded, setDemoEnded] = useState(false);

    const bottomRef = useRef(null);
    // Each demo run gets an id. Async chains from an older run (after a
    // restart, or React StrictMode's double mount) check it and stop.
    const runRef = useRef(0);
    // Always-fresh copy of the current stage id. State values captured in
    // async closures go stale, which caused the endless repeat bug.
    const currentRef = useRef(null);
    const autoStepsRef = useRef(0);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [chatHistory, isTyping]);

    const isActive = (run) => run === runRef.current;

    const addBotMessage = async (run, msgText, quickReplies = [], display = 'buttons') => {
        setIsTyping(true);
        await delay(randomDelay());
        if (!isActive(run)) return false;
        setIsTyping(false);

        setChatHistory(prev => [...prev, {
            id: Math.random().toString(),
            sender: 'bot',
            text: msgText,
            quickReplies,
            display
        }]);
        return true;
    };

    const addUserMessage = (text) => {
        setChatHistory(prev => {
            // Remove quick replies from previous bot message if any
            const newHistory = prev.map(msg => msg.sender === 'bot' ? { ...msg, quickReplies: [] } : msg);
            return [...newHistory, {
                id: Math.random().toString(),
                sender: 'user',
                text
            }];
        });
    };

    const endDemo = () => {
        setIsTyping(false);
        setDemoEnded(true);
    };

    const goToNextStage = (fromStageId, run) => {
        const currentIndex = stages.findIndex(s => s.id === fromStageId);
        if (currentIndex >= 0 && currentIndex < stages.length - 1) {
            processStage(stages[currentIndex + 1].id, run);
        } else {
            endDemo();
        }
    };

    // Follow one routing rule ({ kind, stageId?, url? }) from a given stage.
    const followRoute = async (next, fromStageId, run) => {
        if (!isActive(run)) return;
        const kind = next?.kind || 'nextAuto';

        if (kind === 'nextAuto') {
            goToNextStage(fromStageId, run);
        } else if (kind === 'goToStage') {
            if (next.stageId) processStage(next.stageId, run);
            else endDemo();
        } else if (kind === 'handoffHuman') {
            await addBotMessage(run, t(language, 'simHandoffMsg'));
            if (isActive(run)) endDemo();
        } else if (kind === 'sendLink') {
            await addBotMessage(run, `🔗 ${next.url || t(language, 'simNoLink')}`);
            if (isActive(run)) endDemo();
        } else {
            endDemo();
        }
    };

    const processStage = async (stageId, run) => {
        if (!isActive(run)) return;
        const stage = stages.find(s => s.id === stageId);
        if (!stage) {
            endDemo();
            return;
        }

        autoStepsRef.current += 1;
        if (autoStepsRef.current > MAX_AUTO_STEPS) {
            await addBotMessage(run, t(language, 'simLoopStopped'));
            if (isActive(run)) endDemo();
            return;
        }

        currentRef.current = stage.id;
        const shown = await addBotMessage(run, stage.message, stage.quickReplies || [], stage.display);
        if (!shown) return;

        if (stage.type === 'إنهاء' || stage.type === 'تحويل لموظف') {
            endDemo();
        } else if (!stage.quickReplies || stage.quickReplies.length === 0) {
            // No buttons: move on by itself using this stage's own id.
            await delay(randomDelay());
            followRoute(stage.defaultNext, stage.id, run);
        }
    };

    const handleQuickReplyClick = (qr) => {
        if (demoEnded) return;
        addUserMessage(qr.label);
        autoStepsRef.current = 0;
        followRoute(qr.next, currentRef.current, runRef.current);
    };

    const startDemo = () => {
        runRef.current += 1;
        const run = runRef.current;
        autoStepsRef.current = 0;
        currentRef.current = null;
        setChatHistory([]);
        setIsTyping(false);
        setDemoEnded(false);

        if (stages.length > 0) {
            processStage(stages[0].id, run);
        } else {
            setChatHistory([{
                id: '1',
                sender: 'bot',
                text: t(language, 'simNoStages')
            }]);
        }
    };

    const restartDemo = () => startDemo();

    // First run on mount: state already starts empty, so only kick off the
    // conversation. The cleanup retires this run if the screen unmounts.
    useEffect(() => {
        runRef.current += 1;
        const run = runRef.current;
        if (stages.length > 0) processStage(stages[0].id, run);
        return () => { runRef.current += 1; };
        // eslint-disable-next-line
    }, []);

    const themeClass = platform === 'whatsapp'
        ? 'bg-[#EFEAE2] dark:bg-[#0b141a]'
        : 'bg-white dark:bg-black';

    const botBubbleClass = platform === 'whatsapp'
        ? 'bg-white dark:bg-[#202c33] text-black dark:text-[#E9EDEF]'
        : 'bg-gray-100 dark:bg-[#262626] text-black dark:text-white';

    const userBubbleClass = platform === 'whatsapp'
        ? 'bg-[#d9fdd3] dark:bg-[#005c4b] text-black dark:text-[#E9EDEF]'
        : 'bg-blue-500 text-white';

    const buttonClass = platform === 'whatsapp'
        ? 'bg-white dark:bg-[#202c33] text-[#00a884] border border-[#00a884]/30 hover:bg-[#00a884]/10 disabled:opacity-50'
        : 'bg-transparent border border-[#dbdbdb] dark:border-[#363636] text-black dark:text-white hover:bg-gray-100 dark:hover:bg-[#262626] disabled:opacity-50';

    return (
        <div className="flex flex-col items-center gap-3 w-full">
            {/* Phone Bezel: never wider than the screen */}
            <div className="relative w-full max-w-[340px] h-[600px] md:h-[640px] rounded-[2.5rem] border-[10px] border-surface shadow-glow bg-black overflow-hidden flex flex-col">
                {/* Top Bar */}
                <div className={`h-14 flex items-center px-4 shrink-0 transition-colors z-10 ${platform === 'whatsapp'
                    ? 'bg-[#008069] dark:bg-[#202c33] text-white'
                    : 'bg-white dark:bg-black text-black dark:text-white border-b border-[#262626]'
                    }`}>
                    <div className="w-8 h-8 rounded-full bg-white/20 me-3 flex items-center justify-center font-bold">
                        {projectName?.charAt(0) || 'E'}
                    </div>
                    <div>
                        <div className="font-bold text-sm leading-tight">{projectName || 'Business'}</div>
                        <div className="text-[10px] opacity-70">
                            {isTyping ? t(language, 'typing') : 'Online'}
                        </div>
                    </div>
                </div>

                {/* Chat Area */}
                <div className={`flex-1 overflow-y-auto p-4 flex flex-col gap-3 relative custom-scrollbar ${themeClass}`}>
                    <AnimatePresence initial={false}>
                        {chatHistory.map((msg) => (
                            <motion.div
                                key={msg.id}
                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                className={`flex flex-col max-w-[85%] ${msg.sender === 'user' ? 'self-end' : 'self-start'}`}
                            >
                                <div className={`p-3 rounded-2xl whitespace-pre-wrap break-words text-sm shadow-sm ${msg.sender === 'user'
                                    ? `${userBubbleClass} rounded-tr-sm rtl:rounded-tl-sm rtl:rounded-tr-2xl`
                                    : `${botBubbleClass} rounded-tl-sm rtl:rounded-tr-sm rtl:rounded-tl-2xl`
                                    }`}>
                                    {msg.text}
                                </div>

                                {msg.sender === 'bot' && msg.quickReplies && msg.quickReplies.length > 0 && (
                                    <div className={`flex flex-col gap-1.5 mt-2 ${msg.display === 'list' ? 'rounded-xl border border-black/10 dark:border-white/10 p-1.5' : ''}`}>
                                        {msg.display === 'list' && (
                                            <div className="flex items-center gap-1.5 px-2 pt-1 text-[11px] text-gray-500 dark:text-gray-400">
                                                <List size={12} /> {t(language, 'listBadge')}
                                            </div>
                                        )}
                                        {msg.quickReplies.map((qr) => (
                                            <button
                                                key={qr.id}
                                                disabled={demoEnded}
                                                onClick={() => handleQuickReplyClick(qr)}
                                                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all text-center ${buttonClass}`}
                                            >
                                                {qr.label}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </motion.div>
                        ))}

                        {isTyping && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.8 }}
                                className={`self-start p-3 rounded-2xl rounded-tl-sm rtl:rounded-tr-sm rtl:rounded-tl-2xl shadow-sm ${botBubbleClass}`}
                            >
                                <div className="flex gap-1 items-center h-4 px-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-current opacity-50 animate-bounce" style={{ animationDelay: '0ms' }} />
                                    <span className="w-1.5 h-1.5 rounded-full bg-current opacity-50 animate-bounce" style={{ animationDelay: '150ms' }} />
                                    <span className="w-1.5 h-1.5 rounded-full bg-current opacity-50 animate-bounce" style={{ animationDelay: '300ms' }} />
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                    <div ref={bottomRef} className="h-1 shrink-0" />
                </div>

                {demoEnded ? (
                    <div className="p-3 bg-surface/90 text-center border-t border-[#262626] text-xs text-secondary mt-auto backdrop-blur">
                        {t(language, 'demoEnded')}
                    </div>
                ) : (
                    <div className={`p-2 flex items-center gap-2 mt-auto shrink-0 z-10 ${platform === 'whatsapp'
                        ? 'bg-[#f0f2f5] dark:bg-[#202c33]'
                        : 'bg-white dark:bg-black border-t border-[#262626]'
                        }`}>
                        <div className={`flex-1 rounded-full px-4 py-2 text-sm ${platform === 'whatsapp'
                            ? 'bg-white dark:bg-[#2a3942] text-gray-400'
                            : 'bg-gray-100 dark:bg-[#262626] text-gray-400 border border-[#dbdbdb] dark:border-transparent'
                            }`}>
                            {t(language, 'simInputPlaceholder')}
                        </div>
                        {platform === 'whatsapp' && (
                            <div className="w-10 h-10 rounded-full bg-[#00a884] flex items-center justify-center text-white shrink-0">
                                <Send size={18} className="rtl:-scale-x-100" />
                            </div>
                        )}
                    </div>
                )}
            </div>

            <button
                onClick={restartDemo}
                className="flex items-center gap-2 text-sm text-secondary hover:text-primary px-3 py-1.5 rounded-lg hover:bg-elevated transition-colors"
            >
                <RefreshCcw size={14} /> {t(language, 'restartDemo')}
            </button>
        </div>
    );
};

export default ChatSimulator;
