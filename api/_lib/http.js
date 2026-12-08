// Small helpers shared by the API routes (Vercel Node functions).

export const send = (res, status, body) => {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.end(JSON.stringify(body));
};

export const readBody = async (req) => {
    if (req.body && typeof req.body === 'object') return req.body;
    if (typeof req.body === 'string') return JSON.parse(req.body || '{}');
    const chunks = [];
    let size = 0;
    for await (const chunk of req) {
        size += chunk.length;
        if (size > 200_000) throw Object.assign(new Error('Body too large'), { status: 413 });
        chunks.push(chunk);
    }
    return chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {};
};

export const clientIp = (req) => String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();

// Constant-time-ish compare for the admin password.
export const sameSecret = (a, b) => {
    const x = String(a || '');
    const y = String(b || '');
    if (!x || !y || x.length !== y.length) return false;
    let diff = 0;
    for (let i = 0; i < x.length; i += 1) diff |= x.charCodeAt(i) ^ y.charCodeAt(i);
    return diff === 0;
};

export const isAdmin = (req) => sameSecret(req.headers['x-admin-key'], process.env.ADMIN_PASSWORD);

// Trim every string in a client brief so a page cannot send huge prompts.
export const cleanText = (v, max = 300) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
