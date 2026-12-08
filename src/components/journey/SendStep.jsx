import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, MessageCircle, Download } from 'lucide-react';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { GlassCard } from '../ui/GlassCard';
import { t } from '../../utils/i18n';
import { buildSummary } from '../../utils/summary';
import { StepHeader, StepNav } from './common';

const TEAM_WHATSAPP = import.meta.env.VITE_TEAM_WHATSAPP || '96566305551';

const PHONE_RE = /^\+?[0-9]{8,15}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const cleanPhone = (p) => (p || '').replace(/[\s()-]/g, '');

// JSON export is for our team only: open the app with ?admin=1.
const isAdmin = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('admin');

const SendStep = ({ state, updateContact, onBack, onNewRequest }) => {
    const { language, contact, project } = state;
    const tl = (k) => t(language, k);
    const [touched, setTouched] = useState(false);
    const [sent, setSent] = useState(false);
    const [copied, setCopied] = useState(false);

    const errors = {
        name: !contact.name.trim() ? tl('required') : null,
        phone: !contact.phone.trim() ? tl('required') : !PHONE_RE.test(cleanPhone(contact.phone)) ? tl('phoneInvalid') : null,
        // Company and email are optional; an email, when given, must be valid.
        email: contact.email.trim() && !EMAIL_RE.test(contact.email.trim()) ? tl('emailInvalid') : null,
    };
    const valid = Object.values(errors).every(e => !e);
    const show = (field) => (touched ? errors[field] : null);

    const openWhatsApp = () => {
        const text = encodeURIComponent(buildSummary(state));
        window.open(`https://wa.me/${TEAM_WHATSAPP}?text=${text}`, '_blank');
    };

    const handleSend = () => {
        setTouched(true);
        if (!valid) return;
        openWhatsApp();
        setSent(true);
    };

    const handleCopy = async () => {
        await navigator.clipboard.writeText(buildSummary(state));
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const downloadJSON = () => {
        const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `journey_${(project.projectName || 'export').replace(/\s+/g, '_')}.json`;
        a.click();
        URL.revokeObjectURL(a.href);
    };

    if (sent) {
        return (
            <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-xl mx-auto text-center py-10">
                <div className="w-20 h-20 mx-auto bg-green-500/10 border border-green-500/30 rounded-[1.75rem] flex items-center justify-center mb-6">
                    <Check className="text-green-500 w-10 h-10" />
                </div>
                <h1 className="text-3xl font-bold text-primary mb-3">{tl('sentTitle')}</h1>
                <p className="text-secondary mb-8">{tl('sentHint')}</p>
                <div className="flex flex-col sm:flex-row justify-center gap-3">
                    <Button variant="secondary" icon={<MessageCircle size={16} />} onClick={openWhatsApp}>{tl('reopenWhatsApp')}</Button>
                    <Button variant="ghost" icon={copied ? <Check size={16} /> : <Copy size={16} />} onClick={handleCopy}>{copied ? tl('summaryCopied') : tl('copySummary')}</Button>
                    {isAdmin && <Button variant="ghost" icon={<Download size={16} />} onClick={downloadJSON}>{tl('downloadJSON')}</Button>}
                </div>
                <button onClick={onNewRequest} className="mt-10 text-sm text-secondary underline hover:text-primary">{tl('newRequest')}</button>
            </motion.div>
        );
    }

    return (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="w-full max-w-xl mx-auto">
            <StepHeader title={tl('sendTitle')} hint={tl('sendHint')} />
            <GlassCard className="space-y-5">
                <Input label={tl('contactName')} autoComplete="name" value={contact.name} onChange={(e) => updateContact('name', e.target.value)} error={show('name')} />
                <Input label={tl('contactPhone')} type="tel" dir="ltr" autoComplete="tel" placeholder={tl('contactPhonePlaceholder')} value={contact.phone} onChange={(e) => updateContact('phone', e.target.value)} error={show('phone')} />
                <Input label={`${tl('contactCompany')} ${tl('optional')}`} autoComplete="organization" value={contact.company} onChange={(e) => updateContact('company', e.target.value)} />
                <Input label={`${tl('contactEmail')} ${tl('optional')}`} type="email" dir="ltr" autoComplete="email" value={contact.email} onChange={(e) => updateContact('email', e.target.value)} error={show('email')} />
                <div className="flex flex-col gap-1.5">
                    <label htmlFor="contact-notes" className="text-sm font-medium text-secondary">{tl('contactNotes')}</label>
                    <textarea
                        id="contact-notes"
                        className="w-full min-h-[90px] bg-surface border border-border rounded-xl px-4 py-3 text-primary focus:outline-none focus:ring-2 focus:ring-accent/50 resize-y"
                        value={contact.notes}
                        onChange={(e) => updateContact('notes', e.target.value)}
                    />
                </div>
            </GlassCard>
            <StepNav language={language} onBack={onBack} onNext={handleSend} nextLabel={tl('sendRequest')} />
        </motion.div>
    );
};

export default SendStep;
