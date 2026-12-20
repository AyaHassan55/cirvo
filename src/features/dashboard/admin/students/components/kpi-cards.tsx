import { useTranslations } from "next-intl";

import { SectionFadeIn } from "@/features/dashboard/shared/components/section-fade-in";
import { KPIS } from "../data/students-data";
import type { KpiCard } from "../types";

const NOTE_TONE_CLASS: Record<KpiCard["noteTone"], string> = {
    success: "text-success-500",
    danger: "text-error-500",
    muted: "text-dashboard-students-dark-label",
};

function KpiCardItem({ kpi }: { kpi: KpiCard }) {
    const t = useTranslations("dashboardAdminStudent");
    const isDark = kpi.variant === "dark";

    return (
        <div
            className={`flex min-w-0 flex-1 flex-col gap-1 rounded-[14px] p-4 ${isDark
                    ? "bg-[linear-gradient(135deg,#0e1530_0%,#1b1f4a_60%,#0e7490_100%)]"
                    : "border border-dashboard-students-border bg-card"
                }`}
        >
            <span
                className={`font-inter text-14 leading-5 font-medium ${isDark
                        ? "text-dashboard-students-dark-label"
                        : "text-gray-400"
                    }`}
            >
                {t(kpi.labelKey)}
            </span>
            <span
                className={`font-inter text-32 leading-[38px] font-semibold ${isDark ? "text-[#f2f2f3]" : "text-gray-950"
                    }`}
            >
                {kpi.value}
            </span>
            <span
                className={`font-inter text-12 leading-4 ${isDark
                        ? "text-dashboard-students-dark-label"
                        : NOTE_TONE_CLASS[kpi.noteTone]
                    }`}
            >
                {t(kpi.noteKey)}
            </span>
        </div>
    );
}

export function KpiCards() {
    return (
        <SectionFadeIn delay={0.05}>
            <div className="flex flex-col gap-4 sm:flex-row">
                {KPIS.map((kpi) => (
                    <KpiCardItem key={kpi.id} kpi={kpi} />
                ))}
            </div>
        </SectionFadeIn>
    );
}
