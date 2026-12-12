import { useRef } from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

// Fixed atmosphere behind every screen: drifting light, a fine grid, rising
// gold dust and film grain.
const DUST = Array.from({ length: 18 }, (_, i) => ({
    left: (i * 53) % 100,
    size: 1 + ((i * 7) % 3),
    duration: 16 + ((i * 11) % 18),
    delay: -((i * 13) % 30),
    opacity: 0.25 + ((i * 17) % 50) / 100,
}));

export const Atmosphere = () => (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_-10%,#1a1610_0%,#0b0a09_45%,#060607_100%)]" />
        <div className="absolute -top-[20%] start-[-10%] h-[70vmax] w-[70vmax] rounded-full bg-[radial-gradient(circle,rgba(201,163,94,0.16),transparent_60%)] blur-2xl animate-drift" />
        <div className="absolute bottom-[-30%] end-[-15%] h-[70vmax] w-[70vmax] rounded-full bg-[radial-gradient(circle,rgba(120,98,60,0.14),transparent_60%)] blur-2xl animate-drift [animation-delay:-9s]" />
        <div className="absolute top-1/3 left-1/2 h-[40vmax] w-[40vmax] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(70,90,110,0.10),transparent_65%)] blur-3xl" />
        <div className="absolute inset-0 opacity-[0.06] mask-radial bg-[linear-gradient(rgba(233,211,160,.7)_1px,transparent_1px),linear-gradient(90deg,rgba(233,211,160,.7)_1px,transparent_1px)] bg-[size:72px_72px]" />
        {DUST.map((d, i) => (
            <span
                key={i}
                className="absolute bottom-[-10px] rounded-full bg-gold-200 animate-rise"
                style={{
                    left: `${d.left}%`,
                    width: d.size,
                    height: d.size,
                    opacity: d.opacity,
                    animationDuration: `${d.duration}s`,
                    animationDelay: `${d.delay}s`,
                    boxShadow: '0 0 8px rgba(233,211,160,.8)',
                }}
            />
        ))}
        <div className="absolute inset-0 grain opacity-[0.07] mix-blend-overlay" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(0,0,0,0.65))]" />
    </div>
);

// EO monogram in a fine gold ring.
export const Monogram = ({ size = 40, className = '' }) => (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
            <linearGradient id="eo-g" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#F3E7C6" />
                <stop offset=".5" stopColor="#C9A35E" />
                <stop offset="1" stopColor="#8C6B33" />
            </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="30" fill="none" stroke="url(#eo-g)" strokeWidth="1" opacity=".55" />
        <circle cx="32" cy="32" r="25.5" fill="none" stroke="url(#eo-g)" strokeWidth="1.4" />
        <text x="32" y="39.5" textAnchor="middle" fontFamily="'Cormorant Garamond', Georgia, serif" fontStyle="italic" fontWeight="600" fontSize="21" fill="url(#eo-g)">EO</text>
    </svg>
);

// Ornamental divider: line, diamond, line.
export const Ornament = ({ className = '' }) => (
    <div className={`flex items-center gap-3 ${className}`} aria-hidden="true">
        <span className="h-px w-12 bg-gradient-to-l from-gold-300/70 to-transparent rtl:bg-gradient-to-r" />
        <span className="h-1.5 w-1.5 rotate-45 border border-gold-300/80" />
        <span className="h-px w-12 bg-gradient-to-r from-gold-300/70 to-transparent rtl:bg-gradient-to-l" />
    </div>
);

// Card with a soft light that follows the cursor.
export const Spotlight = ({ as: Tag = 'div', className = '', children, ...rest }) => {
    const ref = useRef(null);
    const onMove = (e) => {
        const r = ref.current?.getBoundingClientRect();
        if (!r) return;
        ref.current.style.setProperty('--x', `${e.clientX - r.left}px`);
        ref.current.style.setProperty('--y', `${e.clientY - r.top}px`);
    };
    return (
        <Tag ref={ref} onMouseMove={onMove} className={`spotlight ${className}`} {...rest}>
            {children}
        </Tag>
    );
};

export const GoldButton = ({ children, loading, className = '', size = 'lg', ...rest }) => (
    <button
        className={`btn-gold inline-flex items-center justify-center gap-2.5 rounded-full font-medium ${size === 'lg' ? 'h-14 px-9 text-[15px]' : 'h-11 px-6 text-sm'} ${className}`}
        {...rest}
    >
        {loading && <Loader2 size={18} className="animate-spin" />}
        {children}
    </button>
);

export const GhostButton = ({ children, className = '', size = 'lg', ...rest }) => (
    <button
        className={`btn-ghost inline-flex items-center justify-center gap-2 rounded-full ${size === 'lg' ? 'h-14 px-7 text-[15px]' : 'h-10 px-4 text-sm'} ${className}`}
        {...rest}
    >
        {children}
    </button>
);

// Shared entrance for every screen.
export const Screen = ({ children, className = '' }) => (
    <motion.section
        initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        exit={{ opacity: 0, y: -16, filter: 'blur(6px)' }}
        transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
        className={className}
    >
        {children}
    </motion.section>
);

// Title block used at the top of each step.
export const StepHeading = ({ index, total, eyebrow, title, body, lang }) => (
    <div className="mb-10 md:mb-14">
        <div className="flex items-center gap-4 mb-5">
            <span className="font-serif italic text-gold-300 text-2xl leading-none">
                {String(index).padStart(2, '0')}
            </span>
            <span className="h-px w-10 bg-gold-300/40" />
            <span className="eyebrow">{eyebrow}</span>
            {total ? <span className="text-smoke text-xs">/ {String(total).padStart(2, '0')}</span> : null}
        </div>
        <h1 className={`font-display text-4xl md:text-6xl leading-[1.15] text-ivory ${lang === 'en' ? 'font-serif font-medium' : ''}`}>{title}</h1>
        {body && <p className="mt-4 max-w-xl text-mist text-base md:text-lg leading-relaxed">{body}</p>}
    </div>
);

export const Label = ({ children, optional, optionalText }) => (
    <div className="mb-3 flex items-baseline gap-2 text-sm text-mist">
        <span className="text-ivory/90">{children}</span>
        {optional && <span className="text-[11px] text-smoke">· {optionalText}</span>}
    </div>
);
