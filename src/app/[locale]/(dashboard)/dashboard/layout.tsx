import type { ReactNode } from "react";
import { getLocale, getTranslations } from "next-intl/server";

import { adminNavigation } from "@/features/dashboard/admin/config/admin-navigation";
import { formatHeaderDate } from "@/features/dashboard/shared/config/dates";
import { DashboardShell } from "@/features/dashboard/shared/components/dashboard-shell";
import {
    headerSubtitleDate,
    shellOrgs,
    shellUser,
} from "@/features/dashboard/shared/data/shell-data";

interface IProps {
    children: ReactNode;
}

/**
 * Admin role layout: composes the shared `DashboardShell` with the Admin
 * navigation config. Mentor/Student get their own route layouts later — no
 * role conditionals live here or in the shell.
 */
export default async function AdminDashboardLayout({ children }: IProps) {
    const [t, locale] = await Promise.all([getTranslations("dashboard"), getLocale()]);

    return (
        <DashboardShell
            navConfig={adminNavigation}
            orgs={shellOrgs}
            user={shellUser}
            header={{
                title: t("header.title"),
                subtitle: t("header.subtitle", {
                    date: formatHeaderDate(headerSubtitleDate, locale),
                }),
            }}
        >
            {children}
        </DashboardShell>
    );
}
