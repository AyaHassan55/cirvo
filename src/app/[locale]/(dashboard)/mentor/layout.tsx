import type { ReactNode } from "react";
import { getLocale, getTranslations } from "next-intl/server";

import { mentorNavigation } from "@/features/dashboard/mentor/config/mentor-navigation";
import {
    mentorShellOrgs,
    mentorShellUser,
} from "@/features/dashboard/mentor/data/shell";
import { formatHeaderDate } from "@/features/dashboard/shared/config/dates";
import { DashboardShell } from "@/features/dashboard/shared/components/dashboard-shell";

interface IProps {
    children: ReactNode;
}

export default async function MentorDashboardLayout({ children }: IProps) {
    const [t, locale] = await Promise.all([
        getTranslations("dashboardMentor"),
        getLocale(),
    ]);

    return (
        <DashboardShell
            navConfig={mentorNavigation}
            orgs={mentorShellOrgs.map(({ roleKey, ...org }) => ({
                ...org,
                roleLabel: t(roleKey),
            }))}
            user={{
                name: mentorShellUser.name,
                initials: mentorShellUser.initials,
                roleLabel: t(mentorShellUser.roleKey),
                avatarClassName: mentorShellUser.avatarClassName,
                avatarTextClassName: mentorShellUser.avatarTextClassName,
            }}
            header={{
                title: t("header.title"),
                subtitle: t("header.subtitle", {
                    date: formatHeaderDate(new Date(), locale),
                }),
                titleClassName:
                    "truncate font-pjs text-22 font-extrabold leading-6 text-gray-950",
                subtitleClassName:
                    "truncate font-pjs text-13 leading-4 text-gray-400",
                chip: { text: t("header.status"), tone: "primary" },
                primaryAction: {
                    label: t("header.enterOffice"),
                    href: "/mentor/office",
                    className: "font-pjs",
                },
            }}
        >
            {children}
        </DashboardShell>
    );
}
