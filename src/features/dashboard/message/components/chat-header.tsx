
import { Hash } from "lucide-react";
import { useTranslations } from "next-intl";

import type { Conversation } from "../types";

interface ChatHeaderProps {
    conversation: Conversation;
}

export function ChatHeader({ conversation }: ChatHeaderProps) {
    const t = useTranslations("dashboard");

    return (
        <header className="flex h-12 shrink-0 items-center gap-2 border-b border-gray-100 px-4">
            {conversation.type === "channel" ? (
                <Hash className="size-4 text-gray-500" />
            ) : (
                <span
                    className={`grid size-7 place-items-center rounded-full text-xs font-semibold text-white ${conversation.avatarClassName}`}
                >
                    {conversation.initials}
                </span>
            )}

            <h2 className="text-sm font-semibold text-gray-950">
                {conversation.type === "channel"
                    ? t(conversation.nameKey!)
                    : conversation.name}
            </h2>
        </header>
    );
}
