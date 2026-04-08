import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '../ui/Button';
import { GlassCard } from '../ui/GlassCard';
import { t } from '../../utils/i18n';
import { Globe } from 'lucide-react';

const Step0Language = ({ state, setStep, setLanguage }) => {
    const handleSelect = (lang) => {
        setLanguage(lang);
        setStep(1); // Proceed to next step immediately
    };

    return (
        <div className="w-full max-w-2xl mx-auto flex flex-col items-center justify-center py-10">
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="w-full"
            >
                <div className="text-center mb-10">
                    <div className="w-16 h-16 mx-auto bg-accent/10 border border-accent/30 rounded-2xl flex items-center justify-center mb-6 shadow-glow">
                        <Globe className="text-accent w-8 h-8" />
                    </div>
                    <h1 className="text-3xl md:text-4xl font-bold text-glow mb-4">
                        {t(state.language, 'selectLanguage')}
                    </h1>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative">
                    <GlassCard
                        interactive
                        className="flex flex-col items-center justify-center p-8 cursor-pointer group"
                        onClick={() => handleSelect('ar')}
                    >
                        <div className={`text-4xl mb-4 transition-transform group-hover:scale-110 ${state.language === 'ar' ? 'text-accent text-glow' : 'text-primary'}`}>
                            ع
                        </div>
                        <h2 className="text-2xl font-bold font-arabic">{t('ar', 'arabic')}</h2>
                    </GlassCard>

                    <GlassCard
                        interactive
                        className="flex flex-col items-center justify-center p-8 cursor-pointer group"
                        onClick={() => handleSelect('en')}
                    >
                        <div className={`text-4xl mb-4 transition-transform group-hover:scale-110 ${state.language === 'en' ? 'text-accent text-glow' : 'text-primary'}`}>
                            En
                        </div>
                        <h2 className="text-2xl font-bold font-english">{t('en', 'english')}</h2>
                    </GlassCard>
                </div>
            </motion.div>
        </div>
    );
};

export default Step0Language;
