import { z } from "zod";

export const REPORT_SEND_TIME_PATTERN = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
export const REPORT_EMAIL_MAX_LENGTH = 255;

export const reportSettingsPayloadSchema = z.object({
    sendTime: z.string().trim().regex(REPORT_SEND_TIME_PATTERN, {
        message: "Enter a valid send time (HH:MM).",
    }),
    weeklyDay: z.union([
        z.literal(1),
        z.literal(2),
        z.literal(3),
        z.literal(4),
        z.literal(5),
        z.literal(6),
        z.literal(7),
    ]),
});

export const reportRecipientPayloadSchema = z.object({
    email: z
        .string()
        .trim()
        .min(1, { message: "Email is required." })
        .max(REPORT_EMAIL_MAX_LENGTH, { message: "Email is too long." })
        .email({ message: "Enter a valid email address." }),
    dailySummary: z.boolean(),
    weeklySummary: z.boolean(),
    alerts: z.boolean(),
});

export const reportRecipientIdSchema = z.string().trim().min(1).max(36);

export const reportDeliveryFiltersSchema = z.object({
    kind: z.enum(["daily_summary", "weekly_summary", "alert"]).optional(),
    status: z.enum(["queued", "sent", "failed"]).optional(),
});
