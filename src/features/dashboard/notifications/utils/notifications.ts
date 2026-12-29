import { intlLocale } from "@/features/dashboard/shared/config/dates";
import type { DashboardRole } from "@/features/dashboard/shared/config/types";
import type { DashboardActionError } from "@/features/dashboard/shared/types/action-result";

import type {
    DashboardNotification,
    NotificationsFeedbackKey,
} from "../types";

export class NotificationsRequestError extends Error {
    code: DashboardActionError["code"];
    errors?: Record<string, string[]>;

    constructor(error: DashboardActionError) {
        super(error.message);
        this.name = "NotificationsRequestError";
        this.code = error.code;
        this.errors = error.errors;
    }
}

export function getNotificationsErrorMessage(
    error: unknown,
    t: (key: NotificationsFeedbackKey) => string,
    fallback: NotificationsFeedbackKey = "loadFailed",
): string {
    if (!(error instanceof NotificationsRequestError)) {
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

function asString(value: unknown): string {
    if (typeof value === "string") return value;
    if (typeof value === "number" && Number.isFinite(value)) {
        return String(value);
    }
    return "";
}

function trimmedString(value: unknown): string {
    return asString(value).trim();
}

function asNumber(value: unknown): number | null {
    if (typeof value === "number" && Number.isFinite(value)) {
        return value;
    }
    if (typeof value === "string" && value.trim() !== "") {
        const parsed = Number(value);
        return Number.isFinite(parsed) ? parsed : null;
    }
    return null;
}

function asRecord(value: unknown): Record<string, unknown> | null {
    return typeof value === "object" && value !== null && !Array.isArray(value)
        ? (value as Record<string, unknown>)
        : null;
}

function humanizeToken(value: string, capitalize = false): string {
    const normalized = value
        .trim()
        .replace(/[._-]+/g, " ")
        .replace(/\s+/g, " ");
    if (!normalized) return "";
    if (!capitalize) return normalized;
    return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

export function formatNotificationDate(
    value: unknown,
    locale: string,
): string {
    const raw = trimmedString(value);
    if (!raw) return "";

    const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(raw);
    const date = new Date(isDateOnly ? `${raw}T00:00:00` : raw);
    if (Number.isNaN(date.valueOf())) return raw;

    return new Intl.DateTimeFormat(intlLocale(locale), {
        month: "short",
        day: "numeric",
    }).format(date);
}

export function formatNotificationTimestamp(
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
        return new Intl.DateTimeFormat(intlLocale(locale), {
            hour: "2-digit",
            minute: "2-digit",
        }).format(date);
    }

    const isSameYear = date.getFullYear() === now.getFullYear();
    return new Intl.DateTimeFormat(intlLocale(locale), {
        month: "short",
        day: "numeric",
        ...(isSameYear ? {} : { year: "numeric" }),
    }).format(date);
}

function formatNotificationAmount(
    amountValue: unknown,
    currencyValue: unknown,
    locale: string,
): string {
    const amount = asNumber(amountValue);
    const currency = trimmedString(currencyValue).toUpperCase();

    if (amount === null) return currency;
    if (/^[A-Z]{3}$/.test(currency)) {
        try {
            return new Intl.NumberFormat(intlLocale(locale), {
                style: "currency",
                currency,
            }).format(amount);
        } catch {
            return `${amount} ${currency}`;
        }
    }

    return currency ? `${amount} ${currency}` : String(amount);
}

export function getNotificationTarget(
    notification: DashboardNotification,
    role: DashboardRole,
): string | null {
    const base = role === "platformAdmin" ? "/platform-admin" : `/${role}`;

    switch (notification.type) {
        case "schedule.changed":
        case "schedule.exception":
            return role === "mentor"
                ? `${base}/sessions`
                : `${base}/schedules`;
        case "attendance.corrected":
            return role === "mentor"
                ? `${base}/my-attendance`
                : `${base}/attendance`;
        case "correction_request.created":
        case "attendance.late":
            return role === "mentor"
                ? `${base}/student-attendance`
                : `${base}/attendance`;
        case "correction_request.applied":
        case "correction_request.dismissed":
            if (role === "mentor") return `${base}/student-attendance`;
            return `${base}/attendance`;
        case "guest.waiting":
            return `${base}/office`;
        case "recording.uploaded":
        case "recording.failed":
        case "recording.storage_full":
            return `${base}/recording`;
        case "billing.payment_reminder":
        case "billing.invoice_due":
        case "billing.payment_failed":
        case "billing.downgraded":
            return role === "admin" ? `${base}/plan-billing` : null;
        case "support_access.requested":
            return `${base}/preferences`;
        case "message": {
            const subjectId = notification.subjectId?.trim();
            return subjectId
                ? `${base}/messages?c=${encodeURIComponent(subjectId)}`
                : `${base}/messages`;
        }
        default:
            return null;
    }
}

export type NotificationTranslator = (
    key: string,
    values?: Record<string, string | number>,
) => string;

interface NotificationContentContext {
    t: NotificationTranslator;
    has: (key: string) => boolean;
    locale: string;
}

interface NotificationContentResult {
    text: string;
    target: string | null;
}

/**
 * Maps a backend notification type + payload to a localized sentence and the
 * matching dashboard route. Unknown types fall back to a humanized type label
 * and do not navigate anywhere.
 */
export function getNotificationContent(
    notification: DashboardNotification,
    role: DashboardRole,
    context: NotificationContentContext,
): NotificationContentResult {
    const { t, has, locale } = context;
    const data = notification.data;
    const type = notification.type;
    const review = Boolean(data.review);

    const translateKind = (raw: string): string => {
        const key = raw.trim().toLowerCase();
        if (key && has(`kinds.${key}`)) return t(`kinds.${key}`);
        return humanizeToken(raw, true);
    };

    const translateStatus = (raw: string): string => {
        const key = raw.trim().toLowerCase().replace(/[\s-]+/g, "_");
        if (key && has(`statuses.${key}`)) return t(`statuses.${key}`);
        return humanizeToken(raw);
    };

    let text: string;

    switch (type) {
        case "schedule.changed": {
            const name =
                trimmedString(data.name) || t("messages.yourSchedule");
            const change = trimmedString(data.change);
            if (change === "created") {
                text = t("messages.newSchedule", { name });
            } else if (change === "deleted") {
                text = t("messages.scheduleRemoved", { name });
            } else {
                text = t("messages.scheduleChanged", { name });
            }
            break;
        }

        case "schedule.exception": {
            const startsOn = formatNotificationDate(data.starts_on, locale);
            const endsOn = formatNotificationDate(data.ends_on, locale);
            const dateRange =
                startsOn && endsOn
                    ? startsOn === endsOn
                        ? startsOn
                        : `${startsOn} – ${endsOn}`
                    : startsOn || endsOn;
            const kind = translateKind(trimmedString(data.kind));
            const reason = trimmedString(data.reason);
            const detail = [kind, dateRange].filter(Boolean).join(" ");
            const what =
                `${detail}${reason ? ` (${reason})` : ""}`.trim() ||
                t("unknown");

            text =
                trimmedString(data.change) === "deleted"
                    ? t("messages.whatCancelled", { what })
                    : t("messages.whatNoSessions", { what });
            break;
        }

        case "attendance.corrected": {
            const date = formatNotificationDate(data.local_date, locale);
            const status = translateStatus(trimmedString(data.status));
            text = t("messages.attendanceCorrected", { date, status });
            break;
        }

        case "correction_request.created": {
            const student = trimmedString(data.student);
            const date = formatNotificationDate(data.local_date, locale);
            if (review) {
                text = t("messages.correctionReviewRequested", {
                    student,
                    date,
                });
            } else {
                const by = trimmedString(data.requested_by);
                text = t("messages.correctionEditRequested", {
                    by,
                    student,
                    date,
                });
            }
            break;
        }

        case "correction_request.applied":
        case "correction_request.dismissed": {
            const applied = type.endsWith(".applied");
            const date = formatNotificationDate(data.local_date, locale);
            if (review) {
                text = t(
                    applied
                        ? "messages.reviewApplied"
                        : "messages.reviewDismissed",
                    { date },
                );
            } else {
                const student = trimmedString(data.student);
                text = t(
                    applied
                        ? "messages.editApplied"
                        : "messages.editDismissed",
                    { student, date },
                );
            }
            break;
        }

        case "attendance.late": {
            const student = trimmedString(data.student);
            const schedule =
                trimmedString(data.schedule_name) ||
                t("messages.theirSession");
            const lateMinutes = data.late_minutes;
            if (
                typeof lateMinutes === "number" &&
                Number.isFinite(lateMinutes)
            ) {
                text = t("messages.lateWithMinutes", {
                    student,
                    minutes: lateMinutes,
                    schedule,
                });
            } else {
                text = t("messages.late", { student, schedule });
            }
            break;
        }

        case "guest.waiting": {
            const guest = trimmedString(data.guest);
            const room = trimmedString(data.room);
            text = room
                ? t("messages.guestWaitingWithRoom", { guest, room })
                : t("messages.guestWaiting", { guest });
            break;
        }

        case "recording.uploaded":
            text = t("messages.recordingUploaded", {
                room: trimmedString(data.room_name),
            });
            break;
        case "recording.failed":
            text = t("messages.recordingFailed", {
                room: trimmedString(data.room_name),
            });
            break;
        case "recording.storage_full":
            text = t("messages.recordingStorageFull", {
                room: trimmedString(data.room_name),
            });
            break;

        case "billing.payment_reminder":
            text = t("messages.paymentReminder", {
                number: trimmedString(data.number),
                date: formatNotificationDate(data.downgrade_at, locale),
            });
            break;
        case "billing.invoice_due":
            text = t("messages.invoiceDue", {
                number: trimmedString(data.number),
                amount: formatNotificationAmount(
                    data.amount,
                    data.currency,
                    locale,
                ),
            });
            break;
        case "billing.payment_failed":
            text = t("messages.paymentFailed", {
                number: trimmedString(data.number),
            });
            break;
        case "billing.downgraded":
            text = t("messages.billingDowngraded");
            break;

        case "support_access.requested": {
            const by = asRecord(data.by);
            const name = trimmedString(by?.name);
            const hoursValue = asNumber(data.hours);
            const hours =
                hoursValue !== null ? hoursValue : trimmedString(data.hours);
            text = t("messages.supportAccessRequested", {
                name,
                hours,
                reason: trimmedString(data.reason),
            });
            break;
        }

        case "message": {
            const from = asRecord(data.from);
            const sender = trimmedString(from?.name) || t("someone");
            const preview = trimmedString(data.preview);
            const count = asNumber(data.count);
            text =
                count !== null && count > 1
                    ? t("messages.messageWithCount", {
                          sender,
                          count,
                          preview,
                      })
                    : t("messages.message", { sender, preview });
            break;
        }

        default:
            text = humanizeToken(type, true) || t("unknown");
            break;
    }

    return {
        text,
        target: getNotificationTarget(notification, role),
    };
}
