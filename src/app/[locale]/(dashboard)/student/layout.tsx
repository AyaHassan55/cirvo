import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";

import { studentNavigation } from "@/features/dashboard/student/config/student-navigation";
import {
    studentShellOrgs,
    studentShellUser,
} from "@/features/dashboard/student/data/shell";
import { DashboardShell } from "@/features/dashboard/shared/components/dashboard-shell";

interface IProps {
    children: ReactNode;
}

export default async function StudentDashboardLayout({ children }: IProps) {
    const t = await getTranslations("dashboardStudent");
    const firstName = studentShellUser.name.split(" ")[0];

    return (
        <DashboardShell
            navConfig={studentNavigation}
            orgs={studentShellOrgs.map(({ roleKey, ...org }) => ({
                ...org,
                roleLabel: t(roleKey),
            }))}
            user={{
                name: studentShellUser.name,
                initials: studentShellUser.initials,
                roleLabel: t(studentShellUser.roleKey),
                avatarClassName: studentShellUser.avatarClassName,
                avatarTextClassName: studentShellUser.avatarTextClassName,
            }}
            header={{
                title: t("header.title"),
                subtitle: t("header.subtitle", { name: firstName }),
                titleClassName:
                    "truncate font-pjs text-18 font-bold leading-6 text-gray-950",
                subtitleClassName:
                    "truncate font-pjs text-12 leading-4 text-gray-400",
                chip: { text: t("header.status"), tone: "warning" },
                primaryAction: {
                    label: t("header.enterOffice"),
                    href: "/student/office",
                    className: "font-pjs",
                },
            }}
        >
            {children}
        </DashboardShell>
    );
}
