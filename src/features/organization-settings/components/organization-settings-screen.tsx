"use client";

import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { DashboardPageHeader } from "@/features/dashboard/shared/components/dashboard-page-header";

import { useOrganizationSettings } from "../hooks/use-organization-settings";
import { getOrganizationSettingsErrorMessage } from "../utils/organization-settings";
import { OrganizationSettingsForm } from "./organization-settings-form";
import { OrganizationSettingsSkeleton } from "./organization-settings-skeleton";

/**
 * Client boundary for the server-rendered preferences page. Loading state uses
 * a layout-matching skeleton; errors keep the page header and offer a retry.
 */
export function OrganizationSettingsScreen() {
    const t = useTranslations("dashboardPreferences");
    const tFeedback = useTranslations("dashboardPreferences.feedback");
    const { data, isPending, isError, isFetching, error, refetch } =
        useOrganizationSettings();

    if (isPending) {
        return <OrganizationSettingsSkeleton label={t("page.loading")} />;
    }

    if (isError || !data) {
        const message = getOrganizationSettingsErrorMessage(
            error,
            tFeedback,
            "loadFailed",
        );

        return (
            <div className="flex flex-col gap-6">
                <DashboardPageHeader
                    title={t("page.title")}
                    description={t("page.subtitle")}
                />

                <div
                    role="alert"
                    className="flex flex-col items-start gap-4 rounded-[14px] border border-error-600 bg-white p-5"
                >
                    <div className="flex min-w-0 flex-col gap-1">
                        <h2 className="font-inter text-16 font-semibold leading-5.5 text-gray-950">
                            {tFeedback("loadErrorTitle")}
                        </h2>
                        <p className="font-readex text-14 leading-5.5 text-text-muted">
                            {message}
                        </p>
                    </div>

                    <Button
                        type="button"
                        variant="outline"
                        isLoading={isFetching}
                        loadingText={tFeedback("retry")}
                        onClick={() => void refetch()}
                        className="h-10 min-w-30 rounded-lg px-4 font-pjs text-14 font-semibold"
                    >
                        {tFeedback("retry")}
                    </Button>
                </div>
            </div>
        );
    }

    return <OrganizationSettingsForm organization={data} />;
}
