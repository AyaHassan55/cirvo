
"use client";

import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { useTranslations } from "next-intl";

interface MessageComposerProps {
    onSend: (message: string) => void;
}

export function MessageComposer({ onSend }: MessageComposerProps) {
    const t = useTranslations("dashboard");
    const [message, setMessage] = useState("");

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const trimmedMessage = message.trim();

        if (!trimmedMessage) return;

        onSend(trimmedMessage);
        setMessage("");
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="flex shrink-0 items-center gap-2 border-t border-gray-100 p-3"
        >
            <input
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder={t("messages.inputPlaceholder")}
                aria-label={t("messages.inputPlaceholder")}
                className="h-10 min-w-0 flex-1 rounded-lg border border-gray-200 bg-gray-50 px-3 text-sm text-gray-950 outline-none transition-colors placeholder:text-gray-400 focus:border-primary-500 focus:bg-white"
            />

            <button
                type="submit"
                disabled={!message.trim()}
                className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-primary-500 px-3 text-sm font-medium text-white transition-colors hover:bg-primary-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
                <span>{t("messages.send")}</span>
                <Send className="size-3.5" />
            </button>
        </form>
    );
}
