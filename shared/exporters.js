// Turn an approved journey into files the team can build from.
//
//   spec       Universal JSON (journey + client brief). Hand to any builder
//              (ManyChat, Make, Botpress, a developer).
//   n8n        Importable n8n workflow: WhatsApp Cloud API webhook ->
//              journey engine (Code node) -> send message (HTTP Request).
//   whatsapp   WhatsApp Cloud API message payloads, one per stage.
//   markdown   Readable script of every stage and button.

import { WAITS_FOR_TEXT, ENDS_CHAT } from './journey.js';

const GRAPH_VERSION = 'v21.0';

const HANDOFF_TEXT = {
    ar: 'تم تحويلك إلى أحد موظفينا، وبيرد عليك بأقرب وقت.',
    en: 'You are being connected to one of our team. They will reply shortly.',
};

// ---- WhatsApp Cloud API payloads -----------------------------------------
// `to` is filled in by the engine at send time.
export const whatsappPayload = (stage, to = '{{customer_phone}}') => {
    const replies = stage.quickReplies || [];
    const base = { messaging_product: 'whatsapp', recipient_type: 'individual', to };
    if (!replies.length) {
        return { ...base, type: 'text', text: { preview_url: true, body: stage.message } };
    }
    const id = (qr) => `${stage.id}::${qr.id}`.slice(0, 256);
    if (stage.display === 'list' || replies.length > 3) {
        return {
            ...base,
            type: 'interactive',
            interactive: {
                type: 'list',
                body: { text: stage.message },
                action: {
                    button: (stage.title || 'Menu').slice(0, 20),
                    sections: [{
                        title: (stage.title || 'Options').slice(0, 24),
                        rows: replies.slice(0, 10).map(qr => ({ id: id(qr), title: qr.label.slice(0, 24) })),
                    }],
                },
            },
        };
    }
    return {
        ...base,
        type: 'interactive',
        interactive: {
            type: 'button',
            body: { text: stage.message },
            action: { buttons: replies.map(qr => ({ type: 'reply', reply: { id: id(qr), title: qr.label.slice(0, 20) } })) },
        },
    };
};

// ---- Universal spec -------------------------------------------------------
export const toSpec = (record) => ({
    format: 'elegant-options/journey',
    version: 1,
    exportedAt: new Date().toISOString(),
    client: {
        company: record.company,
        businessType: record.niche,
        platform: record.platform,
        language: record.language,
        goals: record.goals,
        answers: record.details,
        notes: record.notes || '',
        contact: record.contact || {},
    },
    summary: record.journey?.summary || '',
    highlights: record.journey?.highlights || [],
    entryStage: record.journey?.stages?.[0]?.id || null,
    stageTypes: {
        waitsForText: WAITS_FOR_TEXT,
        endsConversation: ENDS_CHAT,
    },
    stages: record.journey?.stages || [],
});

// ---- Markdown script ------------------------------------------------------
const routeText = (next, stages, ar) => {
    const k = next?.kind || 'nextAuto';
    if (k === 'goToStage') {
        const s = stages.find(x => x.id === next.stageId);
        return `→ ${s?.title || next.stageId}`;
    }
    if (k === 'handoffHuman') return ar ? '→ تحويل لموظف' : '→ human agent';
    if (k === 'sendLink') return `→ ${ar ? 'رابط' : 'link'}: ${next.url || '—'}`;
    if (k === 'endChat') return ar ? '→ إنهاء المحادثة' : '→ end chat';
    return ar ? '→ المرحلة التالية' : '→ next stage';
};

export const toMarkdown = (record) => {
    const ar = record.language !== 'en';
    const stages = record.journey?.stages || [];
    const lines = [
        `# ${record.company}`,
        '',
        record.journey?.summary || '',
        '',
        ...(record.journey?.highlights || []).map(h => `- ${h}`),
        '',
        `**${ar ? 'المنصة' : 'Platform'}:** ${record.platform}`,
        '',
    ];
    let section = null;
    stages.forEach((s, i) => {
        if (s.section && s.section !== section) {
            section = s.section;
            lines.push(`## ${section}`, '');
        }
        lines.push(`### ${i + 1}. ${s.title}  \`${s.id}\``, '', `> ${String(s.message).replace(/\n/g, '\n> ')}`, '');
        (s.quickReplies || []).forEach(q => lines.push(`- **${q.label}** ${routeText(q.next, stages, ar)}`));
        if (!(s.quickReplies || []).length && !ENDS_CHAT.includes(s.type)) {
            lines.push(`- _${ar ? 'بعد رد العميل' : 'After the customer replies'}_ ${routeText(s.defaultNext, stages, ar)}`);
        }
        lines.push('');
    });
    return lines.join('\n');
};

