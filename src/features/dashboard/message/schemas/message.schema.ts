import { z } from "zod";

export const MESSAGE_BODY_MAX_LENGTH = 2000;
export const MESSAGE_ID_MAX_LENGTH = 64;

const messageIdSchema = z
    .string()
    .trim()
    .min(1)
    .max(MESSAGE_ID_MAX_LENGTH);

export const conversationIdSchema = messageIdSchema;

export const conversationMessagesQuerySchema = z.object({
    conversationId: conversationIdSchema,
    before: z.number().int().optional(),
    after: z.number().int().optional(),
});

export const createConversationPayloadSchema = z.object({
    membershipId: messageIdSchema,
});

export const sendMessagePayloadSchema = z.object({
    conversationId: conversationIdSchema,
    body: z
        .string()
        .trim()
        .min(1, { message: "Message body is required." })
        .max(MESSAGE_BODY_MAX_LENGTH, {
            message: `Message body must be ${MESSAGE_BODY_MAX_LENGTH} characters or fewer.`,
        }),
});

export const roomConversationQuerySchema = z.object({
    workspaceId: messageIdSchema,
    roomId: messageIdSchema,
});
