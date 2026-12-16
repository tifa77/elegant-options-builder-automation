import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Lock, Search, X, LogOut, Phone as PhoneIcon, Mail } from 'lucide-react';
import { strings, num } from '../lib/i18n';
import { adminList } from '../lib/api';
import { getNiche } from '../../shared/niches.js';
import { Screen, GoldButton, GhostButton } from '../components/ui';
import Blueprint from '../components/Blueprint';
import ExportPanel from '../components/ExportPanel';
import PhoneSim from '../components/Phone';
import { textDir } from '../lib/textDir';

const PW_KEY = 'eo_admin_pw';

// Team dashboard: every approved journey, saved under the client's company.
const Admin = ({ lang }) => {
    const S = strings(lang);
    const A = S.admin;
    const [pw, setPw] = useState(() => sessionStorage.getItem(PW_KEY) || '');
    const [data, setData] = useState(null);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const [query, setQuery] = useState('');
    const [open, setOpen] = useState(null);

    const load = async (password) => {
        setBusy(true);
        setError('');
        try {
            const d = await adminList(password);
            sessionStorage.setItem(PW_KEY, password);
            setData(d);
        } catch (e) {
            sessionStorage.removeItem(PW_KEY);
            setError(e.status === 401 ? A.wrong : e.message);
        } finally { setBusy(false); }
    };

    useEffect(() => {
        if (pw) load(pw);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const list = useMemo(() => (data?.journeys || []).filter(j => !query || `${j.company} ${j.slug}`.toLowerCase().includes(query.toLowerCase())), [data, query]);
    const date = (iso) => new Date(iso).toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

    if (!data) {
        return (
            <Screen className="mx-auto flex min-h-[60vh] max-w-sm flex-col justify-center">
                <form onSubmit={e => { e.preventDefault(); load(pw); }} className="glass space-y-6 rounded-[1.75rem] p-8 text-center">
                    <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-gold-300/30"><Lock size={18} className="text-gold-200" /></span>
                    <h1 className="font-display text-3xl">{A.title}</h1>
                    <input type="password" className="lux-input text-center" placeholder={A.password} value={pw} onChange={e => setPw(e.target.value)} autoFocus />
                    {error && <p className="text-sm text-[#e8a598]">{error}</p>}
                    <GoldButton type="submit" loading={busy} disabled={!pw || busy} className="w-full">{A.enter}</GoldButton>
                </form>
            </Screen>
        );
    }

    return (
        <Screen>
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="eyebrow mb-3">{A.count(num(data.journeys.length, lang))}</p>
                    <h1 className="gold-text font-display text-5xl">{A.title}</h1>
                </div>
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <Search size={15} className="absolute top-1/2 start-4 -translate-y-1/2 text-smoke" />
                        <input dir={textDir(query)} className="lux-field h-11 w-64 !py-0 ps-10" placeholder={A.search} value={query} onChange={e => setQuery(e.target.value)} />
                    </div>
                    <GhostButton size="md" onClick={() => { sessionStorage.removeItem(PW_KEY); setData(null); setPw(''); }}><LogOut size={15} /> {A.logout}</GhostButton>
                </div>
            </div>
            {!data.persistent && <p className="mb-6 rounded-2xl border border-[#e8a598]/30 bg-[#e8a598]/5 px-5 py-3 text-sm text-[#e8c3b8]">{A.memoryWarn}</p>}
            {list.length === 0 ? (
                <p className="py-20 text-center text-mist">{A.empty}</p>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {list.map(j => (
                        <button key={j.slug} onClick={() => setOpen(j)} className="glass group rounded-2xl p-6 text-start transition-all hover:-translate-y-0.5 hover:!border-gold-300/40">
                            <div className="flex items-start justify-between gap-3">
                                <h2 className="font-display text-xl text-ivory">{j.company}</h2>
                                <span className="shrink-0 rounded-full border border-line px-2.5 py-0.5 text-[11px] text-mist">{getNiche(j.niche).name[lang]}</span>
                            </div>
                            <p className="mt-2 line-clamp-2 text-sm text-mist">{j.journey?.summary}</p>
                            <div className="mt-5 flex items-center justify-between text-xs text-smoke">
                                <span>{j.contact?.name} · <span dir="ltr">{j.contact?.phone}</span></span>
                                <span>{date(j.updatedAt)}</span>
                            </div>
                        </button>
                    ))}
                </div>
            )}

            <AnimatePresence>
                {open && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[60] overflow-y-auto bg-obsidian/85 backdrop-blur-xl">
                        <div className="mx-auto max-w-6xl px-5 py-10">
                            <div className="mb-8 flex items-start justify-between gap-4">
                                <div>
                                    <p className="eyebrow mb-2" dir="ltr">EO-{open.slug.split('-').pop().toUpperCase()}</p>
                                    <h2 className="gold-text font-display text-4xl">{open.company}</h2>
                                    <div className="mt-3 flex flex-wrap gap-4 text-sm text-mist">
                                        <span>{open.contact?.name}</span>
                                        <a className="flex items-center gap-1.5 hover:text-gold-200" href={`tel:${open.contact?.phone}`} dir="ltr"><PhoneIcon size={13} /> {open.contact?.phone}</a>
                                        {open.contact?.email && <a className="flex items-center gap-1.5 hover:text-gold-200" href={`mailto:${open.contact.email}`}><Mail size={13} /> {open.contact.email}</a>}
                                    </div>
                                    {open.notes && <p className="mt-3 max-w-2xl text-sm text-ivory/80">“{open.notes}”</p>}
                                </div>
                                <GhostButton size="md" onClick={() => setOpen(null)}><X size={16} /> {A.close}</GhostButton>
                            </div>
                            <div className="mb-10"><ExportPanel record={open} language={lang} /></div>
                            <div className="grid items-start gap-10 lg:grid-cols-[360px_1fr]">
                                <PhoneSim stages={open.journey?.stages || []} platform={open.platform === 'instagram' ? 'instagram' : 'whatsapp'} language={open.language} company={open.company} />
                                <div className="glass rounded-[1.75rem] p-7"><Blueprint stages={open.journey?.stages || []} language={open.language} /></div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </Screen>
    );
};

export default Admin;
