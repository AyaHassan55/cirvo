import type { ReactNode } from "react";
import { getLocale, getTranslations } from "next-intl/server";

import { adminNavigation } from "@/features/dashboard/admin/config/admin-navigation";
import { formatHeaderDate } from "@/features/dashboard/shared/config/dates";
import { AccessDenied } from "@/features/dashboard/shared/components/access-denied";
import { DashboardShell } from "@/features/dashboard/shared/components/dashboard-shell";
import { shellOrgs } from "@/features/dashboard/shared/data/shell-data";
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

export default async function AdminDashboardLayout({ children }: IProps) {
  const [t, locale] = await Promise.all([
    getTranslations("dashboard"),
    getLocale(),
  ]);

  // Server-side role check: only an `admin` membership may render /admin.
  // Unauthenticated users go to login; other roles are redirected to their
  // own dashboard; accounts without a membership get access-denied.
  const user = await enforceDashboardAccess("admin", locale);
  if (!user) {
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
          href: "/admin/office",
        },
      }}
    >
      {children}
    </DashboardShell>
  );
}
