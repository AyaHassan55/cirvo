import { z } from "zod";

import {
    ATTENDANCE_RETENTION_DAYS_MAX,
    ATTENDANCE_RETENTION_DAYS_MIN,
    isValidTimeZone,
    MIN_ATTENDANCE_PERCENT_MAX,
    MIN_ATTENDANCE_PERCENT_MIN,
    ORGANIZATION_NAME_MAX_LENGTH,
    RECORDING_RETENTION_DAYS_MAX,
    RECORDING_RETENTION_DAYS_MIN,
} from "../utils/organization-settings";

export interface OrganizationSettingsValidationMessages {
    nameRequired: string;
    nameMax: string;
    timezoneInvalid: string;
    minAttendanceRequired: string;
    minAttendanceInteger: string;
    minAttendanceRange: string;
    retentionRequired: string;
    retentionInteger: string;
    recordingRetentionRange: string;
    attendanceRetentionRange: string;
}

function createIntegerStringSchema(options: {
    requiredMessage: string;
    integerMessage: string;
    rangeMessage: string;
    min: number;
    max: number;
}) {
    return z.string().superRefine((value, ctx) => {
        const trimmed = value.trim();

        if (!trimmed) {
            ctx.addIssue({
                code: "custom",
                message: options.requiredMessage,
            });
            return;
        }

        if (!/^\d+$/.test(trimmed)) {
            ctx.addIssue({
                code: "custom",
                message: options.integerMessage,
            });
            return;
        }

        const parsed = Number(trimmed);
        if (
            !Number.isInteger(parsed) ||
            parsed < options.min ||
            parsed > options.max
        ) {
            ctx.addIssue({
                code: "custom",
                message: options.rangeMessage,
            });
        }
    });
}

export function createOrganizationSettingsSchema(
    messages: OrganizationSettingsValidationMessages,
) {
    return z.object({
        name: z.string().superRefine((value, ctx) => {
            const trimmed = value.trim();
            if (!trimmed) {
                ctx.addIssue({
                    code: "custom",
                    message: messages.nameRequired,
                });
                return;
            }
            if (trimmed.length > ORGANIZATION_NAME_MAX_LENGTH) {
                ctx.addIssue({
                    code: "custom",
                    message: messages.nameMax,
                });
            }
        }),
        timezone: z.string().superRefine((value, ctx) => {
            if (!isValidTimeZone(value)) {
                ctx.addIssue({
                    code: "custom",
                    message: messages.timezoneInvalid,
                });
            }
        }),
        minAttendancePercent: createIntegerStringSchema({
            requiredMessage: messages.minAttendanceRequired,
            integerMessage: messages.minAttendanceInteger,
            rangeMessage: messages.minAttendanceRange,
            min: MIN_ATTENDANCE_PERCENT_MIN,
            max: MIN_ATTENDANCE_PERCENT_MAX,
        }),
        recordingRetentionDays: createIntegerStringSchema({
            requiredMessage: messages.retentionRequired,
            integerMessage: messages.retentionInteger,
            rangeMessage: messages.recordingRetentionRange,
            min: RECORDING_RETENTION_DAYS_MIN,
            max: RECORDING_RETENTION_DAYS_MAX,
        }),
        attendanceRetentionDays: createIntegerStringSchema({
            requiredMessage: messages.retentionRequired,
            integerMessage: messages.retentionInteger,
            rangeMessage: messages.attendanceRetentionRange,
            min: ATTENDANCE_RETENTION_DAYS_MIN,
            max: ATTENDANCE_RETENTION_DAYS_MAX,
        }),
        idleTracking: z.boolean(),
        breaksAllowed: z.boolean(),
        mentorLatenessAlerts: z.boolean(),
        recordingConsentNotice: z.boolean(),
        twoFactorRequired: z.boolean(),
        aiTranscripts: z.boolean(),
    });
}

/** Server-side validation of the exact PATCH /orgs/{organization} body. */
export const organizationSettingsUpdateSchema = z.object({
    name: z.string().trim().min(1).max(ORGANIZATION_NAME_MAX_LENGTH),
    timezone: z.string().trim().refine(isValidTimeZone),
    settings: z.object({
        recording_retention_days: z
            .number()
            .int()
            .min(RECORDING_RETENTION_DAYS_MIN)
            .max(RECORDING_RETENTION_DAYS_MAX),
        attendance_retention_days: z
            .number()
            .int()
            .min(ATTENDANCE_RETENTION_DAYS_MIN)
            .max(ATTENDANCE_RETENTION_DAYS_MAX),
        min_attendance_percent: z
            .number()
            .int()
            .min(MIN_ATTENDANCE_PERCENT_MIN)
            .max(MIN_ATTENDANCE_PERCENT_MAX),
        idle_tracking: z.boolean(),
        breaks_allowed: z.boolean(),
        mentor_lateness_alerts: z.boolean(),
        recording_consent_notice: z.boolean(),
        two_factor_required: z.boolean(),
        ai_transcripts: z.boolean(),
    }),
});
