import React, { useId } from 'react';

export const Input = React.forwardRef(({ label, error, className = '', id, ...props }, ref) => {
    const autoId = useId();
    const inputId = id || autoId;
    const errorId = `${inputId}-error`;
    return (
        <div className={`flex flex-col gap-1.5 ${className}`}>
            {label && <label htmlFor={inputId} className="text-sm font-medium text-secondary ms-1">{label}</label>}
            <input
                ref={ref}
                id={inputId}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? errorId : undefined}
                className={`w-full bg-surface border rounded-xl px-4 py-3 text-primary placeholder-secondary/50 focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent transition-all ${error ? 'border-red-500' : 'border-border'
                    }`}
                {...props}
            />
            {error && <span id={errorId} className="text-xs text-red-500 ms-1">{error}</span>}
        </div>
    );
});

Input.displayName = 'Input';
