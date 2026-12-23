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


export default async function AdminDashboardLayout({ children }: IProps) {
    const [t, locale] = await Promise.all([getTranslations("dashboard"), getLocale()]);

    return (
        <DashboardShell
            navConfig={adminNavigation}
            orgs={shellOrgs.map(({ roleKey, ...org }) => ({
                ...org,
                roleLabel: t(roleKey),
            }))}
            user={{
                name: shellUser.name,
                initials: shellUser.initials,
                roleLabel: t(shellUser.roleKey),
            }}
            header={{
                title: t("header.title"),
                subtitle: t("header.subtitle", {
                    date: formatHeaderDate(headerSubtitleDate, locale),
                }),
                showSearch: true,
                primaryAction: {
                    label: t("header.enterOffice"),
                    href: "/dashboard/office",
                },
            }}
        >
            {children}
        </DashboardShell>
    );
}
