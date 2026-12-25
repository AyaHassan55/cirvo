import { z } from "zod";

export const WORKSPACE_NAME_MAX_LENGTH = 120;
export const ROOM_NAME_MAX_LENGTH = 120;
export const WORKSPACE_MAP_MAX_SIZE = 10000;
export const WORKSPACE_MAP_MAX_ITEMS = 500;
export const WORKSPACE_THEME_MAX_LENGTH = 60;
export const FURNITURE_KIND_MAX_LENGTH = 60;
export const ROOM_MEMBER_LIMIT = 500;

const finiteNumber = z
    .number()
    .refine((value) => Number.isFinite(value), {
        message: "Enter a valid number.",
    });

const positiveNumber = finiteNumber.refine((value) => value > 0, {
    message: "Enter a number greater than zero.",
});

const nonNegativeNumber = finiteNumber.refine((value) => value >= 0, {
    message: "Enter a number greater than or equal to zero.",
});

export const workspaceRectSchema = z.object({
    x: finiteNumber,
    y: finiteNumber,
    w: nonNegativeNumber,
    h: nonNegativeNumber,
});

export const workspaceMapSchema = z.object({
    width: positiveNumber.max(WORKSPACE_MAP_MAX_SIZE),
    height: positiveNumber.max(WORKSPACE_MAP_MAX_SIZE),
    spawn: z.object({
        x: finiteNumber,
        y: finiteNumber,
    }),
    obstacles: z.array(workspaceRectSchema).max(WORKSPACE_MAP_MAX_ITEMS),
    theme: z.string().trim().min(1).max(WORKSPACE_THEME_MAX_LENGTH),
    furniture: z
        .array(
            z.object({
                kind: z.string().trim().min(1).max(FURNITURE_KIND_MAX_LENGTH),
                x: finiteNumber,
                y: finiteNumber,
                w: nonNegativeNumber,
                h: nonNegativeNumber,
                rotated: z.boolean(),
                solid: z.boolean(),
            }),
        )
        .max(WORKSPACE_MAP_MAX_ITEMS),
});

export const createWorkspacePayloadSchema = z.object({
    name: z.string().trim().min(1).max(WORKSPACE_NAME_MAX_LENGTH),
    map: workspaceMapSchema,
});

export const updateWorkspacePayloadSchema = z.object({
    name: z.string().trim().min(1).max(WORKSPACE_NAME_MAX_LENGTH).optional(),
    map: workspaceMapSchema,
});

export const workspaceQuerySchema = z.object({
    page: z.number().int().min(1),
});

export const roomPrivacySchema = z.enum([
    "public",
    "private",
    "members_only",
]);

export const roomBoundsSchema = z.object({
    x: finiteNumber,
    y: finiteNumber,
    w: positiveNumber,
    h: positiveNumber,
});

const memberIdsSchema = z
    .array(z.string().trim().min(1))
    .max(ROOM_MEMBER_LIMIT);

export const createRoomPayloadSchema = z.object({
    name: z.string().trim().min(1).max(ROOM_NAME_MAX_LENGTH),
    privacy: roomPrivacySchema,
    bounds: roomBoundsSchema,
    guestsAllowed: z.boolean(),
    microphoneAllowed: z.boolean(),
    cameraAllowed: z.boolean(),
    screenShareAllowed: z.boolean(),
    recordingAllowed: z.boolean(),
    memberIds: memberIdsSchema.optional(),
});

export const updateRoomPayloadSchema = z
    .object({
        name: z.string().trim().min(1).max(ROOM_NAME_MAX_LENGTH).optional(),
        privacy: roomPrivacySchema.optional(),
        bounds: roomBoundsSchema.optional(),
        guestsAllowed: z.boolean().optional(),
        microphoneAllowed: z.boolean().optional(),
        cameraAllowed: z.boolean().optional(),
        screenShareAllowed: z.boolean().optional(),
        recordingAllowed: z.boolean().optional(),
        memberIds: memberIdsSchema.optional(),
    })
    .refine(
        (value) =>
            Object.values(value).some((field) => field !== undefined),
        { message: "Provide at least one room field to update." },
    );