// ---- n8n workflow ---------------------------------------------------------
// The engine runs inside an n8n Code node. It keeps each customer's place in
// the journey in the workflow's static data (persists between executions of
// an active workflow).
const ENGINE = String.raw`
const sessions = $getWorkflowStaticData('global');
sessions.users = sessions.users || {};
const byId = Object.fromEntries(JOURNEY.stages.map(s => [s.id, s]));
const first = JOURNEY.stages.find(s => s.trigger !== 'followup') || JOURNEY.stages[0];
const RESTART = /^(menu|start|hi|hello|القائمة|ابدا|ابدأ|مرحبا|السلام|هلا)/i;
const HANDOFF_HOURS = 12;
const out = [];

function payload(to, stage) {
  const p = JSON.parse(JSON.stringify(PAYLOADS[stage.id]));
  p.to = to;
  return p;
}
function text(to, body) {
  return { messaging_product: 'whatsapp', to, type: 'text', text: { preview_url: true, body } };
}
function after(id) {
  const i = JOURNEY.stages.findIndex(s => s.id === id);
  const n = JOURNEY.stages[i + 1];
  return n && n.trigger !== 'followup' ? n : null;
}

for (const item of $input.all()) {
  const value = (item.json.body || item.json)?.entry?.[0]?.changes?.[0]?.value;
  const msg = value?.messages?.[0];
  if (!msg) continue;
  const to = msg.from;
  const phoneNumberId = value.metadata.phone_number_id;
  const user = sessions.users[to] || { stage: null, data: {} };
  const typed = (msg.text?.body || '').trim();
  const replyId = msg.interactive?.button_reply?.id || msg.interactive?.list_reply?.id || '';
  const send = (p) => out.push({ json: { phoneNumberId, payload: p } });

  if (user.handoffUntil && Date.now() < user.handoffUntil && !RESTART.test(typed)) {
    user.data['agent_' + Date.now()] = typed;
    sessions.users[to] = user;
    continue; // a person is handling this chat
  }
  user.handoffUntil = 0;

  let steps = 0;
  const play = (stage) => {
    while (stage && steps++ < 6) {
      send(payload(to, stage));
      user.stage = stage.id;
      if (stage.type === 'تحويل لموظف') { user.handoffUntil = Date.now() + HANDOFF_HOURS * 3600e3; return; }
      if (stage.type === 'إنهاء') { user.stage = null; return; }
      if ((stage.quickReplies || []).length || WAITS.includes(stage.type)) return;
      stage = route(stage.defaultNext, stage.id);
    }
  };
  const route = (next, fromId) => {
    const kind = next?.kind || 'nextAuto';
    if (kind === 'goToStage') return byId[next.stageId] || null;
    if (kind === 'handoffHuman') { send(text(to, HANDOFF)); user.handoffUntil = Date.now() + HANDOFF_HOURS * 3600e3; return null; }
    if (kind === 'sendLink') { send(text(to, next.url)); user.stage = null; return null; }
    if (kind === 'endChat') { user.stage = null; return null; }
    return after(fromId);
  };

  const current = byId[user.stage];
  if (!current || RESTART.test(typed) && !replyId) {
    play(first);
  } else if (replyId) {
    const [stageId, qrId] = replyId.split('::');
    const qr = (byId[stageId]?.quickReplies || []).find(q => q.id === qrId);
    if (qr) { user.data[stageId] = qr.label; play(route(qr.next, stageId)); } else play(current);
  } else if (!(current.quickReplies || []).length) {
    user.data[current.id] = typed; // the answer the stage asked for
    play(route(current.defaultNext, current.id));
  } else {
    play(current); // buttons expected: show them again
  }
  sessions.users[to] = user;
}
return out;
`;

const uuid = () => (globalThis.crypto?.randomUUID?.() || `${Date.now().toString(16)}-${Math.random().toString(16).slice(2)}`);

