
import { Hash, MessageCircle } from "lucide-react";
import { useTranslations } from "next-intl";

import type { Conversation } from "../types";

interface ConversationsSidebarProps {
    conversations: Conversation[];
    activeConversationId: string;
    onConversationChange: (id: string) => void;
}

export function ConversationsSidebar({
    conversations,
    activeConversationId,
    onConversationChange,
}: ConversationsSidebarProps) {
    const t = useTranslations("dashboard");

    const channels = conversations.filter(
        (conversation) => conversation.type === "channel",
    );

    const directMessages = conversations.filter(
        (conversation) => conversation.type === "direct",
    );

    return (
        <aside className="flex w-full shrink-0 flex-col gap-5 border-b border-gray-100 p-3 md:w-[220px] md:border-b-0 md:border-e">
            <section className="flex flex-col gap-2">
                <h3 className="px-2 text-xs font-medium text-gray-400">
                    {t("messages.channels")}
                </h3>

                <div className="flex flex-col gap-1">
                    {channels.map((conversation) => {
                        const isActive =
                            activeConversationId === conversation.id;

                        return (
                            <button
                                key={conversation.id}
                                type="button"
                                onClick={() =>
                                    onConversationChange(conversation.id)
                                }
                                aria-pressed={isActive}
                                className={`flex h-9 items-center gap-2 rounded-lg px-2 text-start text-sm transition-colors ${isActive
                                    ? "bg-[#E9EEFA] rounded-10 text-gray-950"
                                    : "text-gray-500 hover:bg-gray-50 hover:text-gray-950"
                                    }`}
                            >
                                <Hash className="size-3.5 shrink-0" />
                                <span className="truncate">
                                    {t(conversation.nameKey!)}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </section>

            <section className="flex flex-col gap-2">
                <h3 className="px-2 text-xs font-medium text-gray-400">
                    {t("messages.directMessages")}
                </h3>

                <div className="flex flex-col gap-1">
                    {directMessages.map((conversation) => {
                        const isActive =
                            activeConversationId === conversation.id;

                        return (
                            <button
                                key={conversation.id}
                                type="button"
                                onClick={() =>
                                    onConversationChange(conversation.id)
                                }
                                aria-pressed={isActive}
                                className={`flex h-9 items-center gap-2 rounded-lg px-2 text-start text-sm transition-colors ${isActive
                                    ? "bg-primary-50 text-gray-950"
                                    : "text-gray-500 hover:bg-gray-50 hover:text-gray-950"
                                    }`}
                            >
                                <span
                                    className={`grid size-6 shrink-0 place-items-center rounded-full text-[10px] font-semibold text-white ${conversation.avatarClassName}`}
                                >
                                    {conversation.initials}
                                </span>

                                <span className="truncate">
                                    {conversation.name}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </section>
        </aside>
    );
}
