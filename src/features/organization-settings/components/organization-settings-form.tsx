"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTheme } from "next-themes";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { DashboardPageHeader } from "@/features/dashboard/shared/components/dashboard-page-header";
import { SectionFadeIn } from "@/features/dashboard/shared/components/section-fade-in";
import { PreferencesView } from "@/features/preferences/components/preferences-view";
import type { PreferencesSection } from "@/features/preferences/types";
import { usePathname, useRouter } from "@/i18n/navigation";

import { useUpdateOrganizationSettings } from "../hooks/use-update-organization-settings";
import { createOrganizationSettingsSchema } from "../schemas/organization-settings.schema";
import type { Organization, OrganizationSettingsFormValues } from "../types";
import {
    getTimeZoneOptions,
    toOrganizationSettingsFormValues,
    toOrganizationUpdateInput,
} from "../utils/organization-settings";

interface OrganizationSettingsFormProps {
    organization: Organization;
}

/**
 * Organization settings form rendered with the existing Preferences design
 * (Figma 360:18723). Real API-backed fields are mapped onto the design's
 * attendance fields, toggles, and two-column card layout.
 */
export function OrganizationSettingsForm({
    organization,
}: OrganizationSettingsFormProps) {
    const t = useTranslations("dashboardPreferences");
    const tValidation = useTranslations("dashboardPreferences.validation");
    const { saveOrganizationSettings, isPending } =
        useUpdateOrganizationSettings();

    const { resolvedTheme, setTheme } = useTheme();
    const locale = useLocale();
    const pathname = usePathname();
    const router = useRouter();
    const [isLocalePending, startLocaleTransition] = useTransition();

    const isDarkMode = resolvedTheme === "dark";
    const isArabicInterface = locale === "ar";

    const handleDarkModeChange = (checked: boolean) => {
        setTheme(checked ? "dark" : "light");
    };

    const handleArabicInterfaceChange = (checked: boolean) => {
        const nextLocale = checked ? "ar" : "en";
        if (nextLocale === locale) {
            return;
        }

        startLocaleTransition(() => {
            router.replace(pathname, { locale: nextLocale });
        });
    };

    const schema = useMemo(
        () =>
            createOrganizationSettingsSchema({
                nameRequired: tValidation("nameRequired"),
                nameMax: tValidation("nameMax"),
                timezoneInvalid: tValidation("timezoneInvalid"),
                minAttendanceRequired: tValidation("minAttendanceRequired"),
                minAttendanceInteger: tValidation("minAttendanceInteger"),
                minAttendanceRange: tValidation("minAttendanceRange"),
                retentionRequired: tValidation("retentionRequired"),
                retentionInteger: tValidation("retentionInteger"),
                recordingRetentionRange: tValidation("recordingRetentionRange"),
                attendanceRetentionRange: tValidation(
                    "attendanceRetentionRange",
                ),
            }),
        [tValidation],
    );

    const {
        control,
        handleSubmit,
        reset,
        setValue,
        formState: { errors, isDirty },
    } = useForm<OrganizationSettingsFormValues>({
        resolver: zodResolver(schema),
        defaultValues: toOrganizationSettingsFormValues(organization),
        mode: "onSubmit",
    });

    const values = useWatch({ control });

    const setField = (
        name:
            | "name"
            | "timezone"
            | "minAttendancePercent"
            | "recordingRetentionDays"
            | "attendanceRetentionDays",
        value: string,
    ) => {
        setValue(name, value, {
            shouldDirty: true,
            shouldValidate: true,
        });
    };

    const setToggle = (
        name:
            | "idleTracking"
            | "breaksAllowed"
            | "mentorLatenessAlerts"
            | "recordingConsentNotice"
            | "twoFactorRequired"
            | "aiTranscripts",
        value: boolean,
    ) => {
        setValue(name, value, {
            shouldDirty: true,
            shouldValidate: true,
        });
    };

    const timeZoneOptions = useMemo(
        () =>
            getTimeZoneOptions(organization.timezone).map((zone) => ({
                value: zone,
                label: zone,
            })),
        [organization.timezone],
    );

    const onSubmit = handleSubmit(async (formValues) => {
        try {
            const updated = await saveOrganizationSettings(
                toOrganizationUpdateInput(formValues),
            );
            reset(toOrganizationSettingsFormValues(updated));
        } catch {
            // Error feedback is handled by the mutation hook via Sonner.
        }
    });

    const sections: PreferencesSection[] = [
        {
            id: "attendance",
            title: t("sections.attendance.title"),
            fields: [
                {
                    id: "organization-name",
                    label: t("sections.attendance.fields.name"),
                    value: values.name ?? "",
                    dir: "auto",
                    error: errors.name?.message,
                    disabled: isPending,
                    onChange: (value) => setField("name", value),
                },
                {
                    id: "time-zone",
                    label: t("sections.attendance.fields.timeZone"),
                    value: values.timezone ?? "",
                    kind: "select",
                    options: timeZoneOptions,
                    placeholder: t(
                        "sections.attendance.fields.timeZonePlaceholder",
                    ),
                    error: errors.timezone?.message,
                    disabled: isPending,
                    onChange: (value) => setField("timezone", value),
                },
                {
                    id: "minimum-attendance",
                    label: t("sections.attendance.fields.minimumAttendance"),
                    value: values.minAttendancePercent ?? "",
                    inputMode: "numeric",
                    suffix: "%",
                    error: errors.minAttendancePercent?.message,
                    disabled: isPending,
                    onChange: (value) => setField("minAttendancePercent", value),
                },
                {
                    id: "recording-retention",
                    label: t("sections.attendance.fields.recordingRetention"),
                    value: values.recordingRetentionDays ?? "",
                    inputMode: "numeric",
                    error: errors.recordingRetentionDays?.message,
                    disabled: isPending,
                    onChange: (value) =>
                        setField("recordingRetentionDays", value),
                },
                {
                    id: "attendance-retention",
                    label: t("sections.attendance.fields.attendanceRetention"),
                    value: values.attendanceRetentionDays ?? "",
                    inputMode: "numeric",
                    error: errors.attendanceRetentionDays?.message,
                    disabled: isPending,
                    onChange: (value) =>
                        setField("attendanceRetentionDays", value),
                },
            ],
            toggles: [
                {
                    id: "track-idle",
                    label: t("sections.attendance.toggles.trackIdle.label"),
                    description: t(
                        "sections.attendance.toggles.trackIdle.description",
                    ),
                    checked: values.idleTracking ?? false,
                    onCheckedChange: (checked) =>
                        setToggle("idleTracking", checked),
                    disabled: isPending,
                },
                {
                    id: "allow-breaks",
                    label: t("sections.attendance.toggles.allowBreaks.label"),
                    description: t(
                        "sections.attendance.toggles.allowBreaks.description",
                    ),
                    checked: values.breaksAllowed ?? false,
                    onCheckedChange: (checked) =>
                        setToggle("breaksAllowed", checked),
                    disabled: isPending,
                },
                {
                    id: "lateness-alerts",
                    label: t(
                        "sections.attendance.toggles.latenessAlerts.label",
                    ),
                    checked: values.mentorLatenessAlerts ?? false,
                    onCheckedChange: (checked) =>
                        setToggle("mentorLatenessAlerts", checked),
                    disabled: isPending,
                },
            ],
        },
        {
            id: "appearance",
            title: t("sections.appearance.title"),
            toggles: [
                {
                    id: "dark-mode",
                    label: t("sections.appearance.toggles.darkMode.label"),
                    checked: isDarkMode,
                    onCheckedChange: handleDarkModeChange,
                },
                {
                    id: "arabic-interface",
                    label: t(
                        "sections.appearance.toggles.arabicInterface.label",
                    ),
                    checked: isArabicInterface,
                    onCheckedChange: handleArabicInterfaceChange,
                    disabled: isLocalePending,
                },
                {
                    id: "recording-consent",
                    label: t(
                        "sections.appearance.toggles.recordingConsent.label",
                    ),
                    description: t(
                        "sections.appearance.toggles.recordingConsent.description",
                    ),
                    checked: values.recordingConsentNotice ?? false,
                    onCheckedChange: (checked) =>
                        setToggle("recordingConsentNotice", checked),
                    disabled: isPending,
                },
                {
                    id: "two-step",
                    label: t("sections.appearance.toggles.twoStep.label"),
                    description: t(
                        "sections.appearance.toggles.twoStep.activeDescription",
                    ),
                    checked: values.twoFactorRequired ?? false,
                    onCheckedChange: (checked) =>
                        setToggle("twoFactorRequired", checked),
                    disabled: isPending,
                },
                {
                    id: "ai-transcripts",
                    label: t(
                        "sections.appearance.toggles.aiTranscripts.label",
                    ),
                    description: organization.ai_transcripts_available
                        ? t(
                              "sections.appearance.toggles.aiTranscripts.description",
                          )
                        : t(
                              "sections.appearance.toggles.aiTranscripts.unavailable",
                          ),
                    checked: values.aiTranscripts ?? false,
                    onCheckedChange: (checked) =>
                        setToggle("aiTranscripts", checked),
                    disabled:
                        isPending || !organization.ai_transcripts_available,
                },
            ],
        },
    ];

    return (
        <form
            onSubmit={onSubmit}
            noValidate
            aria-busy={isPending || undefined}
            className="flex flex-col gap-6"
        >
            <DashboardPageHeader
                title={t("page.title")}
                description={t("page.subtitle")}
                actions={
                    <Button
                        type="submit"
                        variant="gradient"
                        isLoading={isPending}
                        loadingText={t("page.saving")}
                        disabled={!isDirty || isPending}
                        className="h-10 min-w-35 rounded-lg px-4 font-manrope! text-white! text-14 font-medium cursor-pointer disabled:cursor-not-allowed"
                    >
                        {t("page.save")}
                    </Button>
                }
            />

            <SectionFadeIn delay={0.05}>
                <PreferencesView sections={sections} />
            </SectionFadeIn>
        </form>
    );
}
