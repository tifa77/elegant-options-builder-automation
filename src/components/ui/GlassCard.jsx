import React from 'react';
import { motion } from 'framer-motion';

export const GlassCard = ({ children, className = '', interactive = false, ...props }) => {
    const baseClass = interactive ? 'glass-panel-interactive' : 'glass-panel';

    return (
        <motion.div
            className={`${baseClass} p-6 ${className}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            {...props}
        >
            {children}
        </motion.div>
    );
};