export const toN8n = (record) => {
    const stages = record.journey?.stages || [];
    const lang = record.language === 'en' ? 'en' : 'ar';
    const journey = { stages };
    const payloads = Object.fromEntries(stages.map(s => [s.id, whatsappPayload(s)]));
    const jsCode = [
        `// Journey for ${record.company} — generated by Elegant Options`,
        `const JOURNEY = ${JSON.stringify(journey)};`,
        `const PAYLOADS = ${JSON.stringify(payloads)};`,
        `const WAITS = ${JSON.stringify(WAITS_FOR_TEXT)};`,
        `const HANDOFF = ${JSON.stringify(HANDOFF_TEXT[lang])};`,
        ENGINE,
    ].join('\n');
    const path = `eo-${String(record.slug || 'client').replace(/[^a-z0-9-]/gi, '').slice(0, 30) || 'client'}`;

    const note = lang === 'ar'
        ? `## ${record.company}\n1. فعّل الـ workflow وانسخ رابط الـ Production من عقدة «WhatsApp Webhook».\n2. في Meta for Developers > WhatsApp > Configuration الصق الرابط في Callback URL، واكتب نفس Verify token الموجود في عقدة «Verify token».\n3. في عقدة «Send WhatsApp message» استبدل YOUR_WHATSAPP_TOKEN بالتوكن الدائم.\n4. اشترك في حقل messages.`
        : `## ${record.company}\n1. Activate the workflow and copy the Production URL of "WhatsApp Webhook".\n2. In Meta for Developers > WhatsApp > Configuration paste it as Callback URL and use the token from "Verify token".\n3. In "Send WhatsApp message" replace YOUR_WHATSAPP_TOKEN with your permanent token.\n4. Subscribe to the messages field.`;

    return {
        name: `${record.company} — WhatsApp journey`,
        nodes: [
            {
                parameters: { content: note, height: 300, width: 420 },
                id: uuid(), name: 'Setup', type: 'n8n-nodes-base.stickyNote', typeVersion: 1, position: [-420, -180],
            },
            {
                parameters: { path, httpMethod: 'GET', responseMode: 'responseNode', options: {} },
                id: uuid(), name: 'Verify webhook', type: 'n8n-nodes-base.webhook', typeVersion: 2, position: [40, -120], webhookId: uuid(),
            },
            {
                parameters: {
                    respondWith: 'text',
                    responseBody: "={{ $json.query['hub.verify_token'] === 'elegant-options-verify' ? $json.query['hub.challenge'] : 'invalid token' }}",
                    options: {},
                },
                id: uuid(), name: 'Verify token', type: 'n8n-nodes-base.respondToWebhook', typeVersion: 1.1, position: [280, -120],
            },
            {
                parameters: { path, httpMethod: 'POST', options: {} },
                id: uuid(), name: 'WhatsApp Webhook', type: 'n8n-nodes-base.webhook', typeVersion: 2, position: [40, 120], webhookId: uuid(),
            },
            {
                parameters: { jsCode },
                id: uuid(), name: 'Journey engine', type: 'n8n-nodes-base.code', typeVersion: 2, position: [280, 120],
            },
            {
                parameters: {
                    method: 'POST',
                    url: `=https://graph.facebook.com/${GRAPH_VERSION}/{{ $json.phoneNumberId }}/messages`,
                    sendHeaders: true,
                    headerParameters: { parameters: [{ name: 'Authorization', value: 'Bearer YOUR_WHATSAPP_TOKEN' }] },
                    sendBody: true,
                    specifyBody: 'json',
                    jsonBody: '={{ JSON.stringify($json.payload) }}',
                    options: { batching: { batch: { batchSize: 1, batchInterval: 600 } } },
                },
                id: uuid(), name: 'Send WhatsApp message', type: 'n8n-nodes-base.httpRequest', typeVersion: 4.2, position: [520, 120],
            },
        ],
        connections: {
            'Verify webhook': { main: [[{ node: 'Verify token', type: 'main', index: 0 }]] },
            'WhatsApp Webhook': { main: [[{ node: 'Journey engine', type: 'main', index: 0 }]] },
            'Journey engine': { main: [[{ node: 'Send WhatsApp message', type: 'main', index: 0 }]] },
        },
        settings: { executionOrder: 'v1' },
        pinData: {},
        meta: { templateCredsSetupCompleted: false },
    };
};

export const toWhatsappPayloads = (record) => ({
    note: 'POST each payload to https://graph.facebook.com/' + GRAPH_VERSION + '/{PHONE_NUMBER_ID}/messages with your token. Button/list reply ids are "<stageId>::<buttonId>".',
    stages: (record.journey?.stages || []).map(s => ({ stageId: s.id, title: s.title, payload: whatsappPayload(s) })),
});

export const EXPORTS = [
    { id: 'n8n', ext: 'json', mime: 'application/json', build: (r) => JSON.stringify(toN8n(r), null, 2) },
    { id: 'spec', ext: 'json', mime: 'application/json', build: (r) => JSON.stringify(toSpec(r), null, 2) },
    { id: 'whatsapp', ext: 'json', mime: 'application/json', build: (r) => JSON.stringify(toWhatsappPayloads(r), null, 2) },
    { id: 'markdown', ext: 'md', mime: 'text/markdown', build: (r) => toMarkdown(r) },
];
