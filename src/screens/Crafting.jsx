import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { strings } from '../lib/i18n';
import { LogoMedallion, Screen } from '../components/ui';

// Shown while the server designs the journey.
const Crafting = ({ lang, company }) => {
    const S = strings(lang);
    const [line, setLine] = useState(0);
    useEffect(() => {
        const id = setInterval(() => setLine(l => (l + 1) % S.craftLines.length), 2600);
        return () => clearInterval(id);
    }, [S.craftLines.length]);

    return (
        <Screen className="flex min-h-[calc(100dvh-10rem)] flex-col items-center justify-center text-center">
            <div className="relative mb-14 h-64 w-64">
                <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(201,163,94,.35),transparent_62%)] blur-2xl animate-pulse" />
                {[0, 1, 2].map(i => (
                    <motion.div key={i}
                        className="absolute rounded-full border border-gold-300/30"
                        style={{ inset: i * 26, borderTopColor: 'rgba(243,231,198,.95)', borderRightColor: i === 1 ? 'rgba(201,163,94,.7)' : undefined }}
                        animate={{ rotate: i % 2 ? -360 : 360 }}
                        transition={{ duration: 6 + i * 3, repeat: Infinity, ease: 'linear' }}
                    />
                ))}
                {[0, 1, 2, 3, 4].map(i => (
                    <motion.div key={`o${i}`} className="absolute" style={{ inset: 6 + i * 13 }}
                        animate={{ rotate: i % 2 ? -360 : 360 }}
                        transition={{ duration: 4 + i * 1.4, repeat: Infinity, ease: 'linear', delay: -i }}>
                        <span className="absolute left-1/2 -top-[3px] h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-gold-100 shadow-[0_0_12px_rgba(243,231,198,.9)]" />
                    </motion.div>
                ))}
                <div className="absolute inset-0 flex items-center justify-center">
                    <motion.div animate={{ scale: [1, 1.06, 1] }} transition={{ duration: 3, repeat: Infinity }}>
                        <LogoMedallion size={84} className="shadow-[0_0_40px_rgba(201,163,94,.55)]" />
                    </motion.div>
                </div>
            </div>

            <p className="eyebrow mb-4">{company}</p>
            <h2 className={`gold-text font-display text-4xl md:text-5xl ${lang === 'en' ? 'font-serif' : ''}`}>{S.craftTitle}</h2>
            <div className="mt-6 h-8">
                <AnimatePresence mode="wait">
                    <motion.p key={line} initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
                        transition={{ duration: 0.6 }} className="text-lg text-ivory/80">
                        {S.craftLines[line]}
                    </motion.p>
                </AnimatePresence>
            </div>
            <div className="mt-10 h-px w-64 overflow-hidden bg-gold-300/15">
                <motion.div className="h-full w-1/3 bg-gradient-to-r from-transparent via-gold-200 to-transparent"
                    animate={{ x: ['-100%', '300%'] }} transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }} />
            </div>
            <p className="mt-6 text-sm text-smoke">{S.craftNote}</p>
        </Screen>
    );
};

export default Crafting;
