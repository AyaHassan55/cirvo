
import { useTranslations } from "next-intl";

import type { ChatMessage } from "../types";

interface ChatMessagesProps {
    messages: ChatMessage[];
}

export function ChatMessages({ messages }: ChatMessagesProps) {
    const t = useTranslations("dashboard");

    if (messages.length === 0) {
        return (
            <div className="flex flex-1 items-center justify-center p-6">
                <p className="text-sm text-gray-400">
                    {t("messages.empty")}
                </p>
            </div>
        );
    }

    return (
        <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-4">
            {messages.map((message) => (
                <div
                    key={message.id}
                    className={`flex items-start gap-2 ${message.isOwn ? "justify-end" : "justify-start"
                        }`}
                >
                    {!message.isOwn && (
                        <span
                            className={`grid size-7 shrink-0 place-items-center rounded-full text-[10px] font-semibold text-white ${message.avatarClassName}`}
                        >
                            {message.initials}
                        </span>
                    )}

                    <div
                        className={`flex max-w-[85%] flex-col gap-1 ${message.isOwn ? "items-end" : "items-start"
                            }`}
                    >
                        {!message.isOwn && (
                            <div className="flex items-center gap-2 text-[11px] text-gray-400">
                                <span>{message.time}</span>
                                <span className="font-medium text-gray-600">
                                    {message.sender}
                                </span>
                            </div>
                        )}

                        {message.isOwn && (
                            <span className="text-[11px] text-gray-400">
                                {message.time}
                            </span>
                        )}

                        <div
                            className={`rounded-xl border px-3 py-2 text-sm leading-5 ${message.isOwn
                                    ? "rounded-ee-sm border-primary-500 bg-primary-500 text-white"
                                    : "rounded-es-sm border-gray-100 bg-gray-50 text-gray-900"
                                }`}
                        >
                            {message.text ??
                                (message.textKey
                                    ? t(message.textKey)
                                    : "")}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
