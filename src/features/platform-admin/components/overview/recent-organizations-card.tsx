"use client";

import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import { Skeleton } from "@/features/dashboard/shared/components/skeleton";
import type { PlatformOrganization } from "@/features/platform-admin/types";

import {
    STATUS_DOT_STYLES,
    avatarColorFor,
    initialsFromName,
    organizationSubtitle,
    statusTone,
} from "./overview-utils";

interface RecentOrganizationsCardProps {
    organizations: PlatformOrganization[];
    loading: boolean;
}

/**
 * Left-hand list card mirroring Figma's "Live in the office now": the latest
 * organizations with their status indicator.
 */
export function RecentOrganizationsCard({
    organizations,
    loading,
}: RecentOrganizationsCardProps) {
    const t = useTranslations("dashboardPlatformAdmin");

    return (
        <section className="flex h-full flex-col gap-6 rounded-24 border border-gray-200 bg-card px-4 py-6 font-inter">
            <div className="flex items-center justify-between gap-3">
                <h2 className="text-20 font-bold leading-6 text-gray-950">
                    {t("overview.recent.title")}
                </h2>
                <Link
                    href="/platform-admin/organizations"
                    className="shrink-0 text-12 leading-4 text-dashboard-chart-blue transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dashboard-chart-blue"
                >
                    {t("overview.recent.viewAll")}
                </Link>
            </div>

            {loading ? (
                <ul className="flex flex-col gap-6" aria-hidden>
                    {[0, 1, 2, 3, 4, 5].map((row) => (
                        <li key={row} className="flex h-10.5 items-center gap-3">
                            <Skeleton className="h-9.5 w-9.5 shrink-0 rounded-full" />
                            <div className="flex flex-1 flex-col gap-1.5">
                                <Skeleton className="h-[22px] w-[140px]" />
                                <Skeleton className="h-4 w-[90px]" />
                            </div>
                            <Skeleton className="h-3.5 w-3.5 rounded-full" />
                        </li>
                    ))}
                </ul>
            ) : organizations.length > 0 ? (
                <ul className="flex flex-col gap-6">
                    {organizations.map((organization) => {
                        const dot =
                            STATUS_DOT_STYLES[
                                statusTone(organization.status)
                            ];
                        return (
                            <li
                                key={organization.id}
                                className="flex h-10.5 items-center gap-3"
                            >
                                <span
                                    aria-hidden
                                    className="grid h-9.5 w-9.5 shrink-0 place-items-center rounded-full text-14 font-bold text-dashboard-on-color"
                                    style={{
                                        backgroundColor: avatarColorFor(
                                            organization.name,
                                        ),
                                    }}
                                >
                                    {initialsFromName(organization.name)}
                                </span>
                                <span className="flex min-w-0 flex-1 flex-col">
                                    <span className="truncate text-16 font-bold leading-5.5 text-gray-950">
                                        {organization.name}
                                    </span>
                                    <span className="truncate text-12 leading-4 text-dashboard-muted-blue">
                                        {organizationSubtitle(organization)}
                                    </span>
                                </span>
                                <span
                                    role="img"
                                    aria-label={t(
                                        `overview.recent.status.${organization.status}`,
                                    )}
                                    className="grid h-3.5 w-3.5 shrink-0 place-items-center rounded-full"
                                    style={{ backgroundColor: dot.bg }}
                                >
                                    <span
                                        className="h-2 w-2 rounded-full"
                                        style={{ backgroundColor: dot.dot }}
                                    />
                                </span>
                            </li>
                        );
                    })}
                </ul>
            ) : (
                <p className="px-1 py-5 text-center text-14 leading-5 text-gray-400">
                    {t("overview.recent.empty")}
                </p>
            )}
        </section>
    );
}
