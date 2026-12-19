
"use client";

import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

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
            <Input
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder={t("messages.inputPlaceholder")}
                aria-label={t("messages.inputPlaceholder")}
                wrapperClassName="flex-1"
            />

            <Button
                size='lg'
                variant='gradient'
                disabled={!message.trim()}
                className="h-10"
            >
                {t("messages.send")}

            </Button>
        </form>
    );
}
