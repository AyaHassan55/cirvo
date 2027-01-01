import type { DashboardActionError } from "@/features/dashboard/shared/types/action-result";

import type {
    Conversation,
    ConversationMessage,
    MessagesFeedbackKey,
} from "../types";

export class MessagesRequestError extends Error {
    code: DashboardActionError["code"];
    errors?: Record<string, string[]>;

    constructor(error: DashboardActionError) {
        super(error.message);
        this.name = "MessagesRequestError";
        this.code = error.code;
        this.errors = error.errors;
    }
}

export function getMessagesErrorMessage(
    error: unknown,
    t: (key: MessagesFeedbackKey) => string,
    fallback: MessagesFeedbackKey = "loadFailed",
): string {
    if (!(error instanceof MessagesRequestError)) {
        return t(fallback);
    }

    switch (error.code) {
        case "UNAUTHORIZED":
            return t("unauthorized");
        case "FORBIDDEN":
            return t("forbidden");
        case "RATE_LIMIT":
            return t("rateLimited");
        case "NETWORK_ERROR":
            return t("networkError");
        case "NO_ORGANIZATION":
            return t("noOrganization");
        case "NOT_FOUND":
            return t("notFound");
        case "VALIDATION":
            return (
                (error.errors &&
                    Object.values(error.errors).flat().find(Boolean)) ||
                t("validation")
            );
        case "INVALID_RESPONSE":
        case "SERVER_ERROR":
        default:
            return t(fallback);
    }
}

export function getConversationDisplayName(
    conversation: Conversation,
    fallbackKindLabel: string,
): string {
    if (conversation.kind === "direct") {
        return (
            conversation.other?.name.trim() ||
            conversation.name.trim() ||
            fallbackKindLabel
        );
    }

    return conversation.name.trim() || fallbackKindLabel;
}

export function isOwnMessage(
    senderId: string | null | undefined,
    currentUserId: string | null | undefined,
): boolean {
    return Boolean(senderId && currentUserId && senderId === currentUserId);
}

export function getMessageSenderName(
    message: ConversationMessage,
    unknownLabel: string,
): string {
    return message.sender?.name.trim() || unknownLabel;
}

function getDateLocale(locale: string): string {
    return locale === "ar" ? "ar-u-nu-latn" : "en-US";
}

export function formatMessageTime(
    value: string | null,
    locale: string,
): string {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.valueOf())) return value;
    return new Intl.DateTimeFormat(getDateLocale(locale), {
        hour: "2-digit",
        minute: "2-digit",
    }).format(date);
}

export function formatConversationTimestamp(
    value: string | null,
    locale: string,
    now: Date = new Date(),
): string {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.valueOf())) return value;

    const isSameDay =
        date.getFullYear() === now.getFullYear() &&
        date.getMonth() === now.getMonth() &&
        date.getDate() === now.getDate();

    if (isSameDay) {
        return new Intl.DateTimeFormat(getDateLocale(locale), {
            hour: "2-digit",
            minute: "2-digit",
        }).format(date);
    }

    return new Intl.DateTimeFormat(getDateLocale(locale), {
        month: "short",
        day: "numeric",
    }).format(date);
}
