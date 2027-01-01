"use client";

import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import { Skeleton } from "@/features/dashboard/shared/components/skeleton";

export interface AttentionItem {
    id: string;
    title: string;
    detail: string;
    initials: string;
    avatarBg: string;
    pillBg: string;
    dotColor: string;
    textColor: string;
    pillLabel: string;
}

interface AttentionCardProps {
    items: AttentionItem[];
    loading: boolean;
    openAllHref: string;
}

/**
 * Right-hand list card mirroring Figma's "Needs your review": pending
 * organizations and unanswered contact messages that require a decision.
 */
export function AttentionCard({
    items,
    loading,
    openAllHref,
}: AttentionCardProps) {
    const t = useTranslations("dashboardPlatformAdmin");

    return (
        <section className="flex h-full flex-col gap-6 rounded-24 border border-gray-200 bg-card px-4 py-6 font-inter">
            <div className="flex items-center justify-between gap-3">
                <h2 className="text-20 font-bold leading-6 text-gray-950">
                    {t("overview.attention.title")}
                </h2>
                <Link
                    href={openAllHref}
                    className="shrink-0 text-12 leading-4 text-dashboard-chart-blue transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dashboard-chart-blue"
                >
                    {t("overview.attention.openAll")}
                </Link>
            </div>

            {loading ? (
                <ul className="flex flex-col gap-6" aria-hidden>
                    {[0, 1, 2, 3].map((row) => (
                        <li key={row} className="flex items-start gap-2">
                            <Skeleton className="h-9.5 w-9.5 shrink-0 rounded-full" />
                            <div className="flex flex-1 flex-col gap-1.5">
                                <Skeleton className="h-6 w-[110px] rounded-full" />
                                <Skeleton className="h-[22px] w-[150px]" />
                                <Skeleton className="h-4 w-[200px] max-w-full" />
                            </div>
                        </li>
                    ))}
                </ul>
            ) : items.length > 0 ? (
                <ul className="flex flex-col gap-6">
                    {items.map((item) => (
                        <li key={item.id} className="flex items-start gap-2">
                            <span
                                aria-hidden
                                className="grid h-9.5 w-9.5 shrink-0 place-items-center rounded-full text-14 font-bold text-white"
                                style={{ backgroundColor: item.avatarBg }}
                            >
                                {item.initials}
                            </span>
                            <span className="flex min-w-0 flex-1 flex-col gap-1">
                                <span
                                    className="inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 font-readex text-12-5 font-medium leading-4"
                                    style={{
                                        backgroundColor: item.pillBg,
                                        color: item.textColor,
                                    }}
                                >
                                    <span
                                        aria-hidden
                                        className="h-1.5 w-1.5 rounded-full"
                                        style={{ backgroundColor: item.dotColor }}
                                    />
                                    {item.pillLabel}
                                </span>
                                <span className="truncate text-16 font-bold leading-5.5 text-gray-950">
                                    {item.title}
                                </span>
                                <span
                                    className="truncate text-12 leading-4 text-gray-950"
                                    title={item.detail}
                                >
                                    {item.detail}
                                </span>
                            </span>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="px-1 py-5 text-center text-14 leading-5 text-gray-400">
                    {t("overview.attention.empty")}
                </p>
            )}
        </section>
    );
}
