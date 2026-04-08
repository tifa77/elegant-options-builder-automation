import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '../ui/Button';
import { GlassCard } from '../ui/GlassCard';
import { t } from '../../utils/i18n';
import { Copy, Download, MessageCircle, Check } from 'lucide-react';

const Step6Approval = ({ state, setStep }) => {
    const { language, project, stages } = state;
    const [copied, setCopied] = useState(false);

    const generateSummaryText = () => {
        const goals = project.goals?.join('، ') || 'لا يوجد';
        const fields = project.smartAnswers;
        const tone = fields?.tone?.join('، ') || 'رسمي';
        const collectFields = fields?.behavior?.filter(b => b.includes('Collect')).join('، ') || 'لا يوجد';
        const handoff = fields?.behavior?.includes('qHandoff') ? 'نعم' : 'لا';
        const links = fields?.behavior?.includes('qLinks') ? 'نعم' : 'لا يوجد';

        let text = `[Elegant Options | طلب تنفيذ أتمتة]\n`;
        text += `اسم المشروع: ${project.projectName || 'بدون اسم'}\n`;
        text += `نوع النشاط: ${project.niche || 'غير محدد'}\n`;
        text += `القناة: ${project.platform || 'whatsapp'}\n`;
        text += `الأهداف: ${goals}\n\n`;

        text += `إعدادات إضافية:\n`;
        text += `- أسلوب الرد: ${tone}\n`;
        text += `- جمع البيانات: ${collectFields}\n`;
        text += `- تحويل لموظف: ${handoff}\n`;
        text += `- روابط: ${links}\n\n`;

        text += `المسار (مرتب):\n`;

        stages.forEach((st, idx) => {
            const shortMessage = st.message ? st.message.substring(0, 120).replace(/\n/g, ' ') + (st.message.length > 120 ? '...' : '') : '';
            const buttonsList = (st.quickReplies || []).map(qr => `[${qr.label}]`).join(' - ') || 'لا يوجد';

            let nextSummary = 'غير محدد';
            if ((st.quickReplies || []).length > 0) {
                nextSummary = 'بناءً على اختيار المستخدم';
            } else if (st.defaultNext) {
                if (st.defaultNext.kind === 'nextAuto') nextSummary = 'للمرحلة التالية';
                else if (st.defaultNext.kind === 'endChat') nextSummary = 'إنهاء';
                else if (st.defaultNext.kind === 'handoffHuman') nextSummary = 'تحويل لموظف';
            }

            text += `${idx + 1}) ${st.title} — ${st.type}\n`;
            text += `• الرسالة: "${shortMessage}"\n`;
            text += `• الأزرار: ${buttonsList}\n`;
            text += `• التالي: ${nextSummary}\n\n`;
        });

        text += `أرغب بمعرفة الباقات والأسعار وتنفيذ الأتمتة بناءً على هذا المسار.`;
        return text;
    };

    const handleCopy = () => {
        navigator.clipboard.writeText(generateSummaryText());
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleDownloadJSON = () => {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state, null, 2));
        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href", dataStr);
        downloadAnchorNode.setAttribute("download", `journey_${project.projectName?.replace(/\s+/g, '_') || 'export'}.json`);
        document.body.appendChild(downloadAnchorNode);
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
    };

    const sendWhatsApp = () => {
        const text = encodeURIComponent(generateSummaryText());
        const phone = "96566305551";
        window.open(`https://wa.me/${phone}?text=${text}`, '_blank');
    };

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-3xl mx-auto pb-24 text-center mt-10 md:mt-20"
        >
            <div className="w-24 h-24 mx-auto bg-green-500/10 border border-green-500/30 rounded-[2rem] flex items-center justify-center mb-8 shadow-[0_0_30px_rgba(34,197,94,0.3)]">
                <Check className="text-green-500 w-12 h-12" />
            </div>

            <h1 className="text-4xl font-bold text-glow mb-4">
                تم بناء المسار بنجاح!
            </h1>
            <p className="text-secondary mb-10 text-lg">
                {t(language, 'approvalTitle')}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <GlassCard
                    interactive
                    className="flex flex-col items-center justify-center py-8 cursor-pointer group"
                    onClick={handleCopy}
                >
                    {copied ? <Check className="w-8 h-8 text-green-500 mb-3" /> : <Copy className="w-8 h-8 text-secondary group-hover:text-primary transition-colors mb-3" />}
                    <span className="font-semibold">{t(language, 'copySummary')}</span>
                </GlassCard>

                <GlassCard
                    interactive
                    className="flex flex-col items-center justify-center py-8 cursor-pointer group"
                    onClick={handleDownloadJSON}
                >
                    <Download className="w-8 h-8 text-secondary group-hover:text-primary transition-colors mb-3" />
                    <span className="font-semibold">{t(language, 'downloadJSON')}</span>
                </GlassCard>

                <GlassCard
                    interactive
                    className="flex flex-col items-center justify-center py-8 cursor-pointer group border-green-500/30 bg-green-500/10 hover:border-green-500"
                    onClick={sendWhatsApp}
                >
                    <MessageCircle className="w-8 h-8 text-green-500 mb-3 group-hover:scale-110 transition-transform" />
                    <span className="font-semibold text-green-400">{t(language, 'sendWhatsApp')}</span>
                </GlassCard>
            </div>

            <div className="mt-16 border-t border-border pt-8 flex justify-center">
                <Button variant="ghost" onClick={() => setStep(5)} className="px-10">
                    {t(language, 'back')}
                </Button>
            </div>
        </motion.div>
    );
};

export default Step6Approval;
