"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { createConversation } from "../api/actions";
import type {
    ConversationListResult,
    CreateConversationOutcome,
    CreateConversationVariables,
} from "../types";
import {
    getMessagesErrorMessage,
    MessagesRequestError,
} from "../utils/messages";
import { messagesKeys } from "./queryKeys";

/**
 * Creates (or retrieves) a direct conversation for a member's membership id.
 *
 * The documented success response is only `{ data: {} }`, so the created
 * conversation id is taken from the response when present. Otherwise the
 * conversations query is refreshed and the matching direct conversation is
 * resolved from that verified follow-up response. If it still cannot be
 * identified, the mutation succeeds and reports that the user should select
 * it from the refreshed list instead of guessing an id.
 */
export function useCreateConversation() {
    const t = useTranslations("dashboard.messages.feedback");
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationKey: messagesKeys.createConversation(),
        mutationFn: async (
            variables: CreateConversationVariables,
        ): Promise<CreateConversationOutcome> => {
            const result = await createConversation({
                membershipId: variables.membershipId,
            });

            if (!result.success) {
                throw new MessagesRequestError(result.error);
            }

            let conversationId = result.data.id;

            // Invalidates (and awaits active refetch of) the conversations
            // query so the list reflects the created conversation.
            await queryClient.invalidateQueries({
                queryKey: messagesKeys.conversations(),
            });

            if (!conversationId) {
                const list = queryClient.getQueryData<ConversationListResult>(
                    messagesKeys.conversations(),
                );
                const match = list?.items.find(
                    (conversation) =>
                        conversation.kind === "direct" &&
                        (conversation.other?.id === variables.memberUserId ||
                            conversation.other?.id ===
                                variables.membershipId),
                );
                conversationId = match?.id ?? null;
            }

            return { conversationId };
        },
        onSuccess: (outcome) => {
            if (outcome.conversationId) {
                toast.success(t("conversationReady"));
            } else {
                toast.info(t("createdSelectFromList"));
            }
        },
        onError: (error) => {
            toast.error(
                getMessagesErrorMessage(error, t, "createFailed"),
            );
        },
    });

    return {
        createConversation: mutation.mutateAsync,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
        reset: mutation.reset,
    };
}
