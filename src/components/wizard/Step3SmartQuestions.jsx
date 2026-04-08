import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '../ui/Button';
import { GlassCard } from '../ui/GlassCard';
import { t } from '../../utils/i18n';

const ToggleSwitch = ({ checked, onChange, label, subLabel }) => (
    <label className="flex items-center justify-between p-4 bg-surface/50 rounded-xl border border-border/50 cursor-pointer hover:border-accent/40 transition-colors">
        <div className="flex flex-col">
            <span className="text-primary font-medium">{label}</span>
            {subLabel && <span className="text-secondary text-sm">{subLabel}</span>}
        </div>
        <div className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${checked ? 'bg-accent' : 'bg-secondary/30'}`}>
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${checked ? 'translate-x-6 rtl:-translate-x-6' : 'translate-x-1 rtl:-translate-x-1'}`} />
        </div>
        {/* Hidden native input to handle click normally without weird react event bugs if we used div onClick */}
        <input type="checkbox" className="hidden" checked={checked} onChange={onChange} />
    </label>
);

const Step3SmartQuestions = ({ state, setStep, updateProject }) => {
    const { language, project } = state;
    const answers = project.smartAnswers;

    const toggleArrayItem = (category, value) => {
        const current = answers[category] || [];
        const newItems = current.includes(value)
            ? current.filter(i => i !== value)
            : [...current, value];

        updateProject('smartAnswers', {
            ...answers,
            [category]: newItems
        });
    };

    const sections = [
        {
            id: 'behavior',
            title: t(language, 'behaviorTitle'),
            questions: [
                { id: 'qWorkingHours', label: t(language, 'qWorkingHours') },
                { id: 'qHandoff', label: t(language, 'qHandoff') },
                { id: 'qLinks', label: t(language, 'qLinks') },
                { id: 'qCollectPhone', label: t(language, 'qCollectPhone') },
                { id: 'qCollectLocation', label: t(language, 'qCollectLocation') },
                { id: 'qAutoConfirm', label: t(language, 'qAutoConfirm') },
                { id: 'qMultipleBranches', label: t(language, 'qMultipleBranches') },
            ]
        },
        {
            id: 'tone',
            title: t(language, 'toneTitle'),
            questions: [
                { id: 'tFormal', label: t(language, 'tFormal') },
                { id: 'tFriendly', label: t(language, 'tFriendly') },
                { id: 'tShort', label: t(language, 'tShort') },
                { id: 'tDetailed', label: t(language, 'tDetailed') },
            ]
        },
        {
            id: 'priorities',
            title: t(language, 'priorityTitle'),
            questions: [
                { id: 'pSales', label: t(language, 'pSales') },
                { id: 'pBooking', label: t(language, 'pBooking') },
                { id: 'pSupport', label: t(language, 'pSupport') },
                { id: 'pAutomation', label: t(language, 'pAutomation') },
            ]
        }
    ];

    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="w-full max-w-4xl mx-auto pb-24"
        >
            <div className="mb-8 text-center md:text-start">
                <h1 className="text-3xl font-bold text-primary mb-2">
                    {t(language, 'smartQTitle')}
                </h1>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Left Column: Behavior */}
                <GlassCard className="space-y-4">
                    <h2 className="text-xl font-bold text-accent mb-4 border-b border-border/50 pb-2">
                        {sections[0].title}
                    </h2>
                    <div className="space-y-3">
                        {sections[0].questions.map(q => (
                            <ToggleSwitch
                                key={q.id}
                                label={q.label}
                                checked={(answers.behavior || []).includes(q.id)}
                                onChange={() => toggleArrayItem('behavior', q.id)}
                            />
                        ))}
                    </div>
                </GlassCard>

                {/* Right Column: Tone & Priorities */}
                <div className="space-y-6">
                    <GlassCard className="space-y-4">
                        <h2 className="text-xl font-bold text-accent mb-4 border-b border-border/50 pb-2">
                            {sections[1].title}
                        </h2>
                        <div className="grid grid-cols-2 gap-3">
                            {sections[1].questions.map(q => (
                                <button
                                    key={q.id}
                                    onClick={() => toggleArrayItem('tone', q.id)}
                                    className={`p-3 rounded-xl border text-sm transition-all text-center ${(answers.tone || []).includes(q.id)
                                            ? 'bg-accent/20 border-accent text-white shadow-glow'
                                            : 'bg-surface border-border/50 text-secondary hover:border-accent/40 hover:text-primary'
                                        }`}
                                >
                                    {q.label}
                                </button>
                            ))}
                        </div>
                    </GlassCard>

                    <GlassCard className="space-y-4">
                        <h2 className="text-xl font-bold text-accent mb-4 border-b border-border/50 pb-2">
                            {sections[2].title}
                        </h2>
                        <div className="space-y-2">
                            {sections[2].questions.map(q => (
                                <button
                                    key={q.id}
                                    onClick={() => toggleArrayItem('priorities', q.id)}
                                    className={`w-full p-3 rounded-xl border text-sm transition-all text-start px-4 ${(answers.priorities || []).includes(q.id)
                                            ? 'bg-accent/20 border-accent text-white shadow-glow'
                                            : 'bg-surface border-border/50 text-secondary hover:border-accent/40 hover:text-primary'
                                        }`}
                                >
                                    {q.label}
                                </button>
                            ))}
                        </div>
                    </GlassCard>
                </div>
            </div>

            <div className="mt-10 flex justify-between gap-4 border-t border-border pt-6">
                <Button variant="ghost" onClick={() => setStep(2)} className="px-8">
                    {t(language, 'back')}
                </Button>
                <Button onClick={() => setStep(4)} className="px-10">
                    {t(language, 'next')}
                </Button>
            </div>
        </motion.div>
    );
};

export default Step3SmartQuestions;
