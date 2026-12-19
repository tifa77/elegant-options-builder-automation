import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_DETAILS } from '../../shared/flowGenerator.js';
import { getNiche } from '../../shared/niches.js';

// The client's whole session, saved in the browser so a refresh or a later
// visit continues where they stopped.
const KEY = 'eo_studio_v1';
const VERSION = 1;

// Screens: intro, identity, details, crafting, reveal, approve, done.
export const SCREENS = ['intro', 'identity', 'details', 'crafting', 'reveal', 'approve', 'done'];

const fresh = (language = 'ar') => ({
    version: VERSION,
    language,
    screen: 'intro',
    company: '',
    niche: '',
    nicheOther: '',
    platform: 'whatsapp',
    goals: [],
    details: { ...DEFAULT_DETAILS },
    notes: '',
    journey: null,          // { stages, summary, highlights, source }
    contact: { name: '', phone: '', email: '' },
    saved: null,            // { slug, editKey }
});

const load = () => {
    try {
        const s = JSON.parse(localStorage.getItem(KEY));
        if (s?.version !== VERSION) return fresh();
        // Never reopen mid-generation: the request did not survive the reload.
        if (s.screen === 'crafting') s.screen = s.journey ? 'reveal' : 'details';
        return { ...fresh(), ...s, details: { ...DEFAULT_DETAILS, ...s.details }, contact: { ...fresh().contact, ...s.contact } };
    } catch {
        return fresh();
    }
};

export const useStudio = () => {
    const [state, setState] = useState(load);

    useEffect(() => {
        const id = setTimeout(() => {
            try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode */ }
        }, 300);
        return () => clearTimeout(id);
    }, [state]);

    const set = useCallback((patch) => setState(s => ({ ...s, ...(typeof patch === 'function' ? patch(s) : patch) })), []);
    const go = useCallback((screen) => set({ screen }), [set]);
    const setDetail = useCallback((key, value) => set(s => ({ details: { ...s.details, [key]: value } })), [set]);
    const setContact = useCallback((key, value) => set(s => ({ contact: { ...s.contact, [key]: value } })), [set]);
    const chooseNiche = useCallback((niche) => set(s => ({
        niche,
        // Suggested goals for the type, unless the client already picked some.
        goals: s.niche === niche && s.goals.length ? s.goals : getNiche(niche).goals,
    })), [set]);
    const reset = useCallback(() => setState(s => ({ ...fresh(s.language), screen: 'identity' })), []);

    return { state, set, go, setDetail, setContact, chooseNiche, reset };
};

// The brief the server needs to design the journey.
export const briefOf = (s) => ({
    company: s.company,
    niche: s.niche,
    nicheOther: s.nicheOther,
    platform: s.platform,
    goals: s.goals,
    details: s.details,
    notes: s.notes,
    language: s.language,
});
