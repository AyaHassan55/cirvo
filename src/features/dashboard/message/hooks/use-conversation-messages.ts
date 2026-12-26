"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";

import { getConversationMessages } from "../api/actions";
import type {
    ConversationListResult,
    ConversationMessagesQuery,
    ConversationMessagesResult,
} from "../types";
import { MessagesRequestError } from "../utils/messages";
import { messagesKeys } from "./queryKeys";

export interface UseConversationMessagesOptions
    extends ConversationMessagesQuery {
    conversationId: string | null;
}

/**
 * Loads messages for the selected conversation. The query is disabled when no
 * conversation is selected, and the key includes the conversation id plus the
 * documented `before`/`after` parameters so older/newer pages can be fetched
 * independently without mixing threads.
 *
 * Per the backend contract, fetching messages marks the conversation as read,
 * so the cached conversation list is updated to clear its unread count.
 */
export function useConversationMessages({
    conversationId,
    before,
    after,
}: UseConversationMessagesOptions) {
    const queryClient = useQueryClient();
    const normalizedQuery: ConversationMessagesQuery = {
        before: typeof before === "number" ? before : undefined,
        after: typeof after === "number" ? after : undefined,
    };

    return useQuery({
        queryKey: messagesKeys.messages(
            conversationId ?? "",
            normalizedQuery,
        ),
        enabled: Boolean(conversationId),
        queryFn: async (): Promise<ConversationMessagesResult> => {
            if (!conversationId) {
                return { items: [] };
            }

            const result = await getConversationMessages({
                conversationId,
                before: normalizedQuery.before,
                after: normalizedQuery.after,
            });

            if (!result.success) {
                throw new MessagesRequestError(result.error);
            }

            queryClient.setQueryData<ConversationListResult>(
                messagesKeys.conversations(),
                (current) => {
                    if (!current) return current;

                    let changed = false;
                    const items = current.items.map((conversation) => {
                        if (
                            conversation.id !== conversationId ||
                            conversation.unreadCount === 0
                        ) {
                            return conversation;
                        }

                        changed = true;
                        return { ...conversation, unreadCount: 0 };
                    });

                    return changed ? { ...current, items } : current;
                },
            );

            return result.data;
        },
        staleTime: 15_000,
        refetchOnWindowFocus: false,
        retry: false,
    });
}
