// Message limits of each channel, used to keep generated and edited
// journeys buildable. Source: Meta's WhatsApp Cloud API interactive
// messages (reply buttons / list) and Instagram Messaging quick replies.
// Re-check these against Meta's docs when the platforms change.
export const LIMITS = {
    whatsapp: {
        maxButtons: 3,      // interactive reply buttons per message
        buttonChars: 20,    // reply button title
        maxListRows: 10,    // rows in an interactive list
        listRowChars: 24,   // list row title
        messageChars: 1024, // interactive message body
    },
    instagram: {
        maxButtons: 13,     // quick replies per message
        buttonChars: 20,    // quick reply title
        messageChars: 1000,
    },
};

const platformsOf = (platform) => (platform === 'both' ? ['whatsapp', 'instagram'] : [platform || 'whatsapp']);

// Max characters for one button label on the chosen platform(s).
export const buttonCharLimit = (platform, display = 'buttons') => Math.min(
    ...platformsOf(platform).map(p => (p === 'whatsapp' && display === 'list'
        ? LIMITS.whatsapp.listRowChars
        : LIMITS[p].buttonChars))
);

export const messageCharLimit = (platform) => Math.min(...platformsOf(platform).map(p => LIMITS[p].messageChars));

// Returns a list of problems: { stageId, code, platform, count?, limit?, label? }.
// code: tooManyButtons | buttonTooLong | messageTooLong | emptyButton
export const checkFlow = (stages, platform) => {
    const problems = [];
    for (const p of platformsOf(platform)) {
        const lim = LIMITS[p];
        for (const stage of stages || []) {
            const buttons = stage.quickReplies || [];
            const asList = p === 'whatsapp' && stage.display === 'list';
            const maxButtons = asList ? lim.maxListRows : lim.maxButtons;
            const maxChars = asList ? lim.listRowChars : lim.buttonChars;

            if (buttons.length > maxButtons) {
                problems.push({ stageId: stage.id, code: 'tooManyButtons', platform: p, count: buttons.length, limit: maxButtons });
            }
            for (const b of buttons) {
                if (!b.label?.trim()) problems.push({ stageId: stage.id, code: 'emptyButton', platform: p });
                else if (b.label.length > maxChars) problems.push({ stageId: stage.id, code: 'buttonTooLong', platform: p, label: b.label, limit: maxChars });
            }
            if ((stage.message || '').length > lim.messageChars) {
                problems.push({ stageId: stage.id, code: 'messageTooLong', platform: p, limit: lim.messageChars });
            }
        }
    }
    // The same problem on both platforms is reported once.
    const seen = new Set();
    return problems.filter(x => {
        const k = `${x.stageId}|${x.code}|${x.label || ''}`;
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
    });
};
