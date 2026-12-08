import React from 'react';
import { Check } from 'lucide-react';
import { Button } from '../ui/Button';
import { t } from '../../utils/i18n';

export const StepHeader = ({ title, hint }) => (
    <div className="mb-6 md:mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-primary mb-2">{title}</h1>
        {hint && <p className="text-secondary">{hint}</p>}
    </div>
);

// Back / Next bar. Sticks to the bottom of the screen on phones so the
// main action is always one thumb away.
export const StepNav = ({ language, onBack, onNext, nextDisabled, nextLabel }) => (
    <div className="sticky bottom-0 z-40 -mx-4 px-4 py-4 mt-8 bg-gradient-to-t from-background via-background to-background/0 md:static md:mx-0 md:px-0 md:bg-none">
        <div className="flex justify-between gap-4">
            {onBack ? (
                <Button variant="ghost" onClick={onBack} className="px-6">{t(language, 'back')}</Button>
            ) : <span />}
            {onNext && (
                <Button
                    onClick={onNext}
                    disabled={nextDisabled}
                    className="px-10 flex-1 md:flex-none bg-accent text-white hover:shadow-glow"
                >
                    {nextLabel || t(language, 'next')}
                </Button>
            )}
        </div>
    </div>
);

// Selectable card used for business types, goals and options.
export const ChoiceCard = ({ selected, onClick, icon, title, description, compact = false, multi = false }) => (
    <button
        type="button"
        onClick={onClick}
        aria-pressed={selected}
        className={`relative w-full text-start rounded-2xl border transition-all duration-200 ${compact ? 'p-3' : 'p-4'} ${selected
            ? 'bg-accent/15 border-accent shadow-glow'
            : 'bg-surface border-border hover:border-accent/50 hover:bg-elevated'
            }`}
    >
        <div className="flex items-start gap-3">
            {icon && (
                <div className={`shrink-0 rounded-xl p-2 ${selected ? 'bg-accent text-white' : 'bg-elevated text-secondary'}`}>
                    {icon}
                </div>
            )}
            <div className="min-w-0 flex-1">
                <div className={`font-semibold ${selected ? 'text-primary' : 'text-primary/90'}`}>{title}</div>
                {description && <div className="text-sm text-secondary mt-0.5">{description}</div>}
            </div>
            {multi && (
                <div className={`shrink-0 w-5 h-5 rounded-md border flex items-center justify-center ${selected ? 'bg-accent border-accent' : 'border-border'}`}>
                    {selected && <Check size={14} className="text-white" />}
                </div>
            )}
        </div>
    </button>
);

// Row of mutually exclusive options (segmented control).
export const Segmented = ({ value, options, onChange, ariaLabel }) => (
    <div role="radiogroup" aria-label={ariaLabel} className="grid gap-2" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
        {options.map(o => (
            <button
                key={o.value}
                type="button"
                role="radio"
                aria-checked={value === o.value}
                onClick={() => onChange(o.value)}
                className={`rounded-xl border px-3 py-2.5 text-sm transition-all ${value === o.value
                    ? 'bg-accent/20 border-accent text-primary shadow-glow'
                    : 'bg-surface border-border text-secondary hover:border-accent/50 hover:text-primary'
                    }`}
            >
                <div className="font-medium">{o.label}</div>
                {o.hint && <div className="text-xs text-secondary mt-0.5">{o.hint}</div>}
            </button>
        ))}
    </div>
);

export const Field = ({ label, hint, children }) => (
    <div className="space-y-2">
        <div className="text-sm font-medium text-secondary">{label}</div>
        {children}
        {hint && <div className="text-xs text-secondary/80">{hint}</div>}
    </div>
);
