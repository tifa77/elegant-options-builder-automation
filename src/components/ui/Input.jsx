import React from 'react';

export const Input = React.forwardRef(({ label, error, className = '', ...props }, ref) => {
    return (
        <div className={`flex flex-col gap-1.5 ${className}`}>
            {label && <label className="text-sm font-medium text-secondary ml-1 rtl:mr-1 rtl:ml-0">{label}</label>}
            <input
                ref={ref}
                className={`w-full bg-surface border rounded-xl px-4 py-3 text-primary placeholder-secondary/50 focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent transition-all ${error ? 'border-red-500' : 'border-border'
                    }`}
                {...props}
            />
            {error && <span className="text-xs text-red-500 ml-1 rtl:mr-1 rtl:ml-0">{error}</span>}
        </div>
    );
});

Input.displayName = 'Input';
