"use client";

import { useTranslations } from "next-intl";

import { AccessDenied } from "@/features/dashboard/shared/components/access-denied";
import { DashboardErrorState } from "@/features/dashboard/shared/components/dashboard-error-state";

import { ReportDeliveriesSection } from "./report-deliveries-section";
import { ReportRecipientsSection } from "./report-recipients-section";
import { ReportSettingsSection } from "./report-settings-section";

interface ReportsManagementProps {
    organizationId: string | null;
    isAdmin: boolean;
}

export function ReportsManagement({
    organizationId,
    isAdmin,
}: ReportsManagementProps) {
    const t = useTranslations("dashboardAdminReports");

    if (!isAdmin) {
        return (
            <AccessDenied
                title={t("access.title")}
                description={t("access.description")}
            />
        );
    }

    if (!organizationId) {
        return (
            <DashboardErrorState
                title={t("settings.loadErrorTitle")}
                message={t("feedback.noOrganization")}
            />
        );
    }

    return (
        <>
            <ReportSettingsSection organizationId={organizationId} />
            <ReportRecipientsSection organizationId={organizationId} />
            <ReportDeliveriesSection organizationId={organizationId} />
        </>
    );
}
