import { z } from "zod";

export const ATTENDANCE_REASON_MAX_LENGTH = 500;

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function isCalendarDate(value: string): boolean {
    if (!DATE_PATTERN.test(value)) return false;
    const date = new Date(`${value}T00:00:00.000Z`);
    return (
        !Number.isNaN(date.valueOf()) &&
        date.toISOString().slice(0, 10) === value
    );
}

export const attendanceDateSchema = z
    .string()
    .refine(isCalendarDate, { message: "Enter a valid date (YYYY-MM-DD)." });

export const attendanceRecordFiltersSchema = z
    .object({
        from: attendanceDateSchema.optional(),
        to: attendanceDateSchema.optional(),
        status: z
            .enum(["all", "ontime", "late", "pending", "excused", "absent", "partial"])
            .optional(),
        role: z.enum(["all", "mentor", "student"]).optional(),
    })
    .superRefine((filters, context) => {
        if (filters.from && filters.to && filters.from > filters.to) {
            context.addIssue({
                code: "custom",
                path: ["to"],
                message: "End date must be on or after the start date.",
            });
        }
    });

export const attendanceRangeSchema = z
    .object({
        from: attendanceDateSchema.optional(),
        to: attendanceDateSchema.optional(),
    })
    .superRefine((filters, context) => {
        if (filters.from && filters.to && filters.from > filters.to) {
            context.addIssue({
                code: "custom",
                path: ["to"],
                message: "End date must be on or after the start date.",
            });
        }
    });

export const correctionRequestFiltersSchema = z.object({
    status: z.enum(["pending", "applied", "dismissed"]).optional(),
    attendanceSessionId: z.string().trim().min(1).max(36).optional(),
});

export const dismissCorrectionRequestPayloadSchema = z.object({
    correctionRequestId: z.string().trim().min(1).max(36),
    reason: z
        .string()
        .trim()
        .max(ATTENDANCE_REASON_MAX_LENGTH)
        .nullable()
        .optional()
        .transform((value) => (value ? value : null)),
});
