import { z } from "zod";

export const AUDIT_ACTION_MAX_LENGTH = 100;
export const AUDIT_TARGET_TYPE_MAX_LENGTH = 100;
export const AUDIT_ID_MAX_LENGTH = 36;

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isCalendarDate(value: string): boolean {
    if (!DATE_PATTERN.test(value)) return false;
    const date = new Date(`${value}T00:00:00.000Z`);
    return (
        !Number.isNaN(date.valueOf()) &&
        date.toISOString().slice(0, 10) === value
    );
}

const requiredDateSchema = z
    .string()
    .trim()
    .refine(isCalendarDate, { message: "Enter a valid date (YYYY-MM-DD)." });

const optionalDateSchema = z
    .string()
    .trim()
    .transform((value) => (value === "" ? undefined : value))
    .pipe(requiredDateSchema.optional());

export const auditLogFiltersSchema = z
    .object({
        action: z
            .string()
            .trim()
            .max(AUDIT_ACTION_MAX_LENGTH, {
                message: "Action must be 100 characters or fewer.",
            })
            .transform((value) => (value === "" ? undefined : value))
            .optional(),
        targetType: z
            .string()
            .trim()
            .max(AUDIT_TARGET_TYPE_MAX_LENGTH, {
                message: "Target type must be 100 characters or fewer.",
            })
            .transform((value) => (value === "" ? undefined : value))
            .optional(),
        targetId: z
            .string()
            .trim()
            .max(AUDIT_ID_MAX_LENGTH, {
                message: "Target ID must be 36 characters or fewer.",
            })
            .transform((value) => (value === "" ? undefined : value))
            .optional(),
        actorUserId: z
            .string()
            .trim()
            .max(AUDIT_ID_MAX_LENGTH, {
                message: "Actor user ID must be 36 characters or fewer.",
            })
            .transform((value) => (value === "" ? undefined : value))
            .optional(),
        from: optionalDateSchema,
        to: optionalDateSchema,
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
