"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Save } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    AppSelect,
    type AppSelectOption,
} from "@/features/dashboard/shared/components/app-select";
import { DashboardErrorState } from "@/features/dashboard/shared/components/dashboard-error-state";
import { Skeleton } from "@/features/dashboard/shared/components/skeleton";

import { useReportSettings, useUpdateReportSettings } from "../hooks/use-report-settings";
import { reportSettingsPayloadSchema } from "../schemas/reports.schema";
import type { ReportSettings } from "../types";
import {
    getReportsErrorMessage,
    getWeekdayOptions,
    ReportsRequestError,
} from "../utils/reports";

interface ReportSettingsFormProps {
    organizationId: string;
    initialSettings: ReportSettings;
}

function ReportSettingsForm({
    organizationId,
    initialSettings,
}: ReportSettingsFormProps) {
    const t = useTranslations("dashboardAdminReports.settings");
    const locale = useLocale();
    const { updateReportSettings, isPending } =
        useUpdateReportSettings(organizationId);

    const [sendTime, setSendTime] = useState(initialSettings.sendTime);
    const [weeklyDay, setWeeklyDay] = useState(
        String(initialSettings.weeklyDay),
    );
    const [errors, setErrors] = useState<Record<string, string>>({});

    const weekdayOptions = useMemo<AppSelectOption[]>(
        () =>
            getWeekdayOptions(locale).map((option) => ({
                value: String(option.value),
                label: option.label,
            })),
        [locale],
    );

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (isPending) return;

        const parsedDay = Number(weeklyDay);
        const parsed = reportSettingsPayloadSchema.safeParse({
            sendTime: sendTime.trim(),
            weeklyDay: parsedDay,
        });

        if (!parsed.success) {
            const nextErrors: Record<string, string> = {};
            for (const issue of parsed.error.issues) {
                const key = issue.path.join(".") || "form";
                if (key === "sendTime") nextErrors.sendTime = t("validationTime");
                else if (key === "weeklyDay")
                    nextErrors.weeklyDay = t("validationDay");
            }
            setErrors(nextErrors);
            return;
        }

        setErrors({});
        try {
            const saved = await updateReportSettings(parsed.data);
            setSendTime(saved.sendTime);
            setWeeklyDay(String(saved.weeklyDay));
        } catch (error) {
            if (error instanceof ReportsRequestError && error.errors) {
                const nextErrors: Record<string, string> = {};
                if (error.errors.sendTime?.length) {
                    nextErrors.sendTime = t("validationTime");
                }
                if (error.errors.weeklyDay?.length) {
                    nextErrors.weeklyDay = t("validationDay");
                }
                setErrors(nextErrors);
            }
            // Other errors are surfaced by the mutation hook toast; form state
            // is preserved so the admin can retry.
        }
    };

    return (
        <form
            onSubmit={(event) => void handleSubmit(event)}
            className="flex flex-col gap-4"
            noValidate
        >
            <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                    <label
                        htmlFor="report-send-time"
                        className="font-inter text-13 font-medium leading-5 text-gray-950"
                    >
                        {t("sendTime")}
                    </label>
                    <Input
                        id="report-send-time"
                        type="time"
                        value={sendTime}
                        onChange={(event) => {
                            setSendTime(event.target.value);
                            if (errors.sendTime) {
                                setErrors((prev) => ({
                                    ...prev,
                                    sendTime: "",
                                }));
                            }
                        }}
                        disabled={isPending}
                        aria-invalid={errors.sendTime ? true : undefined}
                        aria-describedby="report-send-time-hint"
                        className="h-10 rounded-lg border-gray-300 bg-card font-inter text-14 text-gray-950"
                    />
                    <p
                        id="report-send-time-hint"
                        className={`font-inter text-12 leading-4 ${errors.sendTime ? "text-destructive" : "text-gray-400"}`}
                    >
                        {errors.sendTime || t("sendTimeHint")}
                    </p>
                </div>

                <div className="flex flex-col gap-1.5">
                    <label
                        htmlFor="report-weekly-day"
                        className="font-inter text-13 font-medium leading-5 text-gray-950"
                    >
                        {t("weeklyDay")}
                    </label>
                    <AppSelect
                        id="report-weekly-day"
                        value={weeklyDay}
                        onValueChange={(value) => {
                            setWeeklyDay(value);
                            if (errors.weeklyDay) {
                                setErrors((prev) => ({
                                    ...prev,
                                    weeklyDay: "",
                                }));
                            }
                        }}
                        options={weekdayOptions}
                        ariaLabel={t("weeklyDay")}
                        ariaDescribedBy="report-weekly-day-hint"
                        invalid={Boolean(errors.weeklyDay)}
                        disabled={isPending}
                        triggerClassName="h-10 w-full justify-between"
                    />
                    <p
                        id="report-weekly-day-hint"
                        className={`font-inter text-12 leading-4 ${errors.weeklyDay ? "text-destructive" : "text-gray-400"}`}
                    >
                        {errors.weeklyDay || t("weeklyDayHint")}
                    </p>
                </div>
            </div>

            <div className="flex justify-end">
                <Button
                    type="submit"
                    isLoading={isPending}
                    loadingText={t("saving")}
                    className="h-10 gap-2"
                >
                    <Save aria-hidden className="size-4" />
                    {t("save")}
                </Button>
            </div>
        </form>
    );
}

interface ReportSettingsSectionProps {
    organizationId: string | null;
}

export function ReportSettingsSection({
    organizationId,
}: ReportSettingsSectionProps) {
    const t = useTranslations("dashboardAdminReports.settings");
    const tFeedback = useTranslations("dashboardAdminReports.feedback");
    const query = useReportSettings(organizationId);

    return (
        <section
            id="report-settings"
            className="flex flex-col gap-4 rounded-[14px] border border-gray-200 bg-card p-5"
        >
            <div className="flex flex-col gap-1">
                <h2 className="font-inter text-16 font-semibold leading-[22px] text-gray-950">
                    {t("title")}
                </h2>
                <p className="font-inter text-14 leading-5 text-gray-400">
                    {t("subtitle")}
                </p>
            </div>

            {query.isPending ? (
                <div className="grid gap-4 sm:grid-cols-2" aria-hidden>
                    <div className="flex flex-col gap-2">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-10 w-full rounded-lg" />
                    </div>
                    <div className="flex flex-col gap-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-10 w-full rounded-lg" />
                    </div>
                </div>
            ) : query.isError ? (
                <DashboardErrorState
                    title={t("loadErrorTitle")}
                    message={getReportsErrorMessage(
                        query.error,
                        tFeedback,
                        "settingsLoadFailed",
                    )}
                    retryLabel={tFeedback("retry")}
                    retryingLabel={tFeedback("retrying")}
                    isRetrying={query.isFetching}
                    onRetry={() => void query.refetch()}
                />
            ) : organizationId ? (
                <ReportSettingsForm
                    key={`${query.data.sendTime}|${query.data.weeklyDay}`}
                    organizationId={organizationId}
                    initialSettings={query.data}
                />
            ) : null}
        </section>
    );
}
