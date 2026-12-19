// Sends the approved result over WhatsApp (Meta WhatsApp Cloud API):
// one message to the client's phone and a copy to the team number.
//
// Env:
//   WHATSAPP_TOKEN            permanent access token (System User) - server only
//   WHATSAPP_PHONE_NUMBER_ID  the sending number's id from Meta
//   WHATSAPP_TEAM_NUMBER      team number, digits with country code (falls back to VITE_TEAM_WHATSAPP)
//   WHATSAPP_TEMPLATE_CLIENT  approved template for the client, body {{1}} name, {{2}} company, {{3}} reference, {{4}} link
//   WHATSAPP_TEMPLATE_TEAM    approved template for the team, body {{1}} company, {{2}} client name, {{3}} client phone, {{4}} link
//   WHATSAPP_TEMPLATE_LANG    template language code (default ar)
//   WHATSAPP_GRAPH_VERSION    Graph API version (default v21.0)
//
// WhatsApp only delivers free text to someone who messaged the number in the
// last 24 hours. Anyone else (a new client) needs an approved template, so set
// the template names in production; without them plain text is sent.

const env = (k) => (process.env[k] || '').trim();

export const whatsappEnabled = () => Boolean(env('WHATSAPP_TOKEN') && env('WHATSAPP_PHONE_NUMBER_ID'));

// Digits with country code. "+966 50..." and "00966 50..." both become
// "96650...". A local number starting with a single 0 has no country code, so
// it is rejected rather than guessed.
export const normalizePhone = (raw) => {
    let d = String(raw || '').replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/\D/g, '');
    if (d.startsWith('00')) d = d.slice(2);
    if (!d || d.startsWith('0') || d.length < 8 || d.length > 15) return '';
    return d;
};

const post = async (payload) => {
    const version = env('WHATSAPP_GRAPH_VERSION') || 'v21.0';
    const r = await fetch(`https://graph.facebook.com/${version}/${env('WHATSAPP_PHONE_NUMBER_ID')}/messages`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${env('WHATSAPP_TOKEN')}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ messaging_product: 'whatsapp', ...payload }),
        signal: AbortSignal.timeout(10_000),
    });
    if (!r.ok) {
        const body = await r.text().catch(() => '');
        throw new Error(`WhatsApp ${r.status}: ${body.slice(0, 300)}`);
    }
};

const sendOne = async (to, template, params, text) => {
    if (template) {
        await post({
            to,
            type: 'template',
            template: {
                name: template,
                language: { code: env('WHATSAPP_TEMPLATE_LANG') || 'ar' },
                components: [{ type: 'body', parameters: params.map(t => ({ type: 'text', text: String(t).slice(0, 900) })) }],
            },
        });
    } else {
        await post({ to, type: 'text', text: { body: text, preview_url: true } });
    }
};

export const referenceOf = (slug) => `EO-${String(slug || '').split('-').pop().toUpperCase()}`;

const clientText = (r, ref, link) => (r.language === 'en'
    ? `Hello ${r.contact.name},\nYour smart assistant design for ${r.company} is approved.\nReference: ${ref}\nStages: ${r.journey.stages.length}\n\nView and try your design here:\n${link}\n\nThe Elegant Options team will contact you soon.`
    : `مرحباً ${r.contact.name}،\nتم اعتماد تصميم المساعد الذكي لـ ${r.company}.\nرقم المرجع: ${ref}\nعدد المراحل: ${r.journey.stages.length}\n\nاستعرض التصميم وجرّبه من هنا:\n${link}\n\nسيتواصل معك فريق Elegant Options قريباً.`);

const teamText = (r, ref, link) =>
    `اعتماد جديد: ${r.company}\nالعميل: ${r.contact.name} (${r.contact.phone})${r.contact.email ? `\nالبريد: ${r.contact.email}` : ''}\nالمرجع: ${ref}\nالمنصة: ${r.platform}\n${link}`;

// Returns { client, team } with each 'sent', 'failed', 'invalid' or 'off'.
export const sendResult = async (record, link) => {
    if (!whatsappEnabled()) return { client: 'off', team: 'off' };
    const ref = referenceOf(record.slug);
    const out = { client: 'invalid', team: 'off' };

    const clientTo = normalizePhone(record.contact.phone);
    const teamTo = normalizePhone(env('WHATSAPP_TEAM_NUMBER') || env('VITE_TEAM_WHATSAPP'));
    const jobs = [];
    if (clientTo) {
        jobs.push(sendOne(clientTo, env('WHATSAPP_TEMPLATE_CLIENT'),
            [record.contact.name, record.company, ref, link], clientText(record, ref, link))
            .then(() => { out.client = 'sent'; }, (e) => { console.error('client WhatsApp failed', e.message); out.client = 'failed'; }));
    }
    if (teamTo && teamTo !== clientTo) {
        jobs.push(sendOne(teamTo, env('WHATSAPP_TEMPLATE_TEAM'),
            [record.company, record.contact.name, record.contact.phone, link], teamText(record, ref, link))
            .then(() => { out.team = 'sent'; }, (e) => { console.error('team WhatsApp failed', e.message); out.team = 'failed'; }));
    }
    await Promise.all(jobs);
    return out;
};
