import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { GlassCard } from '../ui/GlassCard';
import { t } from '../../utils/i18n';
import { generateId, templates } from '../../utils/templates';
import { Search, Plus, Trash2, LayoutTemplate, Settings2, GripVertical, Check } from 'lucide-react';

const STAGE_TYPES = ['ترحيب', 'تأهيل', 'جمع بيانات', 'عرض', 'حجز', 'متابعة', 'تحويل لموظف', 'إنهاء'];

const StageEditor = ({ language, stage, updateStage, stages }) => {
    if (!stage) return (
        <div className="flex-1 flex items-center justify-center p-8 bg-surface/30 rounded-2xl border border-dashed border-border/50">
            <p className="text-secondary">{t(language, 'toastTemplate')}</p>
        </div>
    );

    const addQuickReply = () => {
        updateStage(stage.id, {
            quickReplies: [...(stage.quickReplies || []), { id: generateId(), label: '', next: { kind: 'nextAuto' } }]
        });
    };

    const updateQuickReply = (idx, field, val) => {
        const updated = [...(stage.quickReplies || [])];
        if (field === 'label') {
            updated[idx].label = val;
        } else if (field === 'nextKind') {
            updated[idx].next = { ...updated[idx].next, kind: val };
        } else if (field === 'nextStageId') {
            updated[idx].next = { ...updated[idx].next, stageId: val };
        }
        updateStage(stage.id, { quickReplies: updated });
    };

    const removeQuickReply = (idx) => {
        const updated = [...(stage.quickReplies || [])];
        updated.splice(idx, 1);
        updateStage(stage.id, { quickReplies: updated });
    };

    return (
        <div className="flex-1 space-y-6">
            <GlassCard className="space-y-4 shadow-none border-border/50">
                <Input
                    label={t(language, 'stageName')}
                    value={stage.title || ''}
                    onChange={(e) => updateStage(stage.id, { title: e.target.value })}
                />
                <div className="space-y-1">
                    <label className="text-sm font-medium text-secondary">{t(language, 'stageType')}</label>
                    <select
                        className="w-full bg-surface border border-border rounded-xl px-4 py-3 text-primary focus:outline-none focus:ring-2 focus:ring-accent/50"
                        value={stage.type || STAGE_TYPES[0]}
                        onChange={(e) => updateStage(stage.id, { type: e.target.value })}
                    >
                        {STAGE_TYPES.map(type => (
                            <option key={type} value={type}>{t(language, type === 'تحويل لموظف' ? 'typeHandoff' : type === 'ترحيب' ? 'typeWelcome' : type === 'إنهاء' ? 'typeEnd' : type === 'جمع بيانات' ? 'typeCollect' : type === 'عرض' ? 'typeOffer' : type === 'حجز' ? 'typeBook' : type === 'متابعة' ? 'typeFollowUp' : 'typeQualify')}</option>
                        ))}
                    </select>
                </div>
                <div className="space-y-1">
                    <label className="text-sm font-medium text-secondary">{t(language, 'stageMessage')}</label>
                    <textarea
                        className="w-full h-32 bg-surface border border-border rounded-xl px-4 py-3 text-primary focus:outline-none focus:ring-2 focus:ring-accent/50 resize-none"
                        value={stage.message || ''}
                        onChange={(e) => updateStage(stage.id, { message: e.target.value })}
                    />
                </div>
            </GlassCard>

            <GlassCard className="space-y-4 shadow-none border-border/50">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-primary">الأزرار (Quick Replies)</h3>
                    <Button size="sm" variant="secondary" onClick={addQuickReply} icon={<Plus size={16} />}>
                        {t(language, 'addButton')}
                    </Button>
                </div>

                <div className="space-y-4">
                    {(stage.quickReplies || []).map((qr, idx) => (
                        <div key={qr.id} className="p-4 bg-surface/50 border border-border/50 rounded-xl space-y-3 relative group">
                            <button onClick={() => removeQuickReply(idx)} className="absolute top-4 right-4 rtl:right-auto rtl:left-4 text-secondary hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                <Trash2 size={16} />
                            </button>

                            <Input
                                placeholder={t(language, 'buttonName')}
                                value={qr.label}
                                onChange={(e) => updateQuickReply(idx, 'label', e.target.value)}
                                className="w-[90%]"
                            />

                            <div className="flex flex-col gap-2 pt-2 border-t border-border/30">
                                <label className="text-xs text-secondary">{t(language, 'routeTo')}</label>
                                <select
                                    className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm text-primary focus:outline-none focus:ring-1 focus:ring-accent/50"
                                    value={qr.next?.kind || 'nextAuto'}
                                    onChange={(e) => updateQuickReply(idx, 'nextKind', e.target.value)}
                                >
                                    <option value="nextAuto">{t(language, 'routeNext')}</option>
                                    <option value="goToStage">{t(language, 'routeSpecific')}</option>
                                    <option value="handoffHuman">{t(language, 'routeHandoff')}</option>
                                    <option value="endChat">{t(language, 'routeEnd')}</option>
                                    <option value="sendLink">{t(language, 'routeLink')}</option>
                                </select>

                                {qr.next?.kind === 'goToStage' && (
                                    <select
                                        className="w-full bg-surface border border-accent/50 rounded-lg px-3 py-2 text-sm text-primary mt-1"
                                        value={qr.next?.stageId || ''}
                                        onChange={(e) => updateQuickReply(idx, 'nextStageId', e.target.value)}
                                    >
                                        <option value="">-- اختر مرحلة --</option>
                                        {stages.filter(s => s.id !== stage.id).map(s => (
                                            <option key={s.id} value={s.id}>{s.title}</option>
                                        ))}
                                    </select>
                                )}
                            </div>
                        </div>
                    ))}
                    {(!stage.quickReplies || stage.quickReplies.length === 0) && (
                        <p className="text-sm text-secondary text-center py-4">{t(language, 'toastButtons')}</p>
                    )}
                </div>
            </GlassCard>
        </div>
    );
};

