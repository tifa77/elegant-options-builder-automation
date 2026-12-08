import { useState, useCallback, useEffect, useRef } from 'react';
import { DEFAULT_DETAILS } from '../utils/flowGenerator';

const MAX_HISTORY = 50;
// Changes closer together than this (e.g. typing a word) merge into one
// undo step instead of one step per keystroke.
const MERGE_WINDOW_MS = 1000;
const DRAFT_KEY = 'eo_draft_v2';
const LEGACY_DRAFT_KEY = 'eo_draft';
const STATE_VERSION = 3;
// Version 2 had 6 screens; map its saved screen to the 4-screen journey.
const V2_STEP = { 0: 0, 1: 1, 2: 1, 3: 2, 4: 2, 5: 3 };

// Screens: 0 welcome, 1 business + goals, 2 preview (+ optional details), 3 send.
const defaultState = {
    version: STATE_VERSION,
    language: 'ar',
    step: 0,
    project: {
        projectName: '',
        niche: '',          // id from data/niches.js
        nicheOther: '',     // free text when niche is "other"
        platform: 'whatsapp',
        goals: [],
        details: { ...DEFAULT_DETAILS },
    },
    contact: { name: '', phone: '', company: '', email: '', notes: '' },
    stages: [],
    flowEdited: false,      // true once the client edits the generated flow
    flowKey: '',            // flowSourceKey() the current stages were built from
};

// Helper: deep clone to avoid reference mutations
const deepClone = (obj) => JSON.parse(JSON.stringify(obj));

const loadDraft = () => {
    // Drafts from the old 7-step wizard have a different shape: drop them.
    try {
        localStorage.removeItem(LEGACY_DRAFT_KEY);
        const saved = JSON.parse(localStorage.getItem(DRAFT_KEY));
        if (saved?.version === 2) {
            saved.version = STATE_VERSION;
            saved.step = V2_STEP[saved.step] ?? 0;
        }
        if (!saved || saved.version !== STATE_VERSION) return deepClone(defaultState);
        const base = deepClone(defaultState);
        return {
            ...base,
            ...saved,
            project: { ...base.project, ...saved.project, details: { ...base.project.details, ...saved.project?.details } },
            contact: { ...base.contact, ...saved.contact },
        };
    } catch {
        return deepClone(defaultState);
    }
};

// Undo/redo covers the content the client builds (project answers and
// stages). Navigation (step) and interface language are not undo steps:
// undoing never moves the client to another screen.
const contentOf = (s) => ({
    project: s.project,
    contact: s.contact,
    stages: s.stages,
    flowEdited: s.flowEdited,
    flowKey: s.flowKey,
});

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
            try { localStorage.setItem(DRAFT_KEY, JSON.stringify(state)); } catch { /* storage unavailable */ }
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
        try { localStorage.removeItem(DRAFT_KEY); } catch { /* storage unavailable */ }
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
    const updateDetails = (field, value) => {
        updateState(prev => ({
            ...prev,
            project: { ...prev.project, details: { ...prev.project.details, [field]: value } }
        }));
    };
    const updateContact = (field, value) => {
        updateState(prev => ({ ...prev, contact: { ...prev.contact, [field]: value } }));
    };
    // Client edits to the flow (text edits or the advanced editor).
    const setStages = (stages) => updateState({ stages, flowEdited: true });
    // A freshly generated flow replaces the stages and is not "edited".
    const setGeneratedFlow = (stages, flowKey) => updateState({ stages, flowKey, flowEdited: false });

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
        updateDetails,
        updateContact,
        setStages,
        setGeneratedFlow,
        resetJourney
    };
};
