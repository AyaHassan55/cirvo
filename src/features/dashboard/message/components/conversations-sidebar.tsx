"use client";

import { Plus } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { MemberAvatar } from "@/features/dashboard/members/components/member-avatar";

import type { Conversation } from "../types";
import {
    formatConversationTimestamp,
    getConversationDisplayName,
} from "../utils/messages";
import { ConversationKindIcon } from "./conversation-kind-icon";

interface ConversationsSidebarProps {
    conversations: Conversation[];
    activeConversationId: string | null;
    onConversationChange: (id: string) => void;
    onNewConversation: () => void;
    isLoading: boolean;
    isError: boolean;
    errorMessage: string | null;
    onRetry: () => void;
    isRetrying: boolean;
}

interface ConversationItemProps {
    conversation: Conversation;
    isActive: boolean;
    onSelect: (id: string) => void;
}

function ConversationItem({
    conversation,
    isActive,
    onSelect,
}: ConversationItemProps) {
    const t = useTranslations("dashboard");
    const locale = useLocale();

    const isDirect = conversation.kind === "direct";
    const kindLabel = t(`messages.conversationKinds.${conversation.kind}`);
    const displayName = getConversationDisplayName(conversation, kindLabel);
    const timestamp = formatConversationTimestamp(
        conversation.lastMessageAt ?? conversation.lastMessage?.createdAt ?? null,
        locale,
    );
    const preview = conversation.lastMessage?.body.trim() ?? "";
    const unreadCount = conversation.unreadCount;

    return (
        <button
            type="button"
            onClick={() => onSelect(conversation.id)}
            aria-pressed={isActive}
            className={`flex w-full flex-col gap-0.5 rounded-lg px-2 py-1.5 text-start text-sm transition-colors ${
                isActive
                    ? isDirect
                        ? "bg-primary-50 text-gray-950"
                        : "bg-[#E9EEFA] text-gray-950"
                    : "text-gray-500 hover:bg-gray-50 hover:text-gray-950"
            }`}
        >
            <span className="flex w-full items-center gap-2">
                {isDirect ? (
                    <MemberAvatar
                        avatar={conversation.other?.avatar ?? null}
                        name={displayName}
                        className="size-6 text-[10px]"
                        decorative
                    />
                ) : (
                    <ConversationKindIcon
                        kind={conversation.kind}
                        className="size-3.5 shrink-0"
                    />
                )}

                <span className="min-w-0 flex-1 truncate font-medium">
                    {displayName}
                </span>

                {timestamp ? (
                    <span className="shrink-0 text-[10px] text-gray-400">
                        {timestamp}
                    </span>
                ) : null}
            </span>

            <span
                className={`flex w-full items-center gap-2 ${
                    isDirect ? "ps-8" : "ps-5"
                }`}
            >
                <span className="min-w-0 flex-1 truncate text-[11px] text-gray-400">
                    {preview || "\u00A0"}
                </span>

                {unreadCount > 0 ? (
                    <span className="grid h-4 min-w-4 shrink-0 place-items-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
                        {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                ) : null}
            </span>
        </button>
    );
}

function SidebarSkeleton() {
    return (
        <aside
            aria-busy="true"
            aria-label="Loading conversations"
            className="flex w-full shrink-0 flex-col gap-5 border-b border-gray-100 p-3 md:w-[220px] md:border-b-0 md:border-e"
        >
            <div className="flex flex-col gap-2">
                <div className="mx-2 h-3 w-16 animate-pulse rounded bg-gray-100" />
                <div className="flex flex-col gap-2 px-2">
                    {[0, 1, 2].map((item) => (
                        <div key={item} className="flex flex-col gap-1.5">
                            <div className="h-4 w-3/4 animate-pulse rounded bg-gray-100" />
                            <div className="h-3 w-full animate-pulse rounded bg-gray-50" />
                        </div>
                    ))}
                </div>
            </div>
        </aside>
    );
}

export function ConversationsSidebar({
    conversations,
    activeConversationId,
    onConversationChange,
    onNewConversation,
    isLoading,
    isError,
    errorMessage,
    onRetry,
    isRetrying,
}: ConversationsSidebarProps) {
    const t = useTranslations("dashboard");
    const tFeedback = useTranslations("dashboard.messages.feedback");

    if (isLoading) {
        return <SidebarSkeleton />;
    }

    const channels = conversations.filter(
        (conversation) => conversation.kind !== "direct",
    );
    const directMessages = conversations.filter(
        (conversation) => conversation.kind === "direct",
    );

    return (
        <aside className="flex w-full shrink-0 flex-col gap-5 border-b border-gray-100 p-3 md:w-[220px] md:border-b-0 md:border-e">
            {isError && conversations.length === 0 ? (
                <div
                    role="alert"
                    className="flex flex-col items-start gap-2 rounded-lg bg-[#f7f9fe] p-3 dark:bg-muted/40"
                >
                    <p className="text-xs font-semibold text-gray-950">
                        {t("messages.conversationsLoadErrorTitle")}
                    </p>
                    <p className="text-[11px] leading-4 text-gray-400">
                        {errorMessage}
                    </p>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={onRetry}
                        isLoading={isRetrying}
                        loadingText={tFeedback("retrying")}
                    >
                        {tFeedback("retry")}
                    </Button>
                </div>
            ) : (
                <>
                    {isError && errorMessage ? (
                        <div
                            role="alert"
                            className="rounded-lg border border-destructive/30 bg-destructive/10 p-2 text-[11px] leading-4 text-destructive"
                        >
                            {errorMessage}
                        </div>
                    ) : null}

                    {channels.length > 0 ? (
                        <section className="flex flex-col gap-2">
                            <h3 className="px-2 text-xs font-medium text-gray-400">
                                {t("messages.channels")}
                            </h3>

                            <div className="flex flex-col gap-1">
                                {channels.map((conversation) => (
                                    <ConversationItem
                                        key={conversation.id}
                                        conversation={conversation}
                                        isActive={
                                            activeConversationId ===
                                            conversation.id
                                        }
                                        onSelect={onConversationChange}
                                    />
                                ))}
                            </div>
                        </section>
                    ) : null}

                    <section className="flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-2 px-2">
                            <h3 className="text-xs font-medium text-gray-400">
                                {t("messages.directMessages")}
                            </h3>
                            <button
                                type="button"
                                onClick={onNewConversation}
                                aria-label={t("messages.newConversation")}
                                title={t("messages.newConversation")}
                                className="grid size-6 shrink-0 place-items-center rounded-md text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
                            >
                                <Plus aria-hidden className="size-3.5" />
                            </button>
                        </div>

                        {directMessages.length > 0 ? (
                            <div className="flex flex-col gap-1">
                                {directMessages.map((conversation) => (
                                    <ConversationItem
                                        key={conversation.id}
                                        conversation={conversation}
                                        isActive={
                                            activeConversationId ===
                                            conversation.id
                                        }
                                        onSelect={onConversationChange}
                                    />
                                ))}
                            </div>
                        ) : (
                            <p className="px-2 text-xs leading-4 text-gray-400">
                                {t("messages.noDirectMessages")}
                            </p>
                        )}
                    </section>
                </>
            )}
        </aside>
    );
}
