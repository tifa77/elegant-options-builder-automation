import { useEffect, useState } from 'react';
import { strings, num } from '../lib/i18n';
import { fetchJourney } from '../lib/api';
import Phone from '../components/Phone';
import Blueprint from '../components/Blueprint';
import { Screen, Ornament, GlowLogo } from '../components/ui';

// Read-only page for an approved journey, opened from the link the client
// receives on WhatsApp: /j/<slug>.
const Shared = ({ slug, lang }) => {
    const S = strings(lang);
    const [record, setRecord] = useState(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        fetchJourney(slug).then(setRecord, () => setFailed(true));
    }, [slug]);

    if (failed) {
        return (
            <Screen className="mx-auto max-w-xl pt-16 text-center">
                <h1 className="font-display text-3xl text-ivory">{S.shared.notFound}</h1>
                <p className="mt-4 text-mist">{S.shared.notFoundBody}</p>
            </Screen>
        );
    }
    if (!record) {
        return (
            <div className="flex justify-center pt-24"><GlowLogo size={64} speed={1.6} /></div>
        );
    }

    const stages = record.journey?.stages || [];
    const sections = new Set(stages.map(s => s.section).filter(Boolean)).size;
    const ref = `EO-${String(record.slug).split('-').pop().toUpperCase()}`;
    const platform = record.platform === 'instagram' ? 'instagram' : 'whatsapp';

    return (
        <Screen>
            <div className="mx-auto mb-14 max-w-3xl text-center">
                <p className="eyebrow mb-4">{S.shared.eyebrow}</p>
                <h1 className={`gold-text font-display text-4xl md:text-6xl ${lang === 'en' ? 'font-serif font-medium' : ''}`}>{S.revealTitle(record.company)}</h1>
                {record.journey?.summary && <p className="mx-auto mt-6 max-w-2xl text-lg leading-loose text-mist">{record.journey.summary}</p>}
                <p className="mt-5 text-sm text-smoke">
                    {S.reference}: <span dir="ltr" className="font-serif text-base tracking-[0.2em] text-gold-200">{ref}</span>
                </p>
                <Ornament className="mt-10 justify-center" />
            </div>

            <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,380px)_1fr] lg:gap-16">
                <div className="lg:sticky lg:top-28">
                    <p className="eyebrow mb-6 text-center">{S.tryIt}</p>
                    <Phone stages={stages} platform={platform} language={lang} company={record.company} />
                </div>
                <div className="glass rounded-[1.75rem] p-6 md:p-8">
                    <div className="mb-7 flex items-center justify-between">
                        <h2 className="font-display text-2xl text-ivory">{S.blueprint}</h2>
                        <span className="text-sm text-mist">
                            {sections > 1 && <>{S.sectionsCount(num(sections, lang))} · </>}{S.stagesCount(num(stages.length, lang))}
                        </span>
                    </div>
                    <Blueprint stages={stages} language={lang} platform={record.platform} />
                </div>
            </div>
        </Screen>
    );
};

export default Shared;
