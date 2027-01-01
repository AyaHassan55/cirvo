"use client";

import { useTranslations } from "next-intl";

import { MemberAvatar } from "@/features/dashboard/members/components/member-avatar";

import type { Conversation } from "../types";
import { getConversationDisplayName } from "../utils/messages";
import { ConversationKindIcon } from "./conversation-kind-icon";

interface ChatHeaderProps {
    conversation: Conversation;
}

export function ChatHeader({ conversation }: ChatHeaderProps) {
    const t = useTranslations("dashboard");

    const isDirect = conversation.kind === "direct";
    const kindLabel = t(`messages.conversationKinds.${conversation.kind}`);
    const displayName = getConversationDisplayName(conversation, kindLabel);

    return (
        <header className="flex h-12 shrink-0 items-center gap-2 border-b border-gray-100 px-4">
            {isDirect ? (
                <MemberAvatar
                    avatar={conversation.other?.avatar ?? null}
                    name={displayName}
                    className="size-7 text-xs"
                    decorative
                />
            ) : (
                <ConversationKindIcon
                    kind={conversation.kind}
                    className="size-4 text-gray-500"
                />
            )}

            <h2 className="truncate text-sm font-semibold text-gray-950">
                {displayName}
            </h2>
        </header>
    );
}
