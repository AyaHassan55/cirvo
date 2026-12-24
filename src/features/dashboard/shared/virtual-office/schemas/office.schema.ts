import { z } from "zod";

const idSchema = z.string().trim().min(1).max(120);

export const requestWorldTokenSchema = z.object({
    workspaceId: idSchema,
});

export const requestMediaTokenSchema = z.object({
    workspaceId: idSchema,
    roomId: idSchema.nullable(),
});

export const requestGuestWorldTokenSchema = z.object({
    workspaceId: idSchema.optional(),
});

export const requestGuestMediaTokenSchema = z.object({
    workspaceId: idSchema,
    roomId: idSchema.nullable(),
});

export const guestMeetingHandSchema = z.object({
    workspaceId: idSchema,
    roomId: idSchema,
    raised: z.boolean(),
});

export const muteMeetingParticipantSchema = z.object({
    workspaceId: idSchema,
    roomId: idSchema,
    identity: z.string().trim().min(1).max(160).nullable().optional(),
    muted: z.boolean(),
});

export const setMeetingScreenShareSchema = z.object({
    workspaceId: idSchema,
    roomId: idSchema,
    identity: z.string().trim().min(1).max(160).nullable().optional(),
    allowed: z.boolean(),
});

export const lowerMeetingHandsSchema = z.object({
    workspaceId: idSchema,
    roomId: idSchema,
    identity: z.string().trim().min(1).max(160).nullable().optional(),
});

export const reportOrganizationPresenceSchema = z.object({
    connectionId: idSchema,
    action: z.enum(["join", "heartbeat", "leave", "break_start", "break_end"]),
});
