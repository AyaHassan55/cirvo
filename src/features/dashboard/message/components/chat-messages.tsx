"use client";

import { useEffect, useRef } from "react";
import { useLocale, useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { MemberAvatar } from "@/features/dashboard/members/components/member-avatar";

import type { ConversationMessage } from "../types";
import {
    formatMessageTime,
    getMessageSenderName,
    isOwnMessage,
} from "../utils/messages";

interface ChatMessagesProps {
    messages: ConversationMessage[];
    currentUserId: string | null;
    isLoading: boolean;
    errorMessage: string | null;
    onRetry: () => void;
    isRetrying: boolean;
}

function MessagesSkeleton() {
    return (
        <div
            aria-busy="true"
            className="flex flex-1 flex-col gap-3 overflow-hidden p-4"
        >
            {[0, 1, 2, 3].map((item) => {
                const isStart = item % 2 === 0;

                return (
                    <div
                        key={item}
                        className={`flex items-start gap-2 ${
                            isStart ? "justify-start" : "justify-end"
                        }`}
                    >
                        {isStart ? (
                            <div className="size-7 shrink-0 animate-pulse rounded-full bg-gray-100" />
                        ) : null}
                        <div
                            className={`h-12 animate-pulse rounded-xl bg-gray-100 ${
                                isStart ? "w-2/3" : "w-1/2"
                            }`}
                        />
                    </div>
                );
            })}
        </div>
    );
}

export function ChatMessages({
    messages,
    currentUserId,
    isLoading,
    errorMessage,
    onRetry,
    isRetrying,
}: ChatMessagesProps) {
    const t = useTranslations("dashboard");
    const tFeedback = useTranslations("dashboard.messages.feedback");
    const locale = useLocale();
    const listRef = useRef<HTMLDivElement>(null);

    const lastMessageId = messages[messages.length - 1]?.id ?? null;

    useEffect(() => {
        const list = listRef.current;
        if (list) {
            list.scrollTop = list.scrollHeight;
        }
    }, [lastMessageId, messages.length]);

    if (isLoading) {
        return <MessagesSkeleton />;
    }

    if (errorMessage && messages.length === 0) {
        return (
            <div
                role="alert"
                className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center"
            >
                <p className="text-sm font-semibold text-gray-950">
                    {t("messages.messagesLoadErrorTitle")}
                </p>
                <p className="max-w-sm text-xs leading-5 text-gray-400">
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
        );
    }

    if (messages.length === 0) {
        return (
            <div className="flex flex-1 items-center justify-center p-6">
                <p className="text-sm text-gray-400">{t("messages.empty")}</p>
            </div>
        );
    }

    return (
        <div
            ref={listRef}
            className="flex flex-1 flex-col gap-3 overflow-y-auto p-4"
        >
            {messages.map((message) => {
                const isOwn = isOwnMessage(
                    message.sender?.id,
                    currentUserId,
                );
                const senderName = getMessageSenderName(
                    message,
                    t("messages.unknownSender"),
                );
                const time = formatMessageTime(message.createdAt, locale);

                return (
                    <div
                        key={message.id}
                        className={`flex items-start gap-2 ${
                            isOwn ? "justify-end" : "justify-start"
                        }`}
                    >
                        {!isOwn ? (
                            <MemberAvatar
                                avatar={message.sender?.avatar ?? null}
                                name={senderName}
                                className="size-7 text-[10px]"
                                decorative
                            />
                        ) : null}

                        <div
                            className={`flex max-w-[85%] flex-col gap-1 ${
                                isOwn ? "items-end" : "items-start"
                            }`}
                        >
                            {!isOwn ? (
                                <div className="flex items-center gap-2 text-[11px] text-gray-400">
                                    {time ? <span>{time}</span> : null}
                                    <span className="font-medium text-gray-600">
                                        {senderName}
                                    </span>
                                </div>
                            ) : time ? (
                                <span className="text-[11px] text-gray-400">
                                    {time}
                                </span>
                            ) : null}

                            <div
                                className={`whitespace-pre-wrap break-words rounded-xl border px-3 py-2 text-sm leading-5 ${
                                    isOwn
                                        ? "rounded-ee-sm bg-dashboard-chart-blue text-white"
                                        : "rounded-es-sm border-gray-100 bg-[#F7F9FE] text-gray-900"
                                }`}
                            >
                                {message.body}
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
