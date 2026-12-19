import { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useStudio, briefOf } from './lib/useStudio';
import { strings, num } from './lib/i18n';
import { generateJourney, refineJourney, saveJourney } from './lib/api';
import { sanitizeStages } from '../shared/journey.js';
import { Atmosphere, GlowLogo, LoadingOverlay } from './components/ui';
import Intro from './screens/Intro';
import Identity from './screens/Identity';
import Details from './screens/Details';
import Crafting from './screens/Crafting';
import Reveal from './screens/Reveal';
import Approve from './screens/Approve';
import Done from './screens/Done';
import Admin from './screens/Admin';
import Shared from './screens/Shared';

// Progress bar position of each screen (intro and done have none).
const STEP_OF = { identity: 1, details: 2, crafting: 3, reveal: 3, approve: 4 };
// Shared result page: /j/<slug> (or #j=<slug> where only the hash survives).
const sharedSlug = () => {
  const m = window.location.pathname.match(/\/j\/([^/?#]+)/) || window.location.hash.match(/^#j=([^&]+)/);
  return m ? decodeURIComponent(m[1]) : '';
};
const isAdminRoute = () => window.location.pathname.replace(/\/+$/, '').endsWith('/admin') || window.location.hash === '#admin';

const App = () => {
  const { state, set, go: goNow, setDetail, setContact, chooseNiche, reset: resetNow } = useStudio();
  const [loading, setLoading] = useState(false);
  // Page changes pass through a short loading moment with the turning logo.
  // The design screen has its own animation, so it goes straight there.
  const go = (screen) => {
    if (screen === 'crafting' || screen === state.screen) return goNow(screen);
    setLoading(true);
    setTimeout(() => { goNow(screen); setTimeout(() => setLoading(false), 250); }, 900);
  };
  const reset = () => {
    setLoading(true);
    setTimeout(() => { resetNow(); setTimeout(() => setLoading(false), 250); }, 900);
  };
  const lang = state.language;
  const S = strings(lang);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [admin] = useState(isAdminRoute);
  const [shared] = useState(sharedSlug);

  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }); }, [state.screen]);

  const errorText = (e) => (e?.status === 429 ? S.rateLimited : S.refineFailed);

  const design = async () => {
    setError('');
    go('crafting');
    try {
      // Keep the design animation on screen long enough to be enjoyed, even
      // when the template answers instantly.
      const [journey] = await Promise.all([generateJourney(briefOf(state)), new Promise(r => setTimeout(r, 5200))]);
      set({ journey, screen: 'reveal', saved: null });
    } catch (e) {
      setError(errorText(e));
      go(state.journey ? 'reveal' : 'details');
    }
  };

  const refine = async (request) => {
    setBusy(true);
    setError('');
    try {
      const journey = await refineJourney(briefOf(state), state.journey.stages, request);
      set({ journey });
      return true;
    } catch (e) {
      setError(errorText(e));
      return false;
    } finally {
      setBusy(false);
    }
  };

  // Direct edits from the journey map (text, options, routes, delete).
  const editStages = (stages) => {
    setError('');
    set(s => ({ journey: { ...s.journey, stages: sanitizeStages(stages, s.platform, s.language) } }));
  };

  // AI rework of a single stage, leaving the rest as it is.
  const aiEditStage = (stage, request) => refine(
    `Change only the stage "${stage.title}" (id: ${stage.id}): ${request}. Keep every other stage exactly as it is.`,
  );

  const confirm = async () => {
    const saved = await saveJourney({ ...briefOf(state), contact: state.contact, journey: state.journey }, state.saved);
    set({ saved: { slug: saved.slug, editKey: saved.editKey, whatsapp: saved.whatsapp || state.saved?.whatsapp || null }, screen: 'done' });
  };

  const step = STEP_OF[state.screen];
  const hasDraft = Boolean(state.company || state.niche);

  const screen = () => {
    switch (state.screen) {
      case 'identity':
        return <Identity key="identity" lang={lang} state={state} set={set} chooseNiche={chooseNiche} onNext={() => go('details')} />;
      case 'details':
        return (
          <div key="details">
            {error && <p className="mb-6 rounded-2xl border border-[#e8a598]/30 bg-[#e8a598]/5 px-5 py-3 text-sm text-[#e8c3b8]">{error}</p>}
            <Details lang={lang} state={state} set={set} setDetail={setDetail} onBack={() => go('identity')} onDesign={design} />
          </div>
        );
      case 'crafting':
        return <Crafting key="crafting" lang={lang} company={state.company} />;
      case 'reveal':
        return (
          <Reveal key="reveal" lang={lang} state={state} busy={busy} error={error}
            onRefine={refine} onEditStages={editStages} onAiEditStage={aiEditStage} onRegenerate={design} onApprove={() => go('approve')} onBack={() => go('details')} />
        );
      case 'approve':
        return <Approve key="approve" lang={lang} state={state} setContact={setContact} onBack={() => go('reveal')} onConfirm={confirm} />;
      case 'done':
        return <Done key="done" lang={lang} state={state} onNew={reset} />;
      default:
        return (
          <Intro key="intro" lang={lang} hasDraft={hasDraft}
            onStart={() => go('identity')}
            onResume={() => go(state.saved ? 'done' : state.journey ? 'reveal' : 'identity')}
            onNew={reset} />
        );
    }
  };

  return (
    <div className="relative flex min-h-[100dvh] flex-col">
      <Atmosphere />
      <LoadingOverlay show={loading} />

      <header className="sticky top-0 z-50">
        <div className="absolute inset-0 bg-obsidian/55 backdrop-blur-xl [mask-image:linear-gradient(180deg,#000_70%,transparent)]" />
        <div className="relative mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 md:px-8">
          <button onClick={() => { if (shared) window.location.href = import.meta.env.BASE_URL; else if (!admin) go('intro'); }} className="flex items-center gap-3 text-start">
            <GlowLogo size={34} />
            <span className="hidden sm:block">
              <span className="block font-serif text-lg italic leading-none text-gold-100">{S.brand}</span>
              <span className="mt-1 block text-[11px] text-smoke">{S.brandSub}</span>
            </span>
          </button>

          {!admin && !shared && step && (
            <nav aria-label="progress" className="flex items-center gap-2 md:gap-3">
              {S.steps.map((label, i) => {
                const n = i + 1;
                const active = n === step;
                const done = n < step;
                return (
                  <div key={label} className="flex items-center gap-2 md:gap-3">
                    <div className="flex items-center gap-2">
                      <span className={`flex h-7 w-7 items-center justify-center rounded-full border text-[11px] transition-all duration-500 ${active ? 'border-gold-200 bg-gold-200 text-obsidian shadow-[0_0_18px_rgba(233,211,160,.55)]' : done ? 'border-gold-300/60 text-gold-200' : 'border-line text-smoke'}`}>
                        {num(n, lang)}
                      </span>
                      <span className={`hidden text-xs lg:block ${active ? 'text-ivory' : 'text-smoke'}`}>{label}</span>
                    </div>
                    {n < S.steps.length && <span className={`h-px w-4 md:w-8 ${done ? 'bg-gold-300/60' : 'bg-line'}`} />}
                  </div>
                );
              })}
            </nav>
          )}

          <button onClick={() => set({ language: lang === 'ar' ? 'en' : 'ar' })}
            className="btn-ghost h-9 rounded-full px-4 text-xs tracking-wide">
            {S.langSwitch}
          </button>
        </div>
      </header>

      <main className="relative mx-auto w-full max-w-6xl flex-1 px-5 pb-24 pt-8 md:px-8 md:pt-14">
        {shared ? <Shared slug={shared} lang={lang} /> : admin ? <Admin lang={lang} /> : <AnimatePresence mode="wait">{screen()}</AnimatePresence>}
      </main>

      <footer className="relative pb-8 text-center text-[11px] text-smoke">
        <div className="gold-line mx-auto mb-5 w-40 opacity-50" />
        © {new Date().getFullYear()} Elegant Options
      </footer>
    </div>
  );
};

export default App;
