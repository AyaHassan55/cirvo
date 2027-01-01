"use client";

import { useState } from "react";
import { Building2, Mail, Phone } from "lucide-react";
import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import type { PlatformOrganization } from "@/features/platform-admin/types";

import {
    avatarColorFor,
    initialsFromName,
    sortOrganizationsByCreatedAt,
} from "./overview-utils";

type SortDirection = "desc" | "asc";

interface OrganizationsSectionProps {
    dateLabel: string;
    pendingOrganizations: PlatformOrganization[];
    suspendedOrganizations: PlatformOrganization[];
    pendingLoading: boolean;
    suspendedLoading: boolean;
}

interface OrganizationListProps {
    title: string;
    headerBg: string;
    organizations: PlatformOrganization[];
    loading: boolean;
}

function OrganizationContact({
    organization,
}: {
    organization: PlatformOrganization;
}) {
    const phone = organization.admin?.phone?.trim();
    const email = organization.admin?.email?.trim();

    if (phone) {
        return (
            <a
                href={`tel:${phone.replace(/\s/g, "")}`}
                className="flex min-w-0 shrink items-center gap-1.5 text-primary-600 hover:underline"
            >
                <Phone
                    aria-hidden
                    className="h-4 w-4 shrink-0 text-dashboard-icon-black"
                    strokeWidth={1.75}
                />
                <span className="truncate text-14 font-medium leading-5">
                    {phone}
                </span>
            </a>
        );
    }

    if (email) {
        return (
            <a
                href={`mailto:${email}`}
                className="flex min-w-0 shrink items-center gap-1.5 text-primary-600 hover:underline"
            >
                <Mail
                    aria-hidden
                    className="h-4 w-4 shrink-0 text-dashboard-icon-black"
                    strokeWidth={1.75}
                />
                <span className="truncate text-14 font-medium leading-5">
                    {email}
                </span>
            </a>
        );
    }

    return <span className="text-14 leading-5 text-gray-400">—</span>;
}

function OrganizationList({
    title,
    headerBg,
    organizations,
    loading,
}: OrganizationListProps) {
    const t = useTranslations("dashboardPlatformAdmin");

    return (
        <div className="flex min-w-0 flex-col gap-0.5 overflow-hidden rounded-lg border border-gray-200 bg-card p-3">
            <div
                className="flex items-center justify-between gap-3 rounded-[4px] px-3 py-2"
                style={{ backgroundColor: headerBg }}
            >
                <span className="text-16 font-semibold leading-5.5 text-sidebar-foreground">
                    {title}
                </span>
                <span className="text-12 font-semibold leading-4 text-sidebar-foreground">
                    {t("overview.organizations.adminColumn")}
                </span>
            </div>

            {loading ? (
                <div className="flex flex-col gap-2 px-1 py-3">
                    {[0, 1].map((row) => (
                        <div
                            key={row}
                            className="motion-guard h-9 animate-pulse rounded-lg bg-gray-50"
                        />
                    ))}
                </div>
            ) : organizations.length > 0 ? (
                organizations.map((organization) => (
                    <div
                        key={organization.id}
                        className="flex min-h-[52px] items-center justify-between gap-3 px-1 py-2"
                    >
                        <div className="flex min-w-0 items-center gap-2">
                            <span
                                aria-hidden
                                className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-dashboard-on-color text-13 font-bold text-dashboard-on-color"
                                style={{
                                    backgroundColor: avatarColorFor(
                                        organization.name,
                                    ),
                                }}
                            >
                                {initialsFromName(organization.name)}
                            </span>
                            <span className="truncate text-14 font-medium leading-5 text-sidebar-foreground">
                                {organization.name}
                            </span>
                        </div>
                        <OrganizationContact organization={organization} />
                    </div>
                ))
            ) : (
                <p className="px-1 py-5 text-center text-14 leading-5 text-gray-400">
                    {t("overview.organizations.empty")}
                </p>
            )}
        </div>
    );
}

/**
 * Full-width organizations card mirroring the Figma "Attendance by date"
 * section: heading + date, sort presets, manage link and two status lists.
 */
export function OrganizationsSection({
    dateLabel,
    pendingOrganizations,
    suspendedOrganizations,
    pendingLoading,
    suspendedLoading,
}: OrganizationsSectionProps) {
    const t = useTranslations("dashboardPlatformAdmin");
    const [sort, setSort] = useState<SortDirection>("desc");

    const sortedPending = sortOrganizationsByCreatedAt(
        pendingOrganizations,
        sort,
    );
    const sortedSuspended = sortOrganizationsByCreatedAt(
        suspendedOrganizations,
        sort,
    );

    const presetClass = (isSelected: boolean) =>
        [
            "flex h-8 items-center justify-center rounded-lg px-3 font-manrope text-16 font-medium leading-7 transition-colors sm:px-4 sm:text-18",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-500",
            isSelected
                ? "bg-primary-100 text-primary-600"
                : "text-sidebar-foreground hover:bg-dashboard-hover",
        ].join(" ");

    return (
        <section className="flex flex-col gap-4 rounded-2xl border border-gray-200 bg-card p-4 font-inter sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex min-w-0 flex-col gap-1">
                    <h2 className="text-20 font-bold leading-6 text-sidebar-foreground">
                        {t("overview.organizations.title")}
                    </h2>
                    <p className="text-14 leading-5 text-sidebar-foreground">
                        {dateLabel}
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <div
                        role="group"
                        aria-label={t("overview.organizations.sortLabel")}
                        className="flex items-center gap-1 rounded-lg bg-gray-50 p-1"
                    >
                        <button
                            type="button"
                            aria-pressed={sort === "desc"}
                            onClick={() => setSort("desc")}
                            className={presetClass(sort === "desc")}
                        >
                            {t("overview.organizations.newest")}
                        </button>
                        <button
                            type="button"
                            aria-pressed={sort === "asc"}
                            onClick={() => setSort("asc")}
                            className={presetClass(sort === "asc")}
                        >
                            {t("overview.organizations.oldest")}
                        </button>
                    </div>

                    <Link
                        href="/platform-admin/organizations"
                        className="flex h-10 items-center gap-2 rounded-lg border border-secondary-500 px-3 font-manrope text-16 font-medium leading-7 text-secondary-500 transition-colors hover:bg-dashboard-secondary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-500 sm:h-12 sm:px-4 sm:text-18"
                    >
                        <Building2
                            aria-hidden
                            className="h-5 w-5 sm:h-6 sm:w-6"
                            strokeWidth={1.75}
                        />
                        {t("overview.organizations.manage")}
                    </Link>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                <OrganizationList
                    title={t("overview.organizations.pendingList")}
                    headerBg="var(--warning-50)"
                    organizations={sortedPending}
                    loading={pendingLoading}
                />
                <OrganizationList
                    title={t("overview.organizations.suspendedList")}
                    headerBg="var(--error-50)"
                    organizations={sortedSuspended}
                    loading={suspendedLoading}
                />
            </div>

            <p className="text-12 leading-4 text-sidebar-foreground">
                {t("overview.organizations.note")}
            </p>
        </section>
    );
}
