import { z } from "zod";

import {
    RECORDING_STATUSES,
    UPLOAD_STATUSES,
} from "../types";

const idSchema = z.string().trim().min(1).max(128);
const recordingIdSchema = idSchema;
const workspaceIdSchema = idSchema;
const roomIdSchema = idSchema;

/** Optional query value that treats an empty/whitespace string as omitted. */
function optionalTrimmedString(maxLength: number) {
    return z.preprocess(
        (value) =>
            typeof value === "string" && value.trim() === ""
                ? undefined
                : value,
        z.string().trim().max(maxLength).optional(),
    );
}

const dateOnlySchema = z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must use the YYYY-MM-DD format.")
    .refine((value) => {
        const date = new Date(`${value}T00:00:00Z`);
        return (
            !Number.isNaN(date.valueOf()) &&
            date.toISOString().slice(0, 10) === value
        );
    }, "Date must be a valid calendar date.");

/** Internal frontend path (never an external URL). */
export const internalReturnPathSchema = z
    .string()
    .trim()
    .max(200, "Return path must be 200 characters or fewer.")
    .refine(
        (value) =>
            value.startsWith("/") &&
            !value.startsWith("//") &&
            !value.includes("\\") &&
            !value.includes("://") &&
            !/[\u0000-\u001f\u007f]/.test(value),
        "Return path must be an internal path.",
    );

export const recordingsQuerySchema = z
    .object({
        page: z.number().int().min(1).max(100_000).optional(),
        workspaceId: optionalTrimmedString(128),
        roomId: optionalTrimmedString(128),
        status: z.preprocess(
            (value) =>
                typeof value === "string" && value.trim() === ""
                    ? undefined
                    : value,
            z.enum(RECORDING_STATUSES).optional(),
        ),
        uploadStatus: z.preprocess(
            (value) =>
                typeof value === "string" && value.trim() === ""
                    ? undefined
                    : value,
            z.enum(UPLOAD_STATUSES).optional(),
        ),
        from: z.preprocess(
            (value) =>
                typeof value === "string" && value.trim() === ""
                    ? undefined
                    : value,
            dateOnlySchema.optional(),
        ),
        to: z.preprocess(
            (value) =>
                typeof value === "string" && value.trim() === ""
                    ? undefined
                    : value,
            dateOnlySchema.optional(),
        ),
        search: optionalTrimmedString(200),
    })
    .refine(
        (value) =>
            !value.from || !value.to || value.from <= value.to,
        {
            path: ["to"],
            message: "The end date must be on or after the start date.",
        },
    );

export const recordingIdSchemaValidation = recordingIdSchema;

export const startRecordingPayloadSchema = z.object({
    workspaceId: workspaceIdSchema,
    roomId: roomIdSchema,
    // Explicit consent is mandatory; the backend accepts yes|on|1|true and
    // this client always sends the canonical "yes" value.
    consent: z.literal("yes"),
});

export const startRecordingInputSchema = startRecordingPayloadSchema.omit({
    consent: true,
});

export const driveConnectPayloadSchema = z.object({
    folderName: z.preprocess(
        (value) =>
            typeof value === "string" && value.trim() === ""
                ? undefined
                : value,
        z
            .string()
            .trim()
            .min(1, "Folder name cannot be empty.")
            .max(120, "Folder name must be 120 characters or fewer.")
            .optional(),
    ),
    returnPath: internalReturnPathSchema.optional(),
});

export const calendarConnectPayloadSchema = z.object({
    returnPath: internalReturnPathSchema.optional(),
});
