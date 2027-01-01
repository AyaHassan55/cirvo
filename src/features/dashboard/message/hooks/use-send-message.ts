"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { sendMessage } from "../api/actions";
import { MESSAGE_BODY_MAX_LENGTH } from "../schemas/message.schema";
import type {
    ConversationListResult,
    ConversationMessage,
    ConversationMessagesResult,
    SendMessagePayload,
} from "../types";
import {
    getMessagesErrorMessage,
    MessagesRequestError,
} from "../utils/messages";
import { messagesKeys } from "./queryKeys";

function validateMessageBody(body: string): string {
    const trimmed = body.trim();

    if (!trimmed) {
        throw new MessagesRequestError({
            code: "VALIDATION",
            message: "Message body is required.",
            errors: { body: ["Message body is required."] },
        });
    }

    if (trimmed.length > MESSAGE_BODY_MAX_LENGTH) {
        throw new MessagesRequestError({
            code: "VALIDATION",
            message: `Message body must be ${MESSAGE_BODY_MAX_LENGTH} characters or fewer.`,
            errors: {
                body: [
                    `Message body must be ${MESSAGE_BODY_MAX_LENGTH} characters or fewer.`,
                ],
            },
        });
    }

    return trimmed;
}

/**
 * Sends a message in the selected conversation. The returned message is
 * appended to the active conversation cache (deduplicated by id) and the
 * conversation list is updated/refreshed so its last message stays current.
 */
export function useSendMessage() {
    const t = useTranslations("dashboard.messages.feedback");
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationKey: messagesKeys.sendMessage(),
        mutationFn: async (
            payload: SendMessagePayload,
        ): Promise<ConversationMessage> => {
            const body = validateMessageBody(payload.body);
            const result = await sendMessage({
                conversationId: payload.conversationId,
                body,
            });

            if (!result.success) {
                throw new MessagesRequestError(result.error);
            }

            return result.data;
        },
        onSuccess: (message, payload) => {
            const messagesKey = messagesKeys.messages(
                payload.conversationId,
            );
            const currentMessages =
                queryClient.getQueryData<ConversationMessagesResult>(
                    messagesKey,
                );

            if (currentMessages) {
                const alreadyExists = currentMessages.items.some(
                    (item) => item.id === message.id,
                );

                queryClient.setQueryData<ConversationMessagesResult>(
                    messagesKey,
                    {
                        items: alreadyExists
                            ? currentMessages.items
                            : [...currentMessages.items, message],
                    },
                );
            } else {
                void queryClient.invalidateQueries({ queryKey: messagesKey });
            }

            queryClient.setQueryData<ConversationListResult>(
                messagesKeys.conversations(),
                (current) => {
                    if (!current) return current;

                    return {
                        ...current,
                        items: current.items.map((conversation) =>
                            conversation.id === payload.conversationId
                                ? {
                                      ...conversation,
                                      lastMessage: message,
                                      lastMessageAt:
                                          message.createdAt ??
                                          conversation.lastMessageAt,
                                      unreadCount: 0,
                                  }
                                : conversation,
                        ),
                    };
                },
            );

            void queryClient.invalidateQueries({
                queryKey: messagesKeys.conversations(),
            });
        },
        onError: (error) => {
            toast.error(getMessagesErrorMessage(error, t, "sendFailed"));
        },
    });

    return {
        sendMessage: mutation.mutateAsync,
        isPending: mutation.isPending,
        isError: mutation.isError,
        error: mutation.error,
        reset: mutation.reset,
    };
}
