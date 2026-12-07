import React from 'react';
import { motion } from 'framer-motion';
import {
    UtensilsCrossed, Coffee, Stethoscope, Scissors, ShoppingBag, Building2,
    Dumbbell, BedDouble, GraduationCap, Sparkles, MessageSquare, Instagram, Link as LinkIcon,
} from 'lucide-react';
import { Input } from '../ui/Input';
import { t } from '../../utils/i18n';
import { NICHES, getNiche } from '../../data/niches';
import { StepHeader, StepNav, ChoiceCard, Field } from './common';

const ICONS = { UtensilsCrossed, Coffee, Stethoscope, Scissors, ShoppingBag, Building2, Dumbbell, BedDouble, GraduationCap, Sparkles };

const sameSet = (a = [], b = []) => a.length === b.length && a.every(x => b.includes(x));

const BusinessStep = ({ state, updateState, onBack, onNext }) => {
    const { language, project } = state;

    const set = (field, value) => updateState(prev => ({ ...prev, project: { ...prev.project, [field]: value } }));

    // Picking a business type pre-selects its usual goals, unless the client
    // already changed the goals by hand.
    const pickNiche = (id) => updateState(prev => {
        const prevDefaults = prev.project.niche ? getNiche(prev.project.niche).goals : [];
        const untouched = prev.project.goals.length === 0 || sameSet(prev.project.goals, prevDefaults);
        return {
            ...prev,
            project: {
                ...prev.project,
                niche: id,
                goals: untouched ? [...getNiche(id).goals] : prev.project.goals,
            },
        };
    });

    const platforms = [
        { id: 'whatsapp', label: t(language, 'whatsapp'), icon: <MessageSquare size={18} /> },
        { id: 'instagram', label: t(language, 'instagram'), icon: <Instagram size={18} /> },
        { id: 'both', label: t(language, 'both'), icon: <LinkIcon size={18} /> },
    ];

    const canContinue = project.projectName.trim()
        && project.niche
        && (project.niche !== 'other' || project.nicheOther.trim());

    return (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="w-full max-w-3xl mx-auto">
            <StepHeader title={t(language, 'businessTitle')} />

            <div className="space-y-8">
                <Input
                    label={t(language, 'businessNameLabel')}
                    placeholder={t(language, 'businessNamePlaceholder')}
                    value={project.projectName}
                    onChange={(e) => set('projectName', e.target.value)}
                    autoFocus
                />

                <Field label={`${t(language, 'nicheTitle')} · ${t(language, 'nicheHint')}`}>
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-2 md:gap-3">
                        {NICHES.map(n => {
                            const Icon = ICONS[n.icon] || Sparkles;
                            return (
                                <ChoiceCard
                                    key={n.id}
                                    compact
                                    selected={project.niche === n.id}
                                    onClick={() => pickNiche(n.id)}
                                    icon={<Icon size={18} />}
                                    title={n.name[language]}
                                />
                            );
                        })}
                    </div>
                    {project.niche === 'other' && (
                        <div className="pt-2">
                            <Input
                                label={t(language, 'nicheOtherLabel')}
                                placeholder={t(language, 'nicheOtherPlaceholder')}
                                value={project.nicheOther}
                                onChange={(e) => set('nicheOther', e.target.value)}
                            />
                        </div>
                    )}
                </Field>

                <Field label={t(language, 'platformLabel')}>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2 md:gap-3">
                        {platforms.map(p => (
                            <ChoiceCard
                                key={p.id}
                                compact
                                selected={project.platform === p.id}
                                onClick={() => set('platform', p.id)}
                                icon={p.icon}
                                title={p.label}
                            />
                        ))}
                    </div>
                </Field>
            </div>

            <StepNav language={language} onBack={onBack} onNext={onNext} nextDisabled={!canContinue} />
        </motion.div>
    );
};

export default BusinessStep;
