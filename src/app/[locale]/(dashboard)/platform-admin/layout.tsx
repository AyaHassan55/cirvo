import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";

import { platformAdminNavigation } from "@/features/platform-admin/config/platform-navigation";
import { formatHeaderDate } from "@/features/dashboard/shared/config/dates";
import { AccessDenied } from "@/features/dashboard/shared/components/access-denied";
import { DashboardShell } from "@/features/dashboard/shared/components/dashboard-shell";
import {
    getUserDisplayName,
    getUserInitials,
    getUserTimezone,
    resolveAvatarUrl,
} from "@/features/dashboard/shared/utils/user-display";
import { authenticate, isPlatformAdmin } from "@/lib/auth/auth-guards";

interface IProps {
    children: ReactNode;
}

export default async function PlatformAdminDashboardLayout({
    children,
}: IProps) {
    const [t, locale] = await Promise.all([
        getTranslations("dashboardPlatformAdmin"),
        getLocale(),
    ]);

    // Server-side guard: only users with `user.isPlatformAdmin === true` may
    // render /platform-admin. Unauthenticated users go to login; other roles
    // get access-denied.
    const user = await authenticate();
    if (!user) {
        redirect(`/${locale}/login`);
    }

    if (!(await isPlatformAdmin(user))) {
        return (
            <AccessDenied
                title={t("accessDenied.title")}
                description={t("accessDenied.description")}
            />
        );
    }

    const displayName = getUserDisplayName(user, "—");
    const timeZone = getUserTimezone(user);

    return (
        <DashboardShell
            navConfig={platformAdminNavigation}
            orgs={[]}
            user={{
                name: displayName,
                initials: getUserInitials(displayName),
                roleLabel: t("profile.role"),
                avatarUrl: resolveAvatarUrl(user),
            }}
            header={{
                title: t("header.title"),
                subtitle: t("header.subtitle", {
                    date: formatHeaderDate(new Date(), locale, timeZone),
                }),
                showSearch: false,
            }}
        >
            {children}
        </DashboardShell>
    );
}
