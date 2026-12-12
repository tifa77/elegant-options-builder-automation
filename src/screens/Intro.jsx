import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { strings } from '../lib/i18n';
import { Monogram, GoldButton, GhostButton, Screen } from '../components/ui';

const Intro = ({ lang, hasDraft, onStart, onResume, onNew }) => {
    const S = strings(lang);
    const up = (d) => ({ initial: { opacity: 0, y: 26 }, animate: { opacity: 1, y: 0 }, transition: { delay: d, duration: 1, ease: [0.2, 0.8, 0.2, 1] } });
    return (
        <Screen className="relative flex min-h-[calc(100dvh-9rem)] flex-col items-center justify-center py-10 text-center">
            {/* Halo rings */}
            <motion.div {...up(0)} className="relative mb-10 flex h-44 w-44 items-center justify-center md:h-52 md:w-52">
                <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full animate-spin-slower" aria-hidden="true">
                    <defs>
                        <linearGradient id="halo" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0" stopColor="#F3E7C6" stopOpacity=".9" />
                            <stop offset=".5" stopColor="#C9A35E" stopOpacity=".15" />
                            <stop offset="1" stopColor="#8C6B33" stopOpacity=".8" />
                        </linearGradient>
                    </defs>
                    <circle cx="100" cy="100" r="97" fill="none" stroke="url(#halo)" strokeWidth=".6" />
                    <circle cx="100" cy="100" r="86" fill="none" stroke="rgba(233,211,160,.18)" strokeWidth=".6" strokeDasharray="1 6" />
                    <circle cx="100" cy="3" r="2.2" fill="#F3E7C6" />
                </svg>
                <svg viewBox="0 0 200 200" className="absolute inset-4 animate-spin-slow [animation-direction:reverse]" aria-hidden="true">
                    <circle cx="100" cy="100" r="96" fill="none" stroke="rgba(233,211,160,.25)" strokeWidth=".5" strokeDasharray="60 40 4 40" />
                </svg>
                <div className="absolute inset-10 rounded-full bg-[radial-gradient(circle,rgba(201,163,94,.28),transparent_70%)] blur-xl" />
                <Monogram size={92} className="relative drop-shadow-[0_0_30px_rgba(201,163,94,.45)]" />
            </motion.div>

            <motion.p {...up(0.15)} className="eyebrow mb-6">{S.introEyebrow}</motion.p>
            <motion.h1 {...up(0.3)} className={`font-display text-[2.9rem] leading-[1.12] md:text-7xl md:leading-[1.08] ${lang === 'en' ? 'font-serif font-medium' : ''}`}>
                <span className="block text-ivory">{S.introTitle1}</span>
                <span className="gold-text block pb-2">{S.introTitle2}</span>
            </motion.h1>
            <motion.p {...up(0.45)} className="mx-auto mt-6 max-w-xl text-base leading-loose text-mist md:text-lg">{S.introBody}</motion.p>

            <motion.div {...up(0.6)} className="mt-11 flex flex-col items-center gap-3 sm:flex-row">
                {hasDraft ? (
                    <>
                        <GoldButton onClick={onResume}>{S.introResume} <ArrowLeft size={18} className="ltr:rotate-180" /></GoldButton>
                        <GhostButton onClick={onNew}>{S.introNew}</GhostButton>
                    </>
                ) : (
                    <GoldButton onClick={onStart} className="min-w-[15rem]">{S.introCta} <ArrowLeft size={18} className="ltr:rotate-180" /></GoldButton>
                )}
            </motion.div>

            <motion.ul {...up(0.8)} className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-mist">
                {S.introPoints.map(p => (
                    <li key={p} className="flex items-center gap-2.5">
                        <span className="h-1.5 w-1.5 rotate-45 bg-gold-300/80" />{p}
                    </li>
                ))}
            </motion.ul>
        </Screen>
    );
};

export default Intro;
