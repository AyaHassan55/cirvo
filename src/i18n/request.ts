import * as rootParams from "next/root-params";
import { notFound } from "next/navigation";
import { getRequestConfig } from "next-intl/server";
import { hasLocale } from "next-intl";

import { routing } from "./routing";

export default getRequestConfig(async ({ locale }) => {
    const resolvedLocale = locale ?? await rootParams.locale();

    if (!hasLocale(routing.locales, resolvedLocale)) {
        notFound();
    }

    const messages = {
        common: (await import(`../messages/${resolvedLocale}/common.json`)).default,
        auth: (await import(`../messages/${resolvedLocale}/auth.json`)).default,
        navbar: (await import(`../messages/${resolvedLocale}/navbar.json`)).default,
        home: (await import(`../messages/${resolvedLocale}/home.json`)).default,
        features: (await import(`../messages/${resolvedLocale}/features.json`)).default,
        footer: (await import(`../messages/${resolvedLocale}/footer.json`)).default,
        about: (await import(`../messages/${resolvedLocale}/about.json`)).default,
        pricing: (await import(`../messages/${resolvedLocale}/pricing.json`)).default,
        security: (await import(`../messages/${resolvedLocale}/security.json`)).default,
        help: (await import(`../messages/${resolvedLocale}/help.json`)).default,
        contact: (await import(`../messages/${resolvedLocale}/contact.json`)).default,
        dashboard: (await import(`../messages/${resolvedLocale}/dashboard.json`)).default,
        dashboardAdminStudent: (await import(`../messages/${resolvedLocale}/dashboard/admin/student.json`)).default,
        dashboardAdminRooms: (await import(`../messages/${resolvedLocale}/dashboard/admin/rooms.json`)).default,
        dashboardAdminReports: (await import(`../messages/${resolvedLocale}/dashboard/admin/reports.json`)).default,
        dashboardAdminAuditLogs: (await import(`../messages/${resolvedLocale}/dashboard/admin/audit-logs.json`)).default,
        dashboardAttendance: (await import(`../messages/${resolvedLocale}/dashboard/admin/attendance.json`)).default,
        dashboardAdminAccessLink: (await import(`../messages/${resolvedLocale}/dashboard/admin/access-link.json`)).default,
        dashboardAdminPlanBilling: (await import(`../messages/${resolvedLocale}/dashboard/admin/plan-billing.json`)).default,
        dashboardPreferences: (await import(`../messages/${resolvedLocale}/dashboard/preferences.json`)).default,
        dashboardCommon: (await import(`../messages/${resolvedLocale}/dashboard/common.json`)).default,
        dashboardMentor: (await import(`../messages/${resolvedLocale}/dashboard/mentor.json`)).default,
        dashboardStudent: (await import(`../messages/${resolvedLocale}/dashboard/student.json`)).default,
        dashboardPlatformAdmin: (await import(`../messages/${resolvedLocale}/dashboard/platform-admin.json`)).default,
        dashboardOverview: (await import(`../messages/${resolvedLocale}/dashboard/overview.json`)).default,
        dashboardMyAttendance: (await import(`../messages/${resolvedLocale}/dashboard/my-attendance.json`)).default

    };

    return {
        locale: resolvedLocale,
        messages,
    };
});
