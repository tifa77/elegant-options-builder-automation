import React, { useEffect } from 'react';
import { Undo2, Redo2, RotateCcw } from 'lucide-react';
import { useJourneyState } from './hooks/useJourneyState';
import { t } from './utils/i18n';
import { generateFlow, flowSourceKey } from './utils/flowGenerator';
import { Button } from './components/ui/Button';

import WelcomeStep from './components/journey/WelcomeStep';
import BusinessStep from './components/journey/BusinessStep';
import GoalsStep from './components/journey/GoalsStep';
import DetailsStep from './components/journey/DetailsStep';
import PreviewStep from './components/journey/PreviewStep';
import SendStep from './components/journey/SendStep';

// Screens after the welcome screen, shown in the progress bar.
const STEPS = ['stepBusiness', 'stepGoals', 'stepDetails', 'stepPreview', 'stepSend'];
const PREVIEW_STEP = 4;

const App = () => {
  const {
    state, canUndo, canRedo, undo, redo, setLanguage, setStep, updateState,
    updateProject, updateDetails, updateContact, setStages, setGeneratedFlow, resetJourney,
  } = useJourneyState();
  const { language, step } = state;

  // Set direction based on language
  useEffect(() => {
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
    document.body.classList.toggle('font-arabic', language === 'ar');
    document.body.classList.toggle('font-english', language !== 'ar');
  }, [language]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [step]);

  const buildFlow = (lang = language) => {
    setGeneratedFlow(generateFlow({ project: state.project, language: lang }), flowSourceKey(state.project, lang));
  };

  // Entering the preview: build the bot from the answers, unless the client
  // already edited it by hand (then the preview offers to rebuild).
  const goToPreview = () => {
    const key = flowSourceKey(state.project, language);
    if (state.stages.length === 0 || (!state.flowEdited && key !== state.flowKey)) buildFlow();
    setStep(PREVIEW_STEP);
  };

  const toggleLanguage = () => {
    const next = language === 'ar' ? 'en' : 'ar';
    setLanguage(next);
    // An untouched generated bot follows the interface language.
    if (step === PREVIEW_STEP && !state.flowEdited) buildFlow(next);
  };

  const handleStartOver = () => {
    if (window.confirm(t(language, 'confirmStartOver'))) resetJourney();
  };

  const hasDraft = Boolean(state.project.projectName || state.project.niche);

  const renderStep = () => {
    switch (step) {
      case 1:
        return <BusinessStep state={state} updateState={updateState} onBack={() => setStep(0)} onNext={() => setStep(2)} />;
      case 2:
        return <GoalsStep state={state} updateProject={updateProject} onBack={() => setStep(1)} onNext={() => setStep(3)} />;
      case 3:
        return <DetailsStep state={state} updateDetails={updateDetails} onBack={() => setStep(2)} onNext={goToPreview} />;
      case 4:
        return (
          <PreviewStep
            state={state}
            currentFlowKey={flowSourceKey(state.project, language)}
            setStages={setStages}
            rebuildFlow={() => buildFlow()}
            keepEdits={() => updateState({ flowKey: flowSourceKey(state.project, language) })}
            onBack={() => setStep(3)}
            onNext={() => setStep(5)}
          />
        );
      case 5:
        return <SendStep state={state} updateContact={updateContact} onBack={() => setStep(PREVIEW_STEP)} onNewRequest={resetJourney} />;
      default:
        return <WelcomeStep language={language} hasDraft={hasDraft} onStart={() => setStep(1)} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden selection:bg-accent/30">
      {/* Top bar: undo / redo / start over, and the language switch */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur border-b border-border/40">
        <div className="max-w-6xl mx-auto px-4 py-3 flex justify-between items-center gap-3">
          <div className="flex gap-1">
            {step > 0 && (
              <>
                <Button variant="ghost" size="sm" onClick={undo} disabled={!canUndo} title={t(language, 'undo')} aria-label={t(language, 'undo')}>
                  <Undo2 size={18} />
                </Button>
                <Button variant="ghost" size="sm" onClick={redo} disabled={!canRedo} title={t(language, 'redo')} aria-label={t(language, 'redo')}>
                  <Redo2 size={18} />
                </Button>
                <Button variant="ghost" size="sm" onClick={handleStartOver} title={t(language, 'startOver')} aria-label={t(language, 'startOver')}>
                  <RotateCcw size={18} />
                </Button>
              </>
            )}
          </div>
          <Button variant="ghost" size="sm" onClick={toggleLanguage} className="font-medium">
            {language === 'ar' ? 'EN' : 'عربي'}
          </Button>
        </div>

        {/* Progress: one segment per screen, current screen named */}
        {step > 0 && (
          <div className="max-w-6xl mx-auto px-4 pb-3">
            <div className="flex gap-1.5" aria-hidden="true">
              {STEPS.map((_, i) => (
                <div
                  key={i}
                  className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${i + 1 === step ? 'bg-accent shadow-glow' : i + 1 < step ? 'bg-accent/40' : 'bg-surface border border-border/50'}`}
                />
              ))}
            </div>
            <div className="mt-1.5 text-xs text-secondary">
              {step}/{STEPS.length} · {t(language, STEPS[step - 1])}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 pt-6 md:pt-10">
        {renderStep()}
      </main>

      <footer className="py-6 flex justify-center">
        <div className="flex items-center gap-3 opacity-70 text-sm text-primary">
          <span className="w-2.5 h-2.5 bg-accent rounded-full animate-pulse" />
          {t(language, 'poweredBy')}
        </div>
      </footer>
    </div>
  );
};

export default App;
