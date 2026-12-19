import { Download, Workflow, Braces, MessageSquareCode, FileText } from 'lucide-react';
import { strings } from '../lib/i18n';
import { EXPORTS } from '../../shared/exporters.js';
import { downloadFile } from '../lib/api';
import { Spotlight } from './ui';

const ICONS = { n8n: Workflow, spec: Braces, whatsapp: MessageSquareCode, markdown: FileText };

// Download buttons for every export format of an approved journey.
const ExportPanel = ({ record, language }) => {
    const S = strings(language);
    const base = (record.slug || record.company || 'journey').replace(/[^\p{L}\p{N}-]+/gu, '-');
    return (
        <div className="grid gap-3 sm:grid-cols-2">
            {EXPORTS.map(x => {
                const Icon = ICONS[x.id];
                return (
                    <Spotlight
                        as="button"
                        key={x.id}
                        onClick={() => downloadFile(`${base}-${x.id}.${x.ext}`, x.build(record), x.mime)}
                        className="glass group relative flex items-center gap-4 overflow-hidden rounded-2xl p-4 text-start transition-colors hover:border-gold-300/40"
                    >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-gold-300/25 bg-gold-300/[0.06]">
                            <Icon size={18} className="text-gold-200" strokeWidth={1.5} />
                        </span>
                        <span className="min-w-0 flex-1">
                            <span className="block text-[15px] text-ivory">{S.exports[x.id].name}</span>
                            <span className="block truncate text-xs text-mist">{S.exports[x.id].desc}</span>
                        </span>
                        <Download size={16} className="text-gold-300/70 transition-transform group-hover:translate-y-0.5" />
                    </Spotlight>
                );
            })}
        </div>
    );
};

export default ExportPanel;
