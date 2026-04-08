import { useState, useCallback, useEffect } from 'react';

const MAX_HISTORY = 50;

const defaultState = {
    language: 'ar',
    step: 0, // current wizard step
    project: {
        projectName: '',
        niche: '',
        platform: 'whatsapp',
        goals: [],
        smartAnswers: {
            behavior: [],
            tone: [],
            priorities: []
        }
    },
    stages: []
};

// Helper: deep clone to avoid reference mutations
const deepClone = (obj) => JSON.parse(JSON.stringify(obj));

export const useJourneyState = () => {
    const [state, setState] = useState(() => {
        const saved = localStorage.getItem('eo_draft');
        return saved ? JSON.parse(saved) : defaultState;
    });

    const [history, setHistory] = useState([deepClone(state)]);
    const [historyIndex, setHistoryIndex] = useState(0);

    // Auto-save draft
    useEffect(() => {
        const timeout = setTimeout(() => {
            localStorage.setItem('eo_draft', JSON.stringify(state));
        }, 500);
        return () => clearTimeout(timeout);
    }, [state]);

    const saveSnapshot = useCallback((newState) => {
        setHistory(prev => {
            const newHistory = prev.slice(0, historyIndex + 1);
            newHistory.push(deepClone(newState));
            if (newHistory.length > MAX_HISTORY) {
                newHistory.shift();
            }
            return newHistory;
        });
        setHistoryIndex(prev => Math.min(prev + 1, MAX_HISTORY - 1));
    }, [historyIndex]);

    const updateState = useCallback((updates, skipSnapshot = false) => {
        setState(prev => {
            const newState = typeof updates === 'function' ? updates(prev) : { ...prev, ...updates };
            if (!skipSnapshot) {
                saveSnapshot(newState);
            }
            return newState;
        });
    }, [saveSnapshot]);

    const undo = useCallback(() => {
        if (historyIndex > 0) {
            const newIndex = historyIndex - 1;
            setHistoryIndex(newIndex);
            setState(deepClone(history[newIndex]));
        }
    }, [history, historyIndex]);

    const redo = useCallback(() => {
        if (historyIndex < history.length - 1) {
            const newIndex = historyIndex + 1;
            setHistoryIndex(newIndex);
            setState(deepClone(history[newIndex]));
        }
    }, [history, historyIndex]);

    // Specific updaters
    const setLanguage = (lang) => updateState({ language: lang });
    const setStep = (step) => updateState({ step });
    const updateProject = (field, value) => {
        updateState(prev => ({
            ...prev,
            project: { ...prev.project, [field]: value }
        }));
    };
    const setStages = (stages) => updateState({ stages });

    return {
        state,
        canUndo: historyIndex > 0,
        canRedo: historyIndex < history.length - 1,
        undo,
        redo,
        updateState,
        setLanguage,
        setStep,
        updateProject,
        setStages
    };
};
