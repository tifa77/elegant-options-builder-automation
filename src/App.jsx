import React, { useEffect } from 'react';
import { useJourneyState } from './hooks/useJourneyState';
import { t } from './utils/i18n';
import { Button } from './components/ui/Button';
import { Undo2, Redo2, RotateCcw } from 'lucide-react';

import Step0Language from './components/wizard/Step0Language';
import Step1Setup from './components/wizard/Step1Setup';
import Step2Goals from './components/wizard/Step2Goals';
import Step3SmartQuestions from './components/wizard/Step3SmartQuestions';
import Step4Builder from './components/wizard/Step4Builder';
import Step5Simulator from './components/wizard/Step5Simulator';
import Step6Approval from './components/wizard/Step6Approval';

const App = () => {
  const { state, canUndo, canRedo, undo, redo, setLanguage, setStep, updateProject, updateState, resetJourney } = useJourneyState();

  // Set direction based on language
  useEffect(() => {
    document.documentElement.dir = state.language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = state.language;
    // Set font family
    if (state.language === 'ar') {
      document.body.classList.add('font-arabic');
      document.body.classList.remove('font-english');
    } else {
      document.body.classList.add('font-english');
      document.body.classList.remove('font-arabic');
    }
  }, [state.language]);

  const handleStartOver = () => {
    if (window.confirm(t(state.language, 'confirmStartOver'))) resetJourney();
  };

  const toggleLanguage = () => {
    setLanguage(state.language === 'ar' ? 'en' : 'ar');
  };

  const renderStep = () => {
    switch (state.step) {
      case 0:
        return <Step0Language state={state} setStep={setStep} setLanguage={setLanguage} />;
      case 1:
        return <Step1Setup state={state} setStep={setStep} updateProject={updateProject} />;
      case 2:
        return <Step2Goals state={state} setStep={setStep} updateProject={updateProject} />;
      case 3:
        return <Step3SmartQuestions state={state} setStep={setStep} updateProject={updateProject} />;
      case 4:
        return <Step4Builder state={state} setStep={setStep} updateState={updateState} />;
      case 5:
        return <Step5Simulator state={state} setStep={setStep} />;
      case 6:
        return <Step6Approval state={state} setStep={setStep} />;
      default:
        return <Step0Language state={state} setStep={setStep} setLanguage={setLanguage} />;
    }
  };

  return (
    <div className="min-h-screen relative pb-20 overflow-x-hidden selection:bg-accent/30">

      {/* Top Bar Navigation (Undo / Redo / Lang) */}
      <header className="fixed top-0 left-0 right-0 p-4 flex justify-between items-center z-50 pointer-events-none">
        <div className="flex gap-2 pointer-events-auto">
          <Button
            variant="ghost"
            size="sm"
            onClick={undo}
            disabled={!canUndo}
            className="bg-surface/50 backdrop-blur"
            title={t(state.language, 'undo')}
            aria-label={t(state.language, 'undo')}
          >
            <Undo2 size={18} />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={redo}
            disabled={!canRedo}
            className="bg-surface/50 backdrop-blur"
            title={t(state.language, 'redo')}
            aria-label={t(state.language, 'redo')}
          >
            <Redo2 size={18} />
          </Button>
          {state.step > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleStartOver}
              className="bg-surface/50 backdrop-blur"
              title={t(state.language, 'startOver')}
              aria-label={t(state.language, 'startOver')}
            >
              <RotateCcw size={18} />
            </Button>
          )}
        </div>

        {state.step > 0 && (
          <div className="pointer-events-auto">
            <Button variant="ghost" size="sm" onClick={toggleLanguage} className="bg-surface/50 backdrop-blur font-medium">
              {state.language === 'ar' ? 'EN' : 'عربي'}
            </Button>
          </div>
        )}
      </header>

      {/* Stepper Indicator (Step 1..Step 6) */}
      {state.step > 0 && (
        <div className="w-full pt-20 px-4 md:px-8 max-w-5xl mx-auto mb-8 flex justify-center gap-1 md:gap-2">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div
              key={i}
              className={`h-1.5 md:h-2 rounded-full transition-all duration-500 ${i === state.step ? 'w-12 md:w-16 bg-accent shadow-glow' :
                i < state.step ? 'w-8 bg-accent/40' : 'w-8 bg-surface border border-border/50'
                }`}
            />
          ))}
        </div>
      )}

      {/* Main Content Area */}
      <main className={`w-full max-w-5xl mx-auto px-4 ${state.step === 0 ? 'pt-20 md:pt-32' : ''}`}>
        {renderStep()}
      </main>

      {/* Persistent Brand Footer */}
      <footer className="fixed bottom-0 left-0 right-0 p-4 md:p-6 flex justify-center md:justify-start pointer-events-none z-50 bg-gradient-to-t from-background to-transparent">
        <div className="flex items-center gap-3 opacity-70 hover:opacity-100 transition-opacity pointer-events-auto backdrop-blur-sm rounded-xl p-2 px-4 shadow-[0_0_15px_rgba(0,0,0,0.5)] bg-surface/30">
          <div className="w-8 h-8 rounded-full bg-accent/20 border border-accent/50 flex items-center justify-center shadow-glow">
            <div className="w-4 h-4 bg-accent rounded-full animate-pulse" />
          </div>
          <span className="text-sm font-medium tracking-wide text-primary">
            {t(state.language, 'poweredBy')}
          </span>
        </div>
      </footer>
    </div>
  );
};

export default App;
