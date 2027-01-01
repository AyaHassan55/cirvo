import type { ConversationMessagesQuery } from "../types";

function normalizeCursor(value: number | undefined): number | null {
    if (typeof value !== "number" || !Number.isInteger(value)) {
        return null;
    }
    return value;
}

/**
 * Centralized TanStack Query keys for the messages feature.
 * Message queries include the selected conversation and cursor params so
 * switching conversations never reuses stale messages from another thread.
 */
export const messagesKeys = {
    all: ["messages"] as const,
    conversations: () => [...messagesKeys.all, "conversations"] as const,
    conversationMessages: () =>
        [...messagesKeys.all, "conversation-messages"] as const,
    messages: (
        conversationId: string,
        query: ConversationMessagesQuery = {},
    ) =>
        [
            ...messagesKeys.conversationMessages(),
            conversationId,
            {
                before: normalizeCursor(query.before),
                after: normalizeCursor(query.after),
            },
        ] as const,
    createConversation: () =>
        [...messagesKeys.all, "create-conversation"] as const,
    sendMessage: () => [...messagesKeys.all, "send-message"] as const,
    sendMessageConversation: (conversationId: string) =>
        [...messagesKeys.sendMessage(), conversationId] as const,
    eligibleMembers: () =>
        [...messagesKeys.all, "eligible-members"] as const,
    roomConversation: (workspaceId: string, roomId: string) =>
        [
            ...messagesKeys.all,
            "room-conversation",
            workspaceId,
            roomId,
        ] as const,
} as const;
