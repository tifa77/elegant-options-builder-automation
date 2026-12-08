import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, Instagram, Settings2, AlertTriangle, RotateCcw, List, Clock, ChevronDown, SlidersHorizontal, PencilLine } from 'lucide-react';
import { Button } from '../ui/Button';
import { GlassCard } from '../ui/GlassCard';
import { t } from '../../utils/i18n';
import { buttonCharLimit, checkFlow, messageCharLimit } from '../../utils/platformLimits';
import ChatSimulator from './ChatSimulator';
import AdvancedEditor from './AdvancedEditor';
import DetailsPanel from './DetailsPanel';
import { StepHeader, StepNav } from './common';

const TYPE_KEYS = {
    'ترحيب': 'typeWelcome', 'تأهيل': 'typeQualify', 'جمع بيانات': 'typeCollect', 'عرض': 'typeOffer',
    'حجز': 'typeBook', 'متابعة': 'typeFollowUp', 'تحويل لموظف': 'typeHandoff', 'إنهاء': 'typeEnd',
};

// Collapsed section: closed by default so the first view is just the bot.
const Disclosure = ({ icon, title, hint, open, onToggle, children }) => (
    <div className="rounded-2xl border border-border bg-surface/60">
        <button
            type="button"
            onClick={onToggle}
            aria-expanded={open}
            className="w-full flex items-center gap-3 p-4 text-start"
        >
            <span className="shrink-0 rounded-xl p-2 bg-accent/15 text-accent">{icon}</span>
            <span className="flex-1 min-w-0">
                <span className="block font-semibold text-primary">{title}</span>
                {hint && <span className="block text-sm text-secondary">{hint}</span>}
            </span>
            <ChevronDown size={18} className={`shrink-0 text-secondary transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
        {open && <div className="px-4 pb-4 space-y-4">{children}</div>}
    </div>
);

const PreviewStep = ({ state, currentFlowKey, setStages, updateDetails, rebuildFlow, keepEdits, onBack, onNext }) => {
    const { language, project, stages, flowEdited, flowKey } = state;
    const tl = (k, v) => t(language, k, v);
    const [simPlatform, setSimPlatform] = useState(project.platform === 'instagram' ? 'instagram' : 'whatsapp');
    const [showAdvanced, setShowAdvanced] = useState(false);
    const [openPanel, setOpenPanel] = useState(null); // 'details' | 'messages' | null
    const togglePanel = (name) => setOpenPanel(p => (p === name ? null : name));
    // Restart the preview chat shortly after the client stops editing.
    const [simKey, setSimKey] = useState(0);
    useEffect(() => {
        const id = setTimeout(() => setSimKey(k => k + 1), 800);
        return () => clearTimeout(id);
    }, [stages]);

    const problems = useMemo(() => checkFlow(stages, project.platform), [stages, project.platform]);
    const answersChanged = flowEdited && flowKey !== currentFlowKey;
    const msgLimit = messageCharLimit(project.platform);

    const editStage = (id, patch) => setStages(stages.map(s => (s.id === id ? { ...s, ...patch } : s)));
    const editButton = (stageId, btnId, label) => setStages(stages.map(s => (s.id !== stageId ? s : {
        ...s,
        quickReplies: (s.quickReplies || []).map(q => (q.id === btnId ? { ...q, label } : q)),
    })));

    const problemText = (p) => {
        const stage = stages.find(s => s.id === p.stageId);
        const where = stage?.title ? `${stage.title}: ` : '';
        const platformName = p.platform === 'whatsapp' ? 'WhatsApp' : 'Instagram';
        const key = { tooManyButtons: 'probTooManyButtons', buttonTooLong: 'probButtonTooLong', messageTooLong: 'probMessageTooLong', emptyButton: 'probEmptyButton' }[p.code];
        return where + tl(key, { count: p.count, limit: p.limit, label: p.label, platform: platformName });
    };

    return (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="w-full max-w-6xl mx-auto">
            <StepHeader title={tl('previewTitle')} hint={tl('previewHint')} />

            {answersChanged && (
                <div className="mb-6 flex flex-col md:flex-row md:items-center gap-3 rounded-2xl border border-accent/50 bg-accent/10 p-4">
                    <p className="flex-1 text-primary">{tl('regenerateBanner')}</p>
                    <div className="flex gap-2">
                        <Button size="sm" variant="secondary" onClick={keepEdits}>{tl('keepEdits')}</Button>
                        <Button size="sm" onClick={rebuildFlow}>{tl('regenerate')}</Button>
                    </div>
                </div>
            )}

            <div className="flex flex-col lg:flex-row gap-8">
                {/* Phone preview */}
                <div className="w-full lg:w-[380px] shrink-0 space-y-3 lg:sticky lg:top-24 self-start">
                    {project.platform === 'both' && (
                        <div className="flex gap-2 max-w-[340px] mx-auto">
                            <Button size="sm" className="flex-1" variant={simPlatform === 'whatsapp' ? 'primary' : 'secondary'} onClick={() => setSimPlatform('whatsapp')} icon={<MessageSquare size={16} />}>WhatsApp</Button>
                            <Button size="sm" className="flex-1" variant={simPlatform === 'instagram' ? 'primary' : 'secondary'} onClick={() => setSimPlatform('instagram')} icon={<Instagram size={16} />}>Instagram</Button>
                        </div>
                    )}
                    <ChatSimulator
                        key={`${simKey}-${simPlatform}`}
                        stages={stages}
                        platform={simPlatform}
                        language={language}
                        projectName={project.projectName}
                    />
                </div>

                {/* Message list editor */}
                <div className="flex-1 min-w-0 space-y-4">
                    {problems.length > 0 && (
                        <div className="rounded-2xl border border-red-500/40 bg-red-500/10 p-4" role="alert">
                            <div className="flex items-center gap-2 font-semibold text-red-400 mb-2">
                                <AlertTriangle size={18} /> {tl('problemsTitle')}
                            </div>
                            <ul className="list-disc ps-6 text-sm text-red-300 space-y-1">
                                {problems.map((p, i) => <li key={i}>{problemText(p)}</li>)}
                            </ul>
                        </div>
                    )}

                    <Disclosure
                        icon={<SlidersHorizontal size={18} />}
                        title={tl('improveTitle')}
                        hint={tl('improveHint')}
                        open={openPanel === 'details'}
                        onToggle={() => togglePanel('details')}
                    >
                        <DetailsPanel state={state} updateDetails={updateDetails} />
                    </Disclosure>

                    <Disclosure
                        icon={<PencilLine size={18} />}
                        title={tl('previewMessages')}
                        hint={tl('editMessagesHint')}
                        open={openPanel === 'messages'}
                        onToggle={() => togglePanel('messages')}
                    >
                    <div className="flex flex-wrap items-center justify-end gap-2">
                        <div className="flex gap-2">
                            {flowEdited && !answersChanged && (
                                <Button size="sm" variant="ghost" icon={<RotateCcw size={14} />} onClick={() => { if (window.confirm(tl('confirmResetFlow'))) rebuildFlow(); }}>
                                    {tl('resetFlow')}
                                </Button>
                            )}
                            <Button size="sm" variant="secondary" icon={<Settings2 size={14} />} onClick={() => setShowAdvanced(true)}>
                                {tl('advancedEdit')}
                            </Button>
                        </div>
                    </div>

                    {stages.map(stage => {
                        const limit = buttonCharLimit(project.platform, stage.display);
                        return (
                            <GlassCard key={stage.id} className="space-y-3 p-4 md:p-5">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h3 className="font-bold text-primary">{stage.title}</h3>
                                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-accent/20 text-accent border border-accent/20">
                                        {TYPE_KEYS[stage.type] ? tl(TYPE_KEYS[stage.type]) : stage.type}
                                    </span>
                                    {stage.display === 'list' && (
                                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-elevated text-secondary border border-border flex items-center gap-1"><List size={11} /> {tl('listBadge')}</span>
                                    )}
                                    {stage.trigger === 'followup' && (
                                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-elevated text-secondary border border-border flex items-center gap-1"><Clock size={11} /> {tl('followupBadge')}</span>
                                    )}
                                </div>
                                <textarea
                                    aria-label={`${stage.title}: ${tl('stageMessage')}`}
                                    className="w-full min-h-[84px] bg-surface border border-border rounded-xl px-4 py-3 text-primary focus:outline-none focus:ring-2 focus:ring-accent/50 resize-y"
                                    value={stage.message || ''}
                                    maxLength={msgLimit}
                                    onChange={(e) => editStage(stage.id, { message: e.target.value })}
                                />
                                {(stage.quickReplies || []).length > 0 && (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                        {stage.quickReplies.map(q => {
                                            const over = q.label.length > limit;
                                            return (
                                                <label key={q.id} className="relative block">
                                                    <span className="sr-only">{tl('buttonName')}</span>
                                                    <input
                                                        className={`w-full bg-surface border rounded-lg ps-3 pe-14 py-2 text-sm text-primary focus:outline-none focus:ring-1 focus:ring-accent/50 ${over || !q.label.trim() ? 'border-red-500' : 'border-border'}`}
                                                        value={q.label}
                                                        onChange={(e) => editButton(stage.id, q.id, e.target.value)}
                                                    />
                                                    <span className={`absolute top-1/2 -translate-y-1/2 end-3 text-[11px] ${over ? 'text-red-400' : 'text-secondary'}`} dir="ltr">
                                                        {q.label.length}/{limit}
                                                    </span>
                                                </label>
                                            );
                                        })}
                                    </div>
                                )}
                            </GlassCard>
                        );
                    })}
                    </Disclosure>
                </div>
            </div>

            <StepNav language={language} onBack={onBack} onNext={onNext} nextDisabled={problems.length > 0 || stages.length === 0} />

            {showAdvanced && (
                <AdvancedEditor
                    language={language}
                    stages={stages}
                    onChange={setStages}
                    onClose={() => setShowAdvanced(false)}
                />
            )}
        </motion.div>
    );
};

export default PreviewStep;
