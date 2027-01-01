"use client";

import { useRef, useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { MESSAGE_BODY_MAX_LENGTH } from "../schemas/message.schema";

interface MessageComposerProps {
    conversationId: string;
    isSending: boolean;
    disabled?: boolean;
    onSend: (body: string) => Promise<void>;
}

export function MessageComposer({
    conversationId,
    isSending,
    disabled = false,
    onSend,
}: MessageComposerProps) {
    const t = useTranslations("dashboard");
    const tFeedback = useTranslations("dashboard.messages.feedback");

    const [message, setMessage] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const submittingRef = useRef(false);

    const trimmedMessage = message.trim();
    const isOverLimit = trimmedMessage.length > MESSAGE_BODY_MAX_LENGTH;
    const isBusy = disabled || isSending || isSubmitting;
    const isPending = isSending || isSubmitting;

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (isBusy || submittingRef.current) return;
        if (!trimmedMessage) return;

        if (isOverLimit) {
            setError(tFeedback("messageTooLong"));
            return;
        }

        setError(null);
        submittingRef.current = true;
        setIsSubmitting(true);

        try {
            await onSend(trimmedMessage);
            setMessage("");
        } catch {
            // Toast feedback is handled by the send mutation hook.
        } finally {
            submittingRef.current = false;
            setIsSubmitting(false);
        }
    }

    return (
        <form
            onSubmit={handleSubmit}
            noValidate
            className="flex shrink-0 flex-col gap-1 border-t border-gray-100 p-3"
        >
            <div className="flex items-center gap-2">
                <Input
                    id={`message-composer-${conversationId}`}
                    value={message}
                    onChange={(event) => {
                        setMessage(event.target.value);
                        if (error) {
                            setError(null);
                        }
                    }}
                    placeholder={t("messages.inputPlaceholder")}
                    aria-label={t("messages.inputPlaceholder")}
                    aria-invalid={Boolean(error) || undefined}
                    disabled={isBusy}
                    maxLength={MESSAGE_BODY_MAX_LENGTH}
                    wrapperClassName="flex-1"
                    className="h-10"
                />

                <Button
                    type="submit"
                    size="lg"
                    variant="gradient"
                    disabled={!trimmedMessage || isBusy || isOverLimit}
                    isLoading={isPending}
                    loadingText={t("messages.sending")}
                    className="h-10"
                >
                    <Send aria-hidden className="size-4" />
                    {t("messages.send")}
                </Button>
            </div>

            {error ? (
                <p role="alert" className="px-1 text-xs text-destructive">
                    {error}
                </p>
            ) : null}
        </form>
    );
}
