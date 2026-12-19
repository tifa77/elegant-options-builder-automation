// Writes a client's chatbot journey with Claude.
//
// The API key stays on the server (ANTHROPIC_API_KEY in the hosting
// environment). The prompt is built from a fixed blueprint per business type
// so every journey of the same type has the same skeleton.

import Anthropic from '@anthropic-ai/sdk';
import { getBlueprint } from '../../shared/blueprints.js';
import { getNiche } from '../../shared/niches.js';
import { hoursText } from '../../shared/flowGenerator.js';
import { JOURNEY_SCHEMA } from '../../shared/journey.js';
import { LIMITS } from '../../shared/platformLimits.js';

export const MODEL = process.env.CLAUDE_MODEL || 'claude-opus-5-5';
const EFFORT = process.env.CLAUDE_EFFORT || 'medium';

export const aiEnabled = () => Boolean(process.env.ANTHROPIC_API_KEY);

// Stable instructions: identical for every request so they can be cached.
const SYSTEM = `You design customer-service chatbot journeys for WhatsApp and Instagram for Elegant Options, a premium automation studio in the Gulf.

You receive a client brief and a fixed blueprint for the client's business type. Return the full journey as JSON matching the schema.

Journey rules
- The first stage is the welcome stage (type "ترحيب") with a menu of buttons, one per goal the client chose, plus "talk to an agent" when support is not a goal.
- Include every stage listed in the blueprint's mustHave, adapted to the client's answers. Skip a mustHave stage only when an answer makes it impossible (for example no delivery stage when the client only offers pickup).
- The client's own description (clientDescription) is the most important input: build the journey around what they say they need, their services and their wording. Use the answers and the blueprint to fill the gaps.
- Organise the journey into 2 to 6 sections (for example: الترحيب، الحجوزات، الطلبات، خدمة العملاء، التقييمات) by giving every stage a short section name; stages of one section come one after another, the welcome stage is its own first section.
- Keep it focused: 6 to 18 stages. Every stage must be reachable from the welcome stage, except a stage with trigger "followup", which the business sends on its own.
- Routes: buttons use next.kind "goToStage" with a stageId that exists, "sendLink" with a URL, "handoffHuman", or "endChat". Stages without buttons continue with defaultNext once the customer replies. Unused stageId/url fields are "".
- Stage types: "ترحيب" welcome, "تأهيل" a question with options, "جمع بيانات" waits for the customer to type details, "عرض" information, "حجز" booking, "متابعة" follow-up, "تحويل لموظف" hands the chat to a person and ends the bot's part, "إنهاء" closes the conversation.
- Info stages ("عرض") should end with buttons back to the main menu or to an agent so the customer is never stuck.
- Exactly one human-agent stage (type "تحويل لموظف", id "agent"); every "talk to an agent" button goes to it.
- Platform limits: button labels at most 20 characters. On WhatsApp at most 3 buttons per message, otherwise set display "list" (at most 10 rows, 24 characters each). Messages at most 600 characters, usually under 200.
- Ids are snake_case ASCII and unique (stage ids and, within a stage, button ids).

Writing rules
- Write every message, title, label, summary and highlight in the journey language. Arabic: always write clear, polished Modern Standard Arabic (الفصحى), never dialect, whatever the tone. "friendly" means warm MSA with a light emoji or two; "formal" means refined MSA; "short" means brief, direct MSA.
- Sound like a luxury brand's concierge: warm, confident, concise. Use emojis sparingly and only in the friendly tone. Never write "24/7": in Arabic write "24 ساعة", in English "24 hours a day".
- Never invent facts: no prices, addresses, phone numbers, dates or links the brief does not give. Where one is needed and missing, write a clear placeholder in square brackets, such as [رابط المنيو] or [Menu link].
- Use the client's own services, links and notes wherever they fit.
- Healthcare: never give medical advice.
- summary: two sentences addressed to the business owner about what their assistant will do. highlights: 3 to 5 short phrases (under 40 characters each).`;

const describeBrief = (brief) => {
    const niche = getNiche(brief.niche);
    const blueprint = getBlueprint(brief.niche);
    const d = brief.details || {};
    const lang = brief.language === 'en' ? 'en' : 'ar';
    return {
        journeyLanguage: lang === 'ar' ? 'Arabic' : 'English',
        company: brief.company,
        businessType: niche.name.en + (brief.niche === 'other' && brief.nicheOther ? ` (${brief.nicheOther})` : ''),
        platform: brief.platform,
        goals: brief.goals,
        tone: d.tone,
        answers: {
            workingHours: hoursText({ hoursFrom: '09:00', hoursTo: '22:00', ...d }, lang),
            fulfilment: d.fulfilment,
            bookingMethod: d.bookingMethod,
            services: d.services || '',
            menuOrStoreLink: d.storeLink || '',
            bookingLink: d.bookingLink || '',
        },
        clientDescription: brief.notes || '',
        blueprint: { mustHave: blueprint.mustHave, guidance: blueprint.guidance },
        platformLimits: LIMITS,
    };
};

const client = () => new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY, timeout: 110_000, maxRetries: 1 });

// Ask Claude for a journey. With `current` + `request`, revise an existing one.
export const writeJourney = async ({ brief, current, request }) => {
    const content = [
        { type: 'text', text: `Client brief:\n${JSON.stringify(describeBrief(brief), null, 2)}` },
    ];
    if (current?.length) {
        content.push({
            type: 'text',
            text: `Current journey:\n${JSON.stringify(current)}\n\nThe client asked for this change (apply it, keep everything else that still fits, and keep the blueprint stages):\n"""${request}"""`,
        });
    } else {
        content.push({ type: 'text', text: 'Design the journey.' });
    }

    const params = {
        model: MODEL,
        max_tokens: 32000,
        system: [{ type: 'text', text: SYSTEM, cache_control: { type: 'ephemeral' } }],
        thinking: { type: 'adaptive' },
        output_config: { effort: EFFORT, format: { type: 'json_schema', schema: JOURNEY_SCHEMA } },
        messages: [{ role: 'user', content }],
    };

    let message;
    try {
        // Server-side fallback keeps the client's journey coming if the main
        // model declines a request.
        message = await client().beta.messages
            .stream({ ...params, betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' })
            .finalMessage();
    } catch (err) {
        if (!(err instanceof Anthropic.BadRequestError)) throw err;
        message = await client().messages.stream(params).finalMessage();
    }

    if (message.stop_reason === 'refusal') throw Object.assign(new Error('The request was declined'), { status: 422 });
    if (message.stop_reason === 'max_tokens') throw new Error('The journey was cut off');
    const text = message.content.filter(b => b.type === 'text').map(b => b.text).join('');
    return JSON.parse(text);
};
