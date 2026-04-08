import React from 'react';
import { motion } from 'framer-motion';

export const Button = ({
    children,
    variant = 'primary',
    size = 'md',
    className = '',
    icon,
    isLoading,
    ...props
}) => {
    const baseStyles = "relative inline-flex items-center justify-center font-semibold transition-all duration-300 rounded-xl overflow-hidden";

    const variants = {
        primary: "bg-accent/10 text-accent border border-accent/30 hover:bg-accent hover:text-white hover:shadow-glow hover:border-accent",
        secondary: "bg-surface text-primary border border-border hover:border-accent/50 hover:bg-elevated",
        ghost: "text-secondary hover:text-primary hover:bg-elevated",
        danger: "bg-red-500/10 text-red-500 border border-red-500/30 hover:bg-red-500 hover:text-white shadow-[0_0_10px_rgba(239,68,68,0.2)]",
    };

    const sizes = {
        sm: "px-3 py-1.5 text-sm",
        md: "px-5 py-2.5 text-base",
        lg: "px-8 py-4 text-lg",
    };

    return (
        <motion.button
            whileTap={{ scale: 0.97 }}
            className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className} disabled:opacity-50 disabled:cursor-not-allowed`}
            disabled={isLoading || props.disabled}
            {...props}
        >
            {isLoading ? (
                <span className="mr-2 animate-spin w-4 h-4 border-2 border-current border-t-transparent rounded-full" />
            ) : icon ? (
                <span className="flex items-center gap-2">
                    {icon}
                    {children}
                </span>
            ) : (
                children
            )}
        </motion.button>
    );
};
