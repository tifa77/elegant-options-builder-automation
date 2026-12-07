import React from 'react';
import { motion } from 'framer-motion';
import { MessageCircle, ListChecks, Smartphone, Send } from 'lucide-react';
import { Button } from '../ui/Button';
import { t } from '../../utils/i18n';

const WelcomeStep = ({ language, hasDraft, onStart }) => {
    const points = [
        { icon: <ListChecks size={18} />, text: t(language, 'welcomePoint1') },
        { icon: <Smartphone size={18} />, text: t(language, 'welcomePoint2') },
        { icon: <Send size={18} />, text: t(language, 'welcomePoint3') },
    ];
    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-xl mx-auto text-center py-6 md:py-12"
        >
            <div className="w-16 h-16 mx-auto bg-accent/10 border border-accent/30 rounded-2xl flex items-center justify-center mb-6 shadow-glow">
                <MessageCircle className="text-accent w-8 h-8" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-glow mb-4">{t(language, 'welcomeTitle')}</h1>
            <p className="text-secondary text-lg mb-8">{t(language, 'welcomeSubtitle')}</p>

            <ul className="space-y-3 mb-10 text-start max-w-sm mx-auto">
                {points.map((p, i) => (
                    <li key={i} className="flex items-center gap-3 text-primary/90">
                        <span className="shrink-0 w-8 h-8 rounded-full bg-accent/15 text-accent flex items-center justify-center">{p.icon}</span>
                        {p.text}
                    </li>
                ))}
            </ul>

            <Button size="lg" onClick={onStart} className="w-full sm:w-auto px-16 bg-accent text-white hover:shadow-glow">
                {hasDraft ? t(language, 'welcomeResume') : t(language, 'welcomeStart')}
            </Button>
        </motion.div>
    );
};

export default WelcomeStep;
