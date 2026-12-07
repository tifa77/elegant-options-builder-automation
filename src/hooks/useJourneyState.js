import { useState, useCallback, useEffect, useRef } from 'react';

const MAX_HISTORY = 50;
// Changes closer together than this (e.g. typing a word) merge into one
// undo step instead of one step per keystroke.
const MERGE_WINDOW_MS = 1000;
const DRAFT_KEY = 'eo_draft';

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

const loadDraft = () => {
    try {
        const saved = localStorage.getItem(DRAFT_KEY);
        return saved ? JSON.parse(saved) : deepClone(defaultState);
    } catch {
        return deepClone(defaultState);
    }
};

// Undo/redo covers the content the client builds (project answers and
// stages). Navigation (step) and interface language are not undo steps:
// undoing never moves the client to another screen.
const contentOf = (s) => ({ project: s.project, stages: s.stages });

export const useJourneyState = () => {
    const [state, setStateRaw] = useState(loadDraft);

    // History lives in refs so it is updated outside React's state updaters
    // (updaters may run twice in StrictMode and must stay pure).
    const stateRef = useRef(state);
    const historyRef = useRef([deepClone(contentOf(state))]);
    const indexRef = useRef(0);
    const lastSnapshotAtRef = useRef(0);
    const [undoFlags, setUndoFlags] = useState({ canUndo: false, canRedo: false });

    const syncUndoFlags = useCallback(() => {
        setUndoFlags({
            canUndo: indexRef.current > 0,
            canRedo: indexRef.current < historyRef.current.length - 1,
        });
    }, []);

    const commit = useCallback((newState) => {
        stateRef.current = newState;
        setStateRaw(newState);
    }, []);

    // Auto-save draft
    useEffect(() => {
        const timeout = setTimeout(() => {
            localStorage.setItem(DRAFT_KEY, JSON.stringify(state));
        }, 500);
        return () => clearTimeout(timeout);
    }, [state]);

    const saveSnapshot = useCallback((newState) => {
        const now = Date.now();
        const snapshot = deepClone(contentOf(newState));
        let history = historyRef.current.slice(0, indexRef.current + 1);
        const merge = now - lastSnapshotAtRef.current < MERGE_WINDOW_MS && history.length > 1;

        if (merge) {
            history[history.length - 1] = snapshot;
        } else {
            history.push(snapshot);
            if (history.length > MAX_HISTORY) history = history.slice(history.length - MAX_HISTORY);
        }

        historyRef.current = history;
        indexRef.current = history.length - 1;
        lastSnapshotAtRef.current = now;
        syncUndoFlags();
    }, [syncUndoFlags]);

    const updateState = useCallback((updates, skipSnapshot = false) => {
        const prev = stateRef.current;
        const newState = typeof updates === 'function' ? updates(prev) : { ...prev, ...updates };
        commit(newState);
        if (!skipSnapshot) saveSnapshot(newState);
    }, [commit, saveSnapshot]);

    const restore = useCallback((index) => {
        indexRef.current = index;
        // A restored step should never merge with the next edit.
        lastSnapshotAtRef.current = 0;
        const prev = stateRef.current;
        commit({ ...prev, ...deepClone(historyRef.current[index]) });
        syncUndoFlags();
    }, [commit, syncUndoFlags]);

    const undo = useCallback(() => {
        if (indexRef.current > 0) restore(indexRef.current - 1);
    }, [restore]);

    const redo = useCallback(() => {
        if (indexRef.current < historyRef.current.length - 1) restore(indexRef.current + 1);
    }, [restore]);

    // Clear the saved draft and start a new request from the first screen.
    const resetJourney = useCallback(() => {
        localStorage.removeItem(DRAFT_KEY);
        const fresh = { ...deepClone(defaultState), language: stateRef.current.language };
        historyRef.current = [deepClone(contentOf(fresh))];
        indexRef.current = 0;
        lastSnapshotAtRef.current = 0;
        commit(fresh);
        syncUndoFlags();
    }, [commit, syncUndoFlags]);

    // Specific updaters
    const setLanguage = (lang) => updateState({ language: lang }, true);
    const setStep = (step) => updateState({ step }, true);
    const updateProject = (field, value) => {
        updateState(prev => ({
            ...prev,
            project: { ...prev.project, [field]: value }
        }));
    };
    const setStages = (stages) => updateState({ stages });

    return {
        state,
        canUndo: undoFlags.canUndo,
        canRedo: undoFlags.canRedo,
        undo,
        redo,
        updateState,
        setLanguage,
        setStep,
        updateProject,
        setStages,
        resetJourney
    };
};
