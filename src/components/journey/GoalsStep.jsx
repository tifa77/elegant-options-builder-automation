import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, ShoppingBag, Headphones, Star, Users, RotateCcw } from 'lucide-react';
import { t } from '../../utils/i18n';
import { StepHeader, StepNav, ChoiceCard } from './common';

const GOALS = [
    { id: 'appointments', label: 'goalAppointments', desc: 'goalAppointmentsDesc', icon: Calendar },
    { id: 'sales', label: 'goalSales', desc: 'goalSalesDesc', icon: ShoppingBag },
    { id: 'support', label: 'goalSupport', desc: 'goalSupportDesc', icon: Headphones },
    { id: 'newLeads', label: 'goalNewLeads', desc: 'goalNewLeadsDesc', icon: Users },
    { id: 'reviews', label: 'goalReviews', desc: 'goalReviewsDesc', icon: Star },
    { id: 'abandoned', label: 'goalAbandoned', desc: 'goalAbandonedDesc', icon: RotateCcw },
];

const GoalsStep = ({ state, updateProject, onBack, onNext }) => {
    const { language, project } = state;
    const goals = project.goals || [];

    const toggle = (id) => updateProject('goals', goals.includes(id) ? goals.filter(g => g !== id) : [...goals, id]);

    return (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="w-full max-w-3xl mx-auto">
            <StepHeader title={t(language, 'goalsTitle2')} hint={t(language, 'goalsHint')} />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {GOALS.map(g => {
                    const Icon = g.icon;
                    return (
                        <ChoiceCard
                            key={g.id}
                            multi
                            selected={goals.includes(g.id)}
                            onClick={() => toggle(g.id)}
                            icon={<Icon size={20} />}
                            title={t(language, g.label)}
                            description={t(language, g.desc)}
                        />
                    );
                })}
            </div>

            <StepNav language={language} onBack={onBack} onNext={onNext} nextDisabled={goals.length === 0} />
        </motion.div>
    );
};

export default GoalsStep;
