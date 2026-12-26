"use server";

import {
    createOrganizationConversation,
    getOrganizationConversationMessages,
    getOrganizationConversations,
    getOrganizationRoomConversation,
    sendOrganizationConversationMessage,
} from "./api";

import {
    collectValidationErrors,
    getDashboardOrganizationContext,
    mapDashboardError,
    noOrganizationResult,
    validationResult,
} from "@/features/dashboard/shared/utils/action-result";
import type { DashboardActionResult } from "@/features/dashboard/shared/types/action-result";

import {
    conversationMessagesQuerySchema,
    createConversationPayloadSchema,
    roomConversationQuerySchema,
    sendMessagePayloadSchema,
} from "../schemas/message.schema";
import type {
    ConversationListResult,
    ConversationMessage,
    ConversationMessagesQuery,
    ConversationMessagesResult,
    CreateConversationPayload,
    CreateConversationResult,
    RoomConversationQuery,
    RoomConversationResult,
    SendMessagePayload,
} from "../types";

export async function getConversations(): Promise<
    DashboardActionResult<ConversationListResult>
> {
    try {
        const context = await getDashboardOrganizationContext();
        if (!context) return noOrganizationResult();
        const data = await getOrganizationConversations(context.organizationId);
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapDashboardError(
                error,
                "Unable to load conversations.",
                "messages",
            ),
        };
    }
}

export async function createConversation(
    input: CreateConversationPayload,
): Promise<DashboardActionResult<CreateConversationResult>> {
    const parsed = createConversationPayloadSchema.safeParse(input);
    if (!parsed.success) {
        return validationResult(
            collectValidationErrors(parsed.error.issues),
            "Please check the conversation details.",
        );
    }

    try {
        const context = await getDashboardOrganizationContext();
        if (!context) return noOrganizationResult();
        const data = await createOrganizationConversation(
            context.organizationId,
            parsed.data,
        );
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapDashboardError(
                error,
                "Unable to start the conversation.",
                "messages",
            ),
        };
    }
}

export async function getConversationMessages(
    input: ConversationMessagesQuery & { conversationId: string },
): Promise<DashboardActionResult<ConversationMessagesResult>> {
    const parsed = conversationMessagesQuerySchema.safeParse(input);
    if (!parsed.success) {
        return validationResult(
            collectValidationErrors(parsed.error.issues),
            "Please check the conversation.",
        );
    }

    try {
        const context = await getDashboardOrganizationContext();
        if (!context) return noOrganizationResult();
        const data = await getOrganizationConversationMessages(
            context.organizationId,
            parsed.data.conversationId,
            {
                before: parsed.data.before,
                after: parsed.data.after,
            },
        );
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapDashboardError(
                error,
                "Unable to load messages.",
                "messages",
            ),
        };
    }
}

export async function sendMessage(
    input: SendMessagePayload,
): Promise<DashboardActionResult<ConversationMessage>> {
    const parsed = sendMessagePayloadSchema.safeParse(input);
    if (!parsed.success) {
        return validationResult(
            collectValidationErrors(parsed.error.issues),
            "Please check the message details.",
        );
    }

    try {
        const context = await getDashboardOrganizationContext();
        if (!context) return noOrganizationResult();
        const data = await sendOrganizationConversationMessage(
            context.organizationId,
            parsed.data,
        );
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapDashboardError(
                error,
                "Unable to send the message.",
                "messages",
            ),
        };
    }
}

export async function getRoomConversation(
    input: RoomConversationQuery,
): Promise<DashboardActionResult<RoomConversationResult>> {
    const parsed = roomConversationQuerySchema.safeParse(input);
    if (!parsed.success) {
        return validationResult(
            collectValidationErrors(parsed.error.issues),
            "Please check the room details.",
        );
    }

    try {
        const context = await getDashboardOrganizationContext();
        if (!context) return noOrganizationResult();
        const data = await getOrganizationRoomConversation(
            context.organizationId,
            parsed.data.workspaceId,
            parsed.data.roomId,
        );
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapDashboardError(
                error,
                "Unable to load the room conversation.",
                "messages",
            ),
        };
    }
}
