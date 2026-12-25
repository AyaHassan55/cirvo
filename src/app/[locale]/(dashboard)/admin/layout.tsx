import type { ReactNode } from "react";
import { getLocale, getTranslations } from "next-intl/server";

import { adminNavigation } from "@/features/dashboard/admin/config/admin-navigation";
import { formatHeaderDate } from "@/features/dashboard/shared/config/dates";
import { DashboardShell } from "@/features/dashboard/shared/components/dashboard-shell";
import { shellOrgs } from "@/features/dashboard/shared/data/shell-data";
import {
  getUserDisplayName,
  getUserInitials,
  getUserTimezone,
  resolveAvatarUrl,
} from "@/features/dashboard/shared/utils/user-display";
import { returnToken } from "@/lib/auth/return-token";

interface IProps {
  children: ReactNode;
}

export default async function AdminDashboardLayout({ children }: IProps) {
  const [t, locale, user] = await Promise.all([
    getTranslations("dashboard"),
    getLocale(),
    returnToken(),
  ]);

  const displayName = getUserDisplayName(user, "—");
  const timeZone = getUserTimezone(user);

  return (
    <DashboardShell
      navConfig={adminNavigation}
      orgs={shellOrgs.map(({ roleKey, ...org }) => ({
        ...org,
        roleLabel: t(roleKey),
      }))}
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
