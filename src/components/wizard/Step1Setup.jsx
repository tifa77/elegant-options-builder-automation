import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { GlassCard } from '../ui/GlassCard';
import { t } from '../../utils/i18n';
import { MessageSquare, Instagram, Link as LinkIcon } from 'lucide-react';

const Step1Setup = ({ state, setStep, updateProject }) => {
    const { language, project } = state;
    const [errors, setErrors] = useState({});

    const validateAndNext = () => {
        const nextErrors = {};
        if (!project.projectName.trim()) nextErrors.projectName = t(language, 'reqField');
        if (!project.niche.trim()) nextErrors.niche = t(language, 'reqField');

        if (Object.keys(nextErrors).length > 0) {
            setErrors(nextErrors);
            return;
        }

        setStep(2);
    };

    const platforms = [
        { id: 'whatsapp', label: t(language, 'whatsapp'), icon: <MessageSquare className="w-5 h-5" /> },
        { id: 'instagram', label: t(language, 'instagram'), icon: <Instagram className="w-5 h-5" /> },
        { id: 'both', label: t(language, 'both'), icon: <LinkIcon className="w-5 h-5" /> },
    ];

    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="w-full max-w-2xl mx-auto pb-24"
        >
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-primary mb-2">
                    {t(language, 'projectSetupTitle')}
                </h1>
            </div>

            <GlassCard className="space-y-6">
                <Input
                    label={t(language, 'projectNameLabel')}
                    placeholder={t(language, 'projectNamePlaceholder')}
                    value={project.projectName}
                    onChange={(e) => {
                        updateProject('projectName', e.target.value);
                        if (errors.projectName) setErrors(prev => ({ ...prev, projectName: null }));
                    }}
                    error={errors.projectName}
                />

                <Input
                    label={t(language, 'nicheLabel')}
                    placeholder={t(language, 'nichePlaceholder')}
                    value={project.niche}
                    onChange={(e) => {
                        updateProject('niche', e.target.value);
                        if (errors.niche) setErrors(prev => ({ ...prev, niche: null }));
                    }}
                    error={errors.niche}
                />

                <div className="space-y-3">
                    <label className="text-sm font-medium text-secondary ml-1 rtl:mr-1 rtl:ml-0">
                        {t(language, 'platformLabel')}
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {platforms.map(p => (
                            <button
                                key={p.id}
                                onClick={() => updateProject('platform', p.id)}
                                className={`flex items-center justify-center gap-2 p-4 rounded-xl border transition-all duration-300 ${project.platform === p.id
                                        ? 'bg-accent/20 border-accent text-accent shadow-glow'
                                        : 'bg-surface border-border text-primary hover:border-accent/50 hover:bg-elevated'
                                    }`}
                            >
                                {p.icon}
                                <span className="font-medium text-sm">{p.label}</span>
                            </button>
                        ))}
                    </div>
                </div>
            </GlassCard>

            <div className="mt-8 flex justify-end gap-4">
                <Button onClick={validateAndNext} className="w-full md:w-auto px-10">
                    {t(language, 'startBuilder')}
                </Button>
            </div>
        </motion.div>
    );
};

export default Step1Setup;
