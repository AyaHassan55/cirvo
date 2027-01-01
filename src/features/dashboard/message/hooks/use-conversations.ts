"use client";

import { useQuery } from "@tanstack/react-query";

import { getConversations } from "../api/actions";
import type { ConversationListResult } from "../types";
import { MessagesRequestError } from "../utils/messages";
import { messagesKeys } from "./queryKeys";

/**
 * Loads the current user's conversations through the server action.
 * Backend session cookies stay on the server; only parsed conversations reach
 * the browser.
 */
export function useConversations() {
    return useQuery({
        queryKey: messagesKeys.conversations(),
        queryFn: async (): Promise<ConversationListResult> => {
            const result = await getConversations();

            if (!result.success) {
                throw new MessagesRequestError(result.error);
            }

            return result.data;
        },
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        retry: false,
    });
}
