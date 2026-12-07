import React from 'react';
import { motion } from 'framer-motion';
import { Input } from '../ui/Input';
import { GlassCard } from '../ui/GlassCard';
import { t } from '../../utils/i18n';
import { StepHeader, StepNav, Segmented, Field } from './common';

// Only the questions that matter for the chosen goals are shown. Every
// answer has a sensible default (see DEFAULT_DETAILS), so nothing blocks Next.
const DetailsStep = ({ state, updateDetails, onBack, onNext }) => {
    const { language, project } = state;
    const d = project.details;
    const goals = project.goals || [];
    const has = (g) => goals.includes(g);
    const tl = (k) => t(language, k);

    const Section = ({ title, children }) => (
        <GlassCard className="space-y-5">
            <h2 className="text-lg font-bold text-accent">{title}</h2>
            {children}
        </GlassCard>
    );

    const linkInput = (field, label) => (
        <Input
            label={label}
            type="url"
            dir="ltr"
            placeholder="https://"
            value={d[field]}
            onChange={(e) => updateDetails(field, e.target.value)}
        />
    );

    const toggleLeadField = (f) => {
        const cur = d.leadFields || [];
        updateDetails('leadFields', cur.includes(f) ? cur.filter(x => x !== f) : [...cur, f]);
    };

    return (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="w-full max-w-3xl mx-auto">
            <StepHeader title={tl('detailsTitle')} hint={tl('detailsHint')} />

            <div className="space-y-5">
                {Section({
                    title: tl('secGeneral'),
                    children: (
                        <>
                            <Field label={tl('toneLabel')}>
                                <Segmented
                                    ariaLabel={tl('toneLabel')}
                                    value={d.tone}
                                    onChange={(v) => updateDetails('tone', v)}
                                    options={[
                                        { value: 'formal', label: tl('toneFormal'), hint: tl('toneFormalEx') },
                                        { value: 'friendly', label: tl('toneFriendly'), hint: tl('toneFriendlyEx') },
                                        { value: 'short', label: tl('toneShort'), hint: tl('toneShortEx') },
                                    ]}
                                />
                            </Field>
                            <Field label={tl('hoursLabel')}>
                                <Segmented
                                    ariaLabel={tl('hoursLabel')}
                                    value={d.hoursDays}
                                    onChange={(v) => updateDetails('hoursDays', v)}
                                    options={[
                                        { value: 'daily', label: tl('daysDaily') },
                                        { value: 'sunThu', label: tl('daysSunThu') },
                                        { value: 'satThu', label: tl('daysSatThu') },
                                    ]}
                                />
                                <div className="grid grid-cols-2 gap-3">
                                    <Input label={tl('hoursFrom')} type="time" dir="ltr" value={d.hoursFrom} onChange={(e) => updateDetails('hoursFrom', e.target.value)} />
                                    <Input label={tl('hoursTo')} type="time" dir="ltr" value={d.hoursTo} onChange={(e) => updateDetails('hoursTo', e.target.value)} />
                                </div>
                            </Field>
                            <Field label={tl('handoffLabel')}>
                                <Segmented
                                    ariaLabel={tl('handoffLabel')}
                                    value={d.handoffWhen}
                                    onChange={(v) => updateDetails('handoffWhen', v)}
                                    options={[
                                        { value: 'always', label: tl('handoffAlways') },
                                        { value: 'hours', label: tl('handoffHours') },
                                    ]}
                                />
                            </Field>
                        </>
                    ),
                })}

                {has('appointments') && Section({
                    title: tl('goalAppointments'),
                    children: (
                        <>
                            <Field label={tl('bookingMethodLabel')}>
                                <Segmented
                                    ariaLabel={tl('bookingMethodLabel')}
                                    value={d.bookingMethod}
                                    onChange={(v) => updateDetails('bookingMethod', v)}
                                    options={[
                                        { value: 'collect', label: tl('bookingCollect') },
                                        { value: 'link', label: tl('bookingLinkOpt') },
                                        { value: 'staff', label: tl('bookingStaff') },
                                    ]}
                                />
                            </Field>
                            {d.bookingMethod === 'link' && linkInput('bookingLink', tl('bookingLinkLabel'))}
                        </>
                    ),
                })}

                {((has('appointments') && d.bookingMethod === 'collect') || has('newLeads')) && Section({
                    title: tl('servicesLabel'),
                    children: (
                        <Field hint={tl('servicesHint')}>
                            <Input value={d.services} onChange={(e) => updateDetails('services', e.target.value)} />
                        </Field>
                    ),
                })}

                {has('sales') && Section({
                    title: tl('goalSales'),
                    children: (
                        <>
                            {linkInput('storeLink', tl('storeLinkLabel'))}
                            <Field label={tl('fulfilmentLabel')}>
                                <Segmented
                                    ariaLabel={tl('fulfilmentLabel')}
                                    value={d.fulfilment}
                                    onChange={(v) => updateDetails('fulfilment', v)}
                                    options={[
                                        { value: 'delivery', label: tl('fulfilDelivery') },
                                        { value: 'pickup', label: tl('fulfilPickup') },
                                        { value: 'both', label: tl('fulfilBoth') },
                                    ]}
                                />
                            </Field>
                        </>
                    ),
                })}

                {has('support') && Section({
                    title: tl('goalSupport'),
                    children: (
                        <>
                            <Field hint={tl('branchesHint')} label={tl('branchesLabel')}>
                                <Input value={d.branches} onChange={(e) => updateDetails('branches', e.target.value)} />
                            </Field>
                            {linkInput('locationLink', tl('locationLinkLabel'))}
                        </>
                    ),
                })}

                {has('newLeads') && Section({
                    title: tl('goalNewLeads'),
                    children: (
                        <Field label={tl('leadFieldsLabel')}>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                                {['name', 'phone', 'location', 'email'].map(f => {
                                    const on = (d.leadFields || []).includes(f);
                                    return (
                                        <button
                                            key={f}
                                            type="button"
                                            aria-pressed={on}
                                            onClick={() => toggleLeadField(f)}
                                            className={`rounded-xl border px-3 py-2.5 text-sm transition-all ${on ? 'bg-accent/20 border-accent text-primary' : 'bg-surface border-border text-secondary hover:border-accent/50'}`}
                                        >
                                            {tl(`field${f[0].toUpperCase()}${f.slice(1)}`)}
                                        </button>
                                    );
                                })}
                            </div>
                        </Field>
                    ),
                })}

                {has('reviews') && Section({
                    title: tl('goalReviews'),
                    children: linkInput('reviewLink', tl('reviewLinkLabel')),
                })}
            </div>

            <StepNav language={language} onBack={onBack} onNext={onNext} />
        </motion.div>
    );
};

export default DetailsStep;
