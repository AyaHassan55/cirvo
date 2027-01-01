"use client";

import { useTranslations } from "next-intl";

interface BreakdownCardProps {
    active: number;
    pending: number;
    suspended: number;
}

interface BreakdownRow {
    id: "active" | "pending" | "suspended";
    value: number;
    fill: string;
}

/**
 * Right-hand comparison card mirroring Figma's "Teams compared": share of
 * organizations in each status with animated progress bars and a hint box.
 */
export function BreakdownCard({
    active,
    pending,
    suspended,
}: BreakdownCardProps) {
    const t = useTranslations("dashboardPlatformAdmin");

    const total = active + pending + suspended;
    const rows: BreakdownRow[] = [
        { id: "active", value: active, fill: "var(--dashboard-team-violet)" },
        { id: "pending", value: pending, fill: "var(--dashboard-chart-blue)" },
        {
            id: "suspended",
            value: suspended,
            fill: "var(--dashboard-team-cyan)",
        },
    ];

    return (
        <section className="flex h-full flex-col gap-6 rounded-24 border border-gray-200 bg-card px-4 py-6 font-inter">
            <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between gap-3">
                    <h2 className="text-20 font-bold leading-6 text-gray-950">
                        {t("overview.breakdown.title")}
                    </h2>
                    <span className="text-12 leading-4 text-gray-400">
                        {t("overview.breakdown.subtitle")}
                    </span>
                </div>
            </div>

            <ul className="flex flex-col gap-6">
                {rows.map((row) => {
                    const percent =
                        total > 0 ? Math.round((row.value / total) * 100) : 0;
                    const label = t(`overview.breakdown.${row.id}`);
                    return (
                        <li key={row.id} className="flex flex-col gap-2">
                            <div className="flex items-baseline justify-between gap-3">
                                <span className="text-14 leading-5 text-gray-950">
                                    {label}
                                </span>
                                <span className="flex items-baseline gap-1.5">
                                    <span className="text-14 leading-5 text-gray-950">
                                        {percent}%
                                    </span>
                                    <span className="text-12 leading-4 text-gray-400">
                                        {t("overview.breakdown.share")}
                                    </span>
                                </span>
                            </div>
                            <div
                                role="img"
                                aria-label={`${label}: ${percent}%`}
                                className="h-1.5 w-full overflow-hidden rounded-full bg-dashboard-chart-grid"
                            >
                                <div
                                    className="h-full rounded-full motion-guard transition-[width] duration-700 motion-reduce:transition-none"
                                    style={{
                                        width: `${percent}%`,
                                        backgroundColor: row.fill,
                                    }}
                                />
                            </div>
                        </li>
                    );
                })}
            </ul>

            <p className="mt-auto rounded-24 bg-gray-50 px-4 py-4.5 text-14 leading-5 text-gray-400">
                {t("overview.breakdown.note")}
            </p>
        </section>
    );
}