const Step4Builder = ({ state, setStep, updateState }) => {
    const { language, stages = [], project } = state;
    const [selectedStageId, setSelectedStageId] = useState(stages.length > 0 ? stages[0].id : null);
    const [showTemplates, setShowTemplates] = useState(false);
    const [simpleMode, setSimpleMode] = useState(true);

    // Notify guidance on load
    React.useEffect(() => {
        if (stages.length === 0) {
            toast.info(t(language, 'toastTemplate'), { theme: 'dark', autoClose: 3000 });
        }
    }, []);

    const handleAddStage = () => {
        const newStage = {
            id: generateId(),
            title: 'مرحلة جديدة',
            type: 'متابعة',
            message: '',
            quickReplies: [],
            trigger: 'button',
            defaultNext: { kind: 'nextAuto' }
        };
        const newStages = [...stages, newStage];
        updateState({ stages: newStages });
        setSelectedStageId(newStage.id);
    };

    const handleUpdateStage = (id, updates) => {
        const newStages = stages.map(s => s.id === id ? { ...s, ...updates } : s);
        updateState({ stages: newStages });
    };

    const applyTemplate = (template) => {
        // Inject project name
        const mappedStages = template.stages.map(ts => {
            const msg = ts.message.replace('{ProjectName}', project.projectName || 'مشروعك');
            return {
                id: ts.id,
                title: ts.title,
                type: ts.type,
                message: msg,
                quickReplies: ts.buttons.map(b => ({
                    id: b.id,
                    label: b.label,
                    next: b.target === 'link'
                        ? { kind: 'sendLink', url: b.url || 'https://' }
                        : { kind: 'goToStage', stageId: b.target } // Using template ids as stage ids initially
                })),
                defaultNext: { kind: 'nextAuto' }
            }
        });
        updateState({ stages: mappedStages });
        setSelectedStageId(mappedStages[0].id);
        setShowTemplates(false);
    };

    const selectedStage = stages.find(s => s.id === selectedStageId);
    const handoffCount = stages.filter(s => s.type === 'تحويل لموظف' || (s.quickReplies || []).some(qr => qr.next?.kind === 'handoffHuman')).length;

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full pb-24"
        >
            <ToastContainer position="top-right" />

            {/* Top Bar */}
            <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4 bg-surface p-4 rounded-2xl border border-border">
                <div className="flex gap-4 items-center">
                    <Button variant="secondary" size="sm" onClick={() => setShowTemplates(true)} icon={<LayoutTemplate size={16} />}>
                        {t(language, 'templates')}
                    </Button>
                    <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-secondary">
                        <ToggleSwitch checked={simpleMode} onChange={() => setSimpleMode(!simpleMode)} />
                        {t(language, 'simpleMode')}
                    </label>
                </div>
                <div className="flex gap-4 items-center text-sm md:text-base">
                    <span className="text-secondary">{t(language, 'stagesCount')} <strong className="text-primary">{stages.length}</strong></span>
                    <span className="text-secondary">{t(language, 'handoffStatus')} <strong className={handoffCount > 0 ? 'text-accent' : 'text-primary'}>{handoffCount > 0 ? t(language, 'yes') : t(language, 'no')}</strong></span>
                </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-6">
                {/* Left: Stage Editor */}
                <div className="w-full lg:w-3/5">
                    <StageEditor
                        language={language}
                        stage={selectedStage}
                        updateStage={handleUpdateStage}
                        stages={stages}
                    />
                </div>

                {/* Right: Timeline / List */}
                <div className="w-full lg:w-2/5">
                    <GlassCard className="h-full min-h-[500px] flex flex-col">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold font-arabic">مسار الرحلة</h2>
                            <Button size="sm" onClick={handleAddStage} icon={<Plus size={16} />}>{t(language, 'addStage')}</Button>
                        </div>

                        <div className="flex-1 space-y-3 overflow-y-auto pr-2 custom-scrollbar">
                            {stages.map((st, index) => (
                                <div
                                    key={st.id}
                                    onClick={() => setSelectedStageId(st.id)}
                                    className={`p-3 rounded-xl border flex gap-3 cursor-pointer transition-all ${selectedStageId === st.id
                                            ? 'bg-accent/10 border-accent shadow-glow'
                                            : 'bg-surface border-border hover:border-accent/40 hover:bg-elevated'
                                        }`}
                                >
                                    <div className="w-8 h-8 shrink-0 rounded-full bg-surface border border-border flex items-center justify-center text-sm font-bold mt-1">
                                        {index + 1}
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex justify-between items-start mb-1">
                                            <h4 className="font-bold text-primary truncate max-w-[150px]">{st.title || 'بلا عنوان'}</h4>
                                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-accent/20 text-accent border border-accent/20">
                                                {st.type}
                                            </span>
                                        </div>
                                        <p className="text-xs text-secondary line-clamp-1">{st.message || '...'}</p>
                                        <div className="mt-2 flex gap-2 text-[10px] text-secondary">
                                            <span>{(st.quickReplies || []).length} أزرار</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {stages.length === 0 && (
                                <div className="text-center py-10 text-secondary">لا توجد مراحل حالياً. استخدم قالب أو أضف مرحلة جديدة.</div>
                            )}
                        </div>
                    </GlassCard>
                </div>
            </div>

            <div className="mt-10 flex justify-between gap-4">
                <Button variant="ghost" onClick={() => setStep(3)} className="px-8">{t(language, 'back')}</Button>
                <Button onClick={() => setStep(5)} className="px-10" disabled={stages.length === 0}>{t(language, 'next')}</Button>
            </div>

            {/* Templates Modal */}
            {showTemplates && (
                <div className="fixed inset-0 bg-background/80 backdrop-blur-md z-[100] flex items-center justify-center p-4">
                    <GlassCard className="w-full max-w-4xl max-h-[80vh] flex flex-col p-6 border-accent/50 shadow-glow relative">
                        <button onClick={() => setShowTemplates(false)} className="absolute top-6 right-6 rtl:right-auto rtl:left-6 text-secondary hover:text-white">✕</button>
                        <h2 className="text-2xl font-bold mb-6 text-glow">{t(language, 'templates')}</h2>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 overflow-y-auto p-2">
                            {templates.map(tmpl => (
                                <div
                                    key={tmpl.id}
                                    onClick={() => applyTemplate(tmpl)}
                                    className="bg-surface border border-border rounded-xl p-4 text-center cursor-pointer hover:border-accent hover:shadow-glow hover:bg-accent/10 transition-all group"
                                >
                                    <div className="w-12 h-12 mx-auto bg-surface border border-border rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                                        <LayoutTemplate className="w-6 h-6 text-accent" />
                                    </div>
                                    <h3 className="font-bold text-primary mb-1">{tmpl.name[language]}</h3>
                                    <p className="text-xs text-secondary">{tmpl.stages.length} مراحل</p>
                                </div>
                            ))}
                        </div>
                    </GlassCard>
                </div>
            )}
        </motion.div>
    );
};

// Internal ToggleSwitch for simplified mode
const ToggleSwitch = ({ checked, onChange }) => (
    <div className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${checked ? 'bg-accent' : 'bg-secondary/30'}`} onClick={(e) => { e.preventDefault(); onChange(); }}>
        <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${checked ? 'translate-x-5 rtl:-translate-x-5' : 'translate-x-1 rtl:-translate-x-1'}`} />
    </div>
);

export default Step4Builder;
