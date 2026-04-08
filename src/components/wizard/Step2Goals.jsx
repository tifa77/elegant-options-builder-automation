import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '../ui/Button';
import { GlassCard } from '../ui/GlassCard';
import { t } from '../../utils/i18n';
import { Calendar, ShoppingBag, HeadphonesIcon, Star, Users, RotateCcw } from 'lucide-react';

const Step2Goals = ({ state, setStep, updateProject }) => {
    const { language, project } = state;
    const currentGoals = project.goals || [];

    const toggleGoal = (goalId) => {
        let newGoals = [...currentGoals];
        if (newGoals.includes(goalId)) {
            newGoals = newGoals.filter(g => g !== goalId);
        } else {
            newGoals.push(goalId);
        }
        updateProject('goals', newGoals);
    };

    const goalsList = [
        { id: 'appointments', label: t(language, 'goalAppointments'), icon: <Calendar className="w-6 h-6" /> },
        { id: 'sales', label: t(language, 'goalSales'), icon: <ShoppingBag className="w-6 h-6" /> },
        { id: 'support', label: t(language, 'goalSupport'), icon: <HeadphonesIcon className="w-6 h-6" /> },
        { id: 'reviews', label: t(language, 'goalReviews'), icon: <Star className="w-6 h-6" /> },
        { id: 'newLeads', label: t(language, 'goalNewLeads'), icon: <Users className="w-6 h-6" /> },
        { id: 'abandoned', label: t(language, 'goalAbandoned'), icon: <RotateCcw className="w-6 h-6" /> },
    ];

    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="w-full max-w-3xl mx-auto pb-24"
        >
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-primary mb-2">
                    {t(language, 'goalsTitle')}
                </h1>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {goalsList.map(goal => {
                    const isSelected = currentGoals.includes(goal.id);
                    return (
                        <GlassCard
                            key={goal.id}
                            interactive
                            onClick={() => toggleGoal(goal.id)}
                            className={`cursor-pointer transition-all duration-300 p-6 flex flex-col items-center text-center gap-4 ${isSelected
                                    ? 'border-accent bg-accent/10 shadow-glow'
                                    : 'border-border/50 hover:border-accent/50'
                                }`}
                        >
                            <div className={`p-4 rounded-full ${isSelected ? 'bg-accent text-white shadow-glow' : 'bg-surface text-secondary'}`}>
                                {goal.icon}
                            </div>
                            <span className={`font-semibold ${isSelected ? 'text-primary' : 'text-secondary'}`}>
                                {goal.label}
                            </span>
                        </GlassCard>
                    );
                })}
            </div>

            <div className="mt-10 flex justify-between gap-4">
                <Button variant="ghost" onClick={() => setStep(1)} className="px-8">
                    {t(language, 'back')}
                </Button>
                <Button
                    onClick={() => setStep(3)}
                    className="px-10"
                    disabled={currentGoals.length === 0}
                >
                    {t(language, 'next')}
                </Button>
            </div>
        </motion.div>
    );
};

export default Step2Goals;
