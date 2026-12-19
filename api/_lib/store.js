// Journey storage.
//
// Uses Upstash Redis over its REST API when configured (Vercel Marketplace >
// Upstash adds KV_REST_API_URL / KV_REST_API_TOKEN, or set UPSTASH_REDIS_REST_URL
// / UPSTASH_REDIS_REST_TOKEN). Without it, journeys live in memory, which is
// fine for local development but is lost when a serverless instance stops.

const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

export const persistent = Boolean(URL_ && TOKEN);

const memory = globalThis.__eoMemory || (globalThis.__eoMemory = { kv: new Map(), index: new Map(), counters: new Map() });

const redis = async (...command) => {
    const r = await fetch(URL_, {
        method: 'POST',
        headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(command),
    });
    const data = await r.json();
    if (!r.ok || data.error) throw new Error(`Storage error: ${data.error || r.status}`);
    return data.result;
};

const KEY = (slug) => `eo:journey:${slug}`;
const INDEX = 'eo:journeys';

export const saveJourney = async (record) => {
    const json = JSON.stringify(record);
    if (!persistent) {
        memory.kv.set(KEY(record.slug), json);
        memory.index.set(record.slug, Date.now());
        return;
    }
    await redis('SET', KEY(record.slug), json);
    await redis('ZADD', INDEX, Date.now(), record.slug);
};

export const getJourney = async (slug) => {
    const raw = persistent ? await redis('GET', KEY(slug)) : memory.kv.get(KEY(slug));
    return raw ? JSON.parse(raw) : null;
};

export const listJourneys = async (limit = 200) => {
    let slugs;
    if (!persistent) {
        slugs = [...memory.index.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit).map(e => e[0]);
    } else {
        slugs = await redis('ZRANGE', INDEX, 0, limit - 1, 'REV');
    }
    if (!slugs?.length) return [];
    const raws = persistent ? await redis('MGET', ...slugs.map(KEY)) : slugs.map(s => memory.kv.get(KEY(s)));
    return raws.filter(Boolean).map(r => JSON.parse(r));
};

// Fixed-window counter used for rate limiting. Returns the new count.
export const hit = async (key, windowSeconds) => {
    if (!persistent) {
        const now = Date.now();
        const entry = memory.counters.get(key);
        if (!entry || entry.until < now) {
            memory.counters.set(key, { n: 1, until: now + windowSeconds * 1000 });
            return 1;
        }
        entry.n += 1;
        return entry.n;
    }
    const n = await redis('INCR', `eo:rl:${key}`);
    if (n === 1) await redis('EXPIRE', `eo:rl:${key}`, windowSeconds);
    return n;
};
