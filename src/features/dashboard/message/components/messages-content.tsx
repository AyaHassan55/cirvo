"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

import { useConversationMessages } from "../hooks/use-conversation-messages";
import { useConversations } from "../hooks/use-conversations";
import { useSendMessage } from "../hooks/use-send-message";
import type { Conversation, ConversationMessage } from "../types";
import { getMessagesErrorMessage } from "../utils/messages";
import { ChatHeader } from "./chat-header";
import { ChatMessages } from "./chat-messages";
import { ConversationsSidebar } from "./conversations-sidebar";
import { MessageComposer } from "./message-composer";
import { NewConversationDialog } from "./new-conversation-dialog";

const EMPTY_CONVERSATIONS: Conversation[] = [];
const EMPTY_MESSAGES: ConversationMessage[] = [];

interface MessagesContentProps {
    currentUserId: string | null;
}

export function MessagesContent({ currentUserId }: MessagesContentProps) {
    const t = useTranslations("dashboard");
    const tFeedback = useTranslations("dashboard.messages.feedback");

    const conversationsQuery = useConversations();
    const conversations =
        conversationsQuery.data?.items ?? EMPTY_CONVERSATIONS;

    const [selectedConversationId, setSelectedConversationId] = useState<
        string | null
    >(null);
    const [isNewConversationOpen, setIsNewConversationOpen] = useState(false);

    // Derive the active conversation from the server list instead of syncing
    // state in an effect: the selected id wins while it still exists, otherwise
    // the first conversation in the list (or none) is active.
    const activeConversation =
        conversations.find(
            (conversation) => conversation.id === selectedConversationId,
        ) ??
        conversations[0] ??
        null;
    const activeConversationId = activeConversation?.id ?? null;

    const messagesQuery = useConversationMessages({
        conversationId: activeConversation?.id ?? null,
    });
    const messages = messagesQuery.data?.items ?? EMPTY_MESSAGES;
    const { sendMessage, isPending: isSending } = useSendMessage();

    const conversationsErrorMessage = conversationsQuery.isError
        ? getMessagesErrorMessage(
              conversationsQuery.error,
              tFeedback,
              "loadFailed",
          )
        : null;
    const messagesErrorMessage = messagesQuery.isError
        ? getMessagesErrorMessage(
              messagesQuery.error,
              tFeedback,
              "messagesLoadFailed",
          )
        : null;

    async function handleSendMessage(body: string) {
        if (!activeConversation) return;

        await sendMessage({
            conversationId: activeConversation.id,
            body,
        });
    }

    return (
        <section className="flex min-h-[430px] flex-col overflow-hidden rounded-[14px] border border-gray-200 bg-card md:h-[460px] md:flex-row">
            <ConversationsSidebar
                conversations={conversations}
                activeConversationId={activeConversationId}
                onConversationChange={setSelectedConversationId}
                onNewConversation={() => setIsNewConversationOpen(true)}
                isLoading={conversationsQuery.isPending}
                isError={conversationsQuery.isError}
                errorMessage={conversationsErrorMessage}
                onRetry={() => void conversationsQuery.refetch()}
                isRetrying={conversationsQuery.isFetching}
            />

            <div className="flex min-h-[340px] min-w-0 flex-1 flex-col">
                {activeConversation ? (
                    <>
                        <ChatHeader conversation={activeConversation} />

                        <ChatMessages
                            messages={messages}
                            currentUserId={currentUserId}
                            isLoading={messagesQuery.isPending}
                            errorMessage={messagesErrorMessage}
                            onRetry={() => void messagesQuery.refetch()}
                            isRetrying={messagesQuery.isFetching}
                        />

                        <MessageComposer
                            key={activeConversation.id}
                            conversationId={activeConversation.id}
                            isSending={isSending}
                            disabled={
                                messagesQuery.isPending ||
                                messagesQuery.isError
                            }
                            onSend={handleSendMessage}
                        />
                    </>
                ) : conversationsQuery.isError ? (
                    <div
                        role="alert"
                        className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center"
                    >
                        <p className="text-sm font-semibold text-gray-950">
                            {t("messages.conversationsLoadErrorTitle")}
                        </p>
                        <p className="max-w-sm text-xs leading-5 text-gray-400">
                            {conversationsErrorMessage}
                        </p>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => void conversationsQuery.refetch()}
                            isLoading={conversationsQuery.isFetching}
                            loadingText={tFeedback("retrying")}
                        >
                            {tFeedback("retry")}
                        </Button>
                    </div>
                ) : (
                    <div className="flex flex-1 flex-col items-center justify-center gap-1.5 p-6 text-center">
                        <p className="text-sm font-medium text-gray-950">
                            {conversationsQuery.isPending
                                ? t("messages.loadingConversations")
                                : t("messages.selectConversation")}
                        </p>
                        {!conversationsQuery.isPending ? (
                            <p className="max-w-sm text-xs leading-5 text-gray-400">
                                {t("messages.selectConversationHint")}
                            </p>
                        ) : null}
                    </div>
                )}
            </div>

            {isNewConversationOpen ? (
                <NewConversationDialog
                    currentUserId={currentUserId}
                    onClose={() => setIsNewConversationOpen(false)}
                    onCreated={(conversationId) => {
                        if (conversationId) {
                            setSelectedConversationId(conversationId);
                        }
                    }}
                />
            ) : null}
        </section>
    );
}
