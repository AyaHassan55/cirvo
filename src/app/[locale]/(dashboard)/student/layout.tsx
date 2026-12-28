import type { ReactNode } from "react";
import { getLocale, getTranslations } from "next-intl/server";

import { studentNavigation } from "@/features/dashboard/student/config/student-navigation";
import { studentShellOrgs } from "@/features/dashboard/student/data/shell";
import { AccessDenied } from "@/features/dashboard/shared/components/access-denied";
import { DashboardShell } from "@/features/dashboard/shared/components/dashboard-shell";
import {
  getUserDisplayName,
  getUserInitials,
  resolveAvatarUrl,
} from "@/features/dashboard/shared/utils/user-display";
import { enforceDashboardAccess } from "@/lib/auth/auth-guards";

interface IProps {
  children: ReactNode;
}

export default async function StudentDashboardLayout({ children }: IProps) {
  const [t, tDashboard, locale] = await Promise.all([
    getTranslations("dashboardStudent"),
    getTranslations("dashboard"),
    getLocale(),
  ]);

  // Server-side role check: only a `student` membership may render /student.
  const user = await enforceDashboardAccess("student", locale);
  if (!user) {
    return (
      <AccessDenied
        title={tDashboard("accessDenied.title")}
        description={tDashboard("accessDenied.description")}
      />
    );
  }

  const displayName = getUserDisplayName(user, "—");
  const firstName = displayName.split(" ")[0] || displayName;

  return (
    <DashboardShell
      navConfig={studentNavigation}
      orgs={studentShellOrgs.map(({ roleKey, ...org }) => ({
        ...org,
        roleLabel: t(roleKey),
      }))}
      user={{
        name: displayName,
        initials: getUserInitials(displayName),
        roleLabel: t("org.role"),
        avatarUrl: resolveAvatarUrl(user),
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
