import type { ReactNode } from "react";
import { getLocale, getTranslations } from "next-intl/server";

import { mentorNavigation } from "@/features/dashboard/mentor/config/mentor-navigation";
import { mentorShellOrgs } from "@/features/dashboard/mentor/data/shell";
import { formatHeaderDate } from "@/features/dashboard/shared/config/dates";
import { AccessDenied } from "@/features/dashboard/shared/components/access-denied";
import { DashboardShell } from "@/features/dashboard/shared/components/dashboard-shell";
import {
  getUserDisplayName,
  getUserInitials,
  getUserTimezone,
  resolveAvatarUrl,
} from "@/features/dashboard/shared/utils/user-display";
import { enforceDashboardAccess } from "@/lib/auth/auth-guards";

interface IProps {
  children: ReactNode;
}

export default async function MentorDashboardLayout({ children }: IProps) {
  const [t, tDashboard, locale] = await Promise.all([
    getTranslations("dashboardMentor"),
    getTranslations("dashboard"),
    getLocale(),
  ]);

  // Server-side role check: only a `mentor` membership may render /mentor.
  const user = await enforceDashboardAccess("mentor", locale);
  if (!user) {
    return (
      <AccessDenied
        title={tDashboard("accessDenied.title")}
        description={tDashboard("accessDenied.description")}
      />
    );
  }

  const displayName = getUserDisplayName(user, "—");
  const timeZone = getUserTimezone(user);

  return (
    <DashboardShell
      navConfig={mentorNavigation}
      orgs={mentorShellOrgs.map(({ roleKey, ...org }) => ({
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
        subtitle: t("header.subtitle", {
          date: formatHeaderDate(new Date(), locale, timeZone),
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
