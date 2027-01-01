import type {
    BillingActionError,
    BillingErrorCode,
    BillingInterval,
    BillingSubscription,
    BillingUsage,
    CheckoutPlanKey,
    Invoice,
    PlanLimits,
    PublicPlan,
    SubscriptionCard,
    UsageAmount,
    UsageMetricId,
} from "../types";

/* ------------------------------------------------------------------------- */
/* Request errors                                                            */
/* ------------------------------------------------------------------------- */

export class BillingRequestError extends Error {
    code: BillingErrorCode;
    errors?: Record<string, string[]>;

    constructor(error: BillingActionError) {
        super(error.message);
        this.name = "BillingRequestError";
        this.code = error.code;
        this.errors = error.errors;
    }
}

export type BillingFeedbackKey =
    | "loadFailed"
    | "invoicesLoadFailed"
    | "checkoutFailed"
    | "payFailed"
    | "cancelFailed"
    | "resumeFailed"
    | "pdfFailed"
    | "plansFailed"
    | "invoiceFailed"
    | "checkoutInvalid"
    | "unauthorized"
    | "forbidden"
    | "rateLimited"
    | "networkError"
    | "validation"
    | "noOrganization"
    | "notFound"
    | "invalidResponse";

type BillingFeedbackTranslator = (
    key: BillingFeedbackKey,
) => string;

export function getBillingErrorMessage(
    error: unknown,
    t: BillingFeedbackTranslator,
    fallbackKey: BillingFeedbackKey,
): string {
    if (error instanceof BillingRequestError) {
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
            case "VALIDATION": {
                const firstError = error.errors
                    ? Object.values(error.errors).flat().find(Boolean)
                    : undefined;
                return firstError ?? t("validation");
            }
            case "INVALID_RESPONSE":
                return t("invalidResponse");
            case "SERVER_ERROR":
            default:
                return t(fallbackKey);
        }
    }

    return t(fallbackKey);
}

/* ------------------------------------------------------------------------- */
/* Formatting helpers                                                        */
/* ------------------------------------------------------------------------- */

const LOCALE_TAGS: Record<string, string> = {
    en: "en-US",
    ar: "ar-EG",
};

export function getIntlLocale(locale: string): string {
    return LOCALE_TAGS[locale] ?? (locale.startsWith("ar") ? "ar-EG" : "en-US");
}

export function isRtlLocale(locale: string): boolean {
    return locale.startsWith("ar");
}

export function formatNumber(
    value: number | null,
    locale: string,
    options?: Intl.NumberFormatOptions,
): string {
    if (value === null || !Number.isFinite(value)) return "—";
    try {
        return new Intl.NumberFormat(getIntlLocale(locale), options).format(
            value,
        );
    } catch {
        return String(value);
    }
}

export function formatCurrency(
    amount: number | null,
    currency: string | null,
    locale: string,
): string {
    if (amount === null || !Number.isFinite(amount)) return "—";
    const tag = getIntlLocale(locale);
    const code = currency?.trim().toUpperCase();

    if (code && /^[A-Z]{3}$/.test(code)) {
        try {
            return new Intl.NumberFormat(tag, {
                style: "currency",
                currency: code,
                maximumFractionDigits: 2,
            }).format(amount);
        } catch {
            // Fall through to plain number formatting below.
        }
    }

    const formatted = formatNumber(amount, locale, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
    return code ? `${formatted} ${code}` : formatted;
}

const BYTE_UNITS = ["B", "KB", "MB", "GB", "TB", "PB"] as const;

export function formatBytes(bytes: number | null, locale: string): string {
    if (bytes === null || !Number.isFinite(bytes) || bytes < 0) return "—";
    let value = bytes;
    let unitIndex = 0;
    while (value >= 1024 && unitIndex < BYTE_UNITS.length - 1) {
        value /= 1024;
        unitIndex += 1;
    }
    const digits = value >= 100 ? 0 : value >= 10 ? 1 : 2;
    const formatted = formatNumber(value, locale, {
        maximumFractionDigits: digits,
    });
    return `${formatted} ${BYTE_UNITS[unitIndex]}`;
}

export function parseDateValue(value: string | null | undefined): Date | null {
    if (!value) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDisplayDate(
    value: string | null | undefined,
    locale: string,
): string {
    const date = parseDateValue(value);
    if (!date) return "—";
    try {
        return new Intl.DateTimeFormat(getIntlLocale(locale), {
            day: "numeric",
            month: "short",
            year: "numeric",
        }).format(date);
    } catch {
        return date.toISOString().slice(0, 10);
    }
}

/** "Nov 2026" style label for invoice rows; returns null when unparseable. */
export function formatMonthYear(
    value: string | null | undefined,
    locale: string,
): string | null {
    const date = parseDateValue(value);
    if (!date) return null;
    try {
        return new Intl.DateTimeFormat(getIntlLocale(locale), {
            month: "short",
            year: "numeric",
        }).format(date);
    } catch {
        return null;
    }
}

export function humanizeToken(value: string | null | undefined): string {
    if (!value) return "";
    const cleaned = value
        .trim()
        .replace(/[_-]+/g, " ")
        .replace(/\s+/g, " ");
    if (!cleaned) return "";
    return cleaned
        .split(" ")
        .map((part) =>
            part.length > 0
                ? `${part.charAt(0).toUpperCase()}${part.slice(1)}`
                : part,
        )
        .join(" ");
}

/* ------------------------------------------------------------------------- */
/* Usage metrics                                                             */
/* ------------------------------------------------------------------------- */

export const USAGE_METRIC_IDS: readonly UsageMetricId[] = [
    "seats",
    "workspaces",
    "rooms",
    "storageBytes",
    "guestMinutes",
];

export function getUsageAmount(
    usage: BillingUsage,
    metricId: UsageMetricId,
): UsageAmount {
    return usage[metricId];
}

/**
 * Progress ratio `0..1`. Unlimited (`limit === null`) and missing counters
 * safely render as an empty bar instead of NaN/Infinity widths.
 */
export function getUsageRatio(amount: UsageAmount): number {
    const { used, limit } = amount;
    if (used === null || limit === null || limit <= 0) return 0;
    if (!Number.isFinite(used) || !Number.isFinite(limit)) return 0;
    return Math.min(Math.max(used / limit, 0), 1);
}

export function formatUsageValue(
    metricId: UsageMetricId,
    amount: UsageAmount,
    locale: string,
    unlimitedLabel: string,
): string {
    const usedText =
        amount.used === null
            ? "—"
            : metricId === "storageBytes"
              ? formatBytes(amount.used, locale)
              : formatNumber(amount.used, locale);
    const limitText =
        amount.limit === null
            ? unlimitedLabel
            : metricId === "storageBytes"
              ? formatBytes(amount.limit, locale)
              : formatNumber(amount.limit, locale);

    return `${usedText} / ${limitText}`;
}

export function isUnlimitedLimit(limit: number | null): boolean {
    return limit === null || limit <= 0;
}

/* ------------------------------------------------------------------------- */
/* Plans                                                                     */
/* ------------------------------------------------------------------------- */

const KNOWN_PLAN_NAME_KEYS = ["academy", "institution", "free"] as const;
type KnownPlanNameKey = (typeof KNOWN_PLAN_NAME_KEYS)[number];

function isKnownPlanNameKey(key: string): key is KnownPlanNameKey {
    return (KNOWN_PLAN_NAME_KEYS as readonly string[]).includes(key);
}

export const CHECKOUT_PLAN_KEY_LIST: readonly CheckoutPlanKey[] = [
    "academy",
    "institution",
];

export function isCheckoutPlanKey(value: string): value is CheckoutPlanKey {
    return (CHECKOUT_PLAN_KEY_LIST as readonly string[]).includes(
        value.toLowerCase(),
    );
}

export function getPlanDisplayName(
    planKey: string | null | undefined,
    t: (key: string) => string,
    fallbackName?: string | null,
): string {
    const override = fallbackName?.trim();
    if (override) return override;

    const normalized = planKey?.trim().toLowerCase();
    if (!normalized) return "—";
    if (isKnownPlanNameKey(normalized)) {
        return t(`planNames.${normalized}`);
    }
    return humanizeToken(planKey) || "—";
}

export function getPlanPrice(
    plan: Pick<PublicPlan, "pricePerSeat" | "free">,
    interval: BillingInterval,
): number | null {
    if (plan.free) return 0;
    return plan.pricePerSeat[interval];
}

export function getPlanLimitDisplay(
    limits: PlanLimits,
    key: keyof PlanLimits,
    t: (key: string, values?: Record<string, string | number>) => string,
    locale: string,
): string | null {
    const value = limits[key];
    if (value === null) return null;
    if (isUnlimitedLimit(value)) return t("plans.limits.unlimited");
    switch (key) {
        case "seats":
            return t("plans.limits.seats", { value: formatNumber(value, locale) });
        case "workspaces":
            return t("plans.limits.workspaces", {
                value: formatNumber(value, locale),
            });
        case "rooms":
            return t("plans.limits.rooms", { value: formatNumber(value, locale) });
        case "storageGb":
            return t("plans.limits.storage", {
                value: formatBytes(value * 1024 ** 3, locale),
            });
        case "guestMinutes":
            return t("plans.limits.guestMinutes", {
                value: formatNumber(value, locale),
            });
        default:
            return null;
    }
}

/* ------------------------------------------------------------------------- */
/* Invoices                                                                  */
/* ------------------------------------------------------------------------- */

const KNOWN_INVOICE_STATUSES = [
    "trial",
    "paid",
    "open",
    "pending",
    "overdue",
    "failed",
    "unpaid",
    "void",
    "canceled",
    "cancelled",
    "refunded",
    "uncollectible",
    "draft",
] as const;
type KnownInvoiceStatus = (typeof KNOWN_INVOICE_STATUSES)[number];

export function getKnownInvoiceStatus(
    status: string | null | undefined,
): KnownInvoiceStatus | null {
    const normalized = status?.trim().toLowerCase();
    if (!normalized) return null;
    return (KNOWN_INVOICE_STATUSES as readonly string[]).includes(normalized)
        ? (normalized as KnownInvoiceStatus)
        : null;
}

export function getInvoiceStatusLabel(
    status: string | null | undefined,
    t: (key: string) => string,
): string {
    const known = getKnownInvoiceStatus(status);
    if (known) return t(`invoices.status.${known}`);
    const humanized = humanizeToken(status);
    return humanized || "—";
}

export function isInvoicePaidConfirmed(invoice: Invoice): boolean {
    const status = invoice.status.trim().toLowerCase();
    return status === "paid" || Boolean(invoice.paidAt);
}

export function formatInvoicePlan(
    invoice: Pick<Invoice, "plan" | "fromPlan">,
    t: (key: string, values?: Record<string, string | number>) => string,
): string {
    const to = invoice.plan ? getPlanDisplayName(invoice.plan, t) : null;
    const from = invoice.fromPlan ? getPlanDisplayName(invoice.fromPlan, t) : null;

    if (from && to && from !== to) {
        return t("invoices.table.planChange", { from, to });
    }
    return to ?? "—";
}

export function getInvoiceDisplayId(invoice: Pick<Invoice, "number" | "id">): string {
    return invoice.number?.trim() || invoice.id;
}

export function formatInvoiceInterval(
    interval: string | null | undefined,
    t: (key: string) => string,
): string {
    const normalized = interval?.trim().toLowerCase();
    if (normalized === "month" || normalized === "monthly") {
        return t("invoices.details.intervalMonth");
    }
    if (normalized === "year" || normalized === "yearly" || normalized === "annual") {
        return t("invoices.details.intervalYear");
    }
    return humanizeToken(interval) || "—";
}

/* ------------------------------------------------------------------------- */
/* Payment method & subscription status                                      */
/* ------------------------------------------------------------------------- */

function formatCardBrand(brand: string): string {
    const normalized = brand.trim();
    if (!normalized) return "";
    return `${normalized.charAt(0).toUpperCase()}${normalized.slice(1).toLowerCase()}`;
}

export function getCardDisplay(
    card: SubscriptionCard | null | undefined,
    t: (key: string, values?: Record<string, string | number>) => string,
): string | null {
    if (!card) return null;
    const brand = card.brand?.trim() ?? "";
    const last4 = card.last4?.trim() ?? "";
    if (brand && last4) {
        return t("plan.paymentMethod.cardEnding", {
            brand: formatCardBrand(brand),
            last4,
        });
    }
    if (last4) {
        return t("plan.paymentMethod.cardEndingNoBrand", { last4 });
    }
    if (brand) {
        return formatCardBrand(brand);
    }
    return null;
}

export type SubscriptionTone =
    | "trial"
    | "active"
    | "warning"
    | "danger"
    | "neutral";

export interface SubscriptionPresentation {
    tone: SubscriptionTone;
    label: string;
    detail: string;
    canCancel: boolean;
    canResume: boolean;
}

function daysUntil(target: Date, now: Date): number {
    return Math.ceil((target.getTime() - now.getTime()) / 86_400_000);
}

function isFutureDate(date: Date | null, now: Date): boolean {
    return date !== null && date.getTime() > now.getTime();
}

function isFreePlanSubscription(
    subscription: BillingSubscription,
    normalizedStatus: string,
): boolean {
    const planKey = subscription.plan?.trim().toLowerCase() ?? "";
    const planName = subscription.planName?.trim().toLowerCase() ?? "";
    if (planKey === "free" || planName === "free") return true;
    return (
        normalizedStatus === "active" &&
        subscription.pricePerSeat !== null &&
        subscription.pricePerSeat <= 0
    );
}

export function getSubscriptionPresentation(
    subscription: BillingSubscription,
    options: {
        locale: string;
        currency: string | null;
        now?: Date;
        t: (key: string, values?: Record<string, string | number>) => string;
    },
): SubscriptionPresentation {
    const { locale, currency, t } = options;
    const now = options.now ?? new Date();
    const rawStatus = subscription.status?.trim() ?? "";
    const status = rawStatus.toLowerCase().replace(/\s+/g, "_");
    const cancelScheduled = subscription.cancelAtPeriodEnd;
    const trialEndsAt = parseDateValue(subscription.trialEndsAt);
    const periodEndsAt = parseDateValue(subscription.currentPeriodEnd);
    const graceEndsAt = parseDateValue(subscription.graceEndsAt);
    const effectiveEndsAt = periodEndsAt ?? trialEndsAt;
    const intervalKey =
        subscription.interval?.trim().toLowerCase() === "year"
            ? "year"
            : subscription.interval?.trim().toLowerCase() === "month"
              ? "month"
              : "other";
    const intervalLabel = t(`plan.detail.interval.${intervalKey}`);
    const cancelSentence = cancelScheduled
        ? effectiveEndsAt
            ? t("plan.detail.cancelsOn", {
                  date: formatDisplayDate(effectiveEndsAt.toISOString(), locale),
              })
            : t("plan.detail.cancelsAtPeriodEnd")
        : null;
    const freePlan = isFreePlanSubscription(subscription, status);

    if (status === "trialing" || status === "trial") {
        let trialSentence: string;
        if (trialEndsAt) {
            if (isFutureDate(trialEndsAt, now)) {
                const days = Math.max(1, daysUntil(trialEndsAt, now));
                trialSentence = t("plan.detail.trialDaysLeft", { days });
            } else {
                trialSentence = t("plan.detail.trialEndedOn", {
                    date: formatDisplayDate(trialEndsAt.toISOString(), locale),
                });
            }
        } else {
            trialSentence = t("plan.detail.trialActive");
        }

        const parts = [trialSentence];
        if (cancelScheduled && cancelSentence) {
            parts.push(cancelSentence);
        } else if (
            subscription.pricePerSeat !== null &&
            subscription.pricePerSeat > 0
        ) {
            parts.push(
                t("plan.detail.thenPrice", {
                    price: formatCurrency(
                        subscription.pricePerSeat,
                        currency,
                        locale,
                    ),
                    interval: intervalLabel,
                }),
            );
        }

        return {
            tone: cancelScheduled ? "warning" : "trial",
            label: cancelScheduled
                ? t("plan.status.scheduledCancel")
                : t("plan.status.trial"),
            detail: parts.join(" "),
            canCancel: !cancelScheduled && !freePlan,
            canResume: cancelScheduled,
        };
    }

    if (status === "active") {
        if (cancelScheduled) {
            return {
                tone: "warning",
                label: t("plan.status.scheduledCancel"),
                detail: cancelSentence ?? t("plan.detail.cancelsAtPeriodEnd"),
                canCancel: false,
                canResume: true,
            };
        }
        return {
            tone: "active",
            label: t("plan.status.active"),
            detail: periodEndsAt
                ? t("plan.detail.renewsOn", {
                      date: formatDisplayDate(
                          periodEndsAt.toISOString(),
                          locale,
                      ),
                  })
                : t("plan.detail.activeNoRenewal"),
            canCancel: !freePlan,
            canResume: false,
        };
    }

    if (status === "past_due" || status === "grace" || status === "grace_period") {
        const inGrace = isFutureDate(graceEndsAt, now);
        const graceDate = graceEndsAt
            ? formatDisplayDate(graceEndsAt.toISOString(), locale)
            : null;
        const detail = inGrace && graceDate
            ? t("plan.detail.graceUntil", { date: graceDate })
            : graceDate
              ? t("plan.detail.graceEnded", { date: graceDate })
              : t("plan.detail.pastDue");
        return {
            tone: inGrace ? "warning" : "danger",
            label:
                cancelScheduled
                    ? t("plan.status.scheduledCancel")
                    : inGrace
                      ? t("plan.status.grace")
                      : t("plan.status.pastDue"),
            detail: cancelScheduled && cancelSentence
                ? `${detail} ${cancelSentence}`
                : detail,
            canCancel: !cancelScheduled && !freePlan,
            canResume: cancelScheduled,
        };
    }

    if (status === "canceled" || status === "cancelled") {
        const stillActive = isFutureDate(effectiveEndsAt, now);
        const endDate = effectiveEndsAt
            ? formatDisplayDate(effectiveEndsAt.toISOString(), locale)
            : null;
        const detail =
            stillActive && endDate
                ? t("plan.detail.canceledEndsOn", { date: endDate })
                : endDate
                  ? t("plan.detail.canceledOn", { date: endDate })
                  : t("plan.detail.canceled");
        return {
            tone: stillActive ? "warning" : "neutral",
            label: t("plan.status.canceled"),
            detail,
            canCancel: false,
            canResume: stillActive || cancelScheduled,
        };
    }

    if (status === "unpaid") {
        const inGrace = isFutureDate(graceEndsAt, now);
        const graceDate = graceEndsAt
            ? formatDisplayDate(graceEndsAt.toISOString(), locale)
            : null;
        return {
            tone: "danger",
            label: cancelScheduled
                ? t("plan.status.scheduledCancel")
                : t("plan.status.unpaid"),
            detail:
                inGrace && graceDate
                    ? t("plan.detail.graceUntil", { date: graceDate })
                    : t("plan.detail.unpaid"),
            canCancel: !cancelScheduled,
            canResume: cancelScheduled,
        };
    }

    if (status === "paused") {
        return {
            tone: "neutral",
            label: t("plan.status.paused"),
            detail: t("plan.detail.paused"),
            canCancel: false,
            canResume: false,
        };
    }

    if (status === "incomplete") {
        return {
            tone: "warning",
            label: t("plan.status.incomplete"),
            detail: t("plan.detail.incomplete"),
            canCancel: false,
            canResume: false,
        };
    }

    if (status === "incomplete_expired" || status === "expired") {
        return {
            tone: "neutral",
            label: t("plan.status.expired"),
            detail: t("plan.detail.expired"),
            canCancel: false,
            canResume: false,
        };
    }

    if (!rawStatus) {
        return {
            tone: "neutral",
            label: t("plan.status.noStatus"),
            detail: t("plan.detail.statusUnavailable"),
            canCancel: false,
            canResume: false,
        };
    }

    const humanizedStatus = humanizeToken(rawStatus) || rawStatus;
    return {
        tone: "neutral",
        label: t("plan.status.other", { status: humanizedStatus }),
        detail: t("plan.detail.other", { status: humanizedStatus }),
        canCancel: false,
        canResume: cancelScheduled,
    };
}

/* ------------------------------------------------------------------------- */
/* Checkout helpers                                                          */
/* ------------------------------------------------------------------------- */

export function getSafeCheckoutUrl(value: string | null | undefined): string | null {
    if (!value) return null;
    try {
        const url = new URL(value);
        if (url.protocol !== "https:" && url.protocol !== "http:") return null;
        return url.toString();
    } catch {
        return null;
    }
}

export function buildBillingReturnPath(
    locale: string,
    invoiceId: string,
): string {
    const localeSegment = locale.startsWith("ar") ? "ar" : "en";
    const search = new URLSearchParams({
        checkout: "return",
        invoice: invoiceId,
    });
    return `/${localeSegment}/admin/plan-billing?${search.toString()}`;
}

/**
 * Return path for plan checkout. We cannot know the invoice id before the
 * checkout request, so a random reference is included and the invoice id is
 * remembered in sessionStorage just before leaving for the provider.
 */
export function buildBillingCheckoutReturnPath(
    locale: string,
    checkoutRef?: string,
): string {
    const localeSegment = locale.startsWith("ar") ? "ar" : "en";
    const search = new URLSearchParams({ checkout: "return" });
    if (checkoutRef) search.set("ref", checkoutRef);
    return `/${localeSegment}/admin/plan-billing?${search.toString()}`;
}

export function createCheckoutRef(): string {
    try {
        if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
            return crypto.randomUUID();
        }
    } catch {
        // Fall through to the timestamp-based reference.
    }
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

const CHECKOUT_STORAGE_PREFIX = "plan-billing:checkout:";

export function rememberCheckoutInvoice(
    checkoutRef: string,
    invoiceId: string,
): void {
    try {
        window.sessionStorage.setItem(
            `${CHECKOUT_STORAGE_PREFIX}${checkoutRef}`,
            invoiceId,
        );
    } catch {
        // Storage may be unavailable (private mode); the return banner still
        // refetches billing and invoices, it just cannot deep-link the invoice.
    }
}

export function readCheckoutInvoice(checkoutRef: string): string | null {
    try {
        const value = window.sessionStorage.getItem(
            `${CHECKOUT_STORAGE_PREFIX}${checkoutRef}`,
        );
        const trimmed = value?.trim();
        return trimmed ? trimmed : null;
    } catch {
        return null;
    }
}

export function forgetCheckoutInvoice(checkoutRef: string): void {
    try {
        window.sessionStorage.removeItem(`${CHECKOUT_STORAGE_PREFIX}${checkoutRef}`);
    } catch {
        // Ignore storage failures.
    }
}

/** Parses a user-entered seat count into the API's 1–100,000 range. */
export function parseCheckoutSeats(value: string): number | null {
    const trimmed = value.trim();
    if (!/^\d+$/.test(trimmed)) return null;
    const parsed = Number(trimmed);
    if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > 100_000) {
        return null;
    }
    return parsed;
}

export function normalizeBillingInterval(
    value: string | null | undefined,
): BillingInterval | null {
    const normalized = value?.trim().toLowerCase();
    if (normalized === "month" || normalized === "monthly") return "month";
    if (normalized === "year" || normalized === "yearly" || normalized === "annual") {
        return "year";
    }
    return null;
}

/** Format the subscription current period, or null when no dates exist. */
export function formatSubscriptionPeriod(
    subscription: BillingSubscription,
    locale: string,
): string | null {
    const start = parseDateValue(subscription.currentPeriodStart);
    const end = parseDateValue(subscription.currentPeriodEnd);
    if (!start && !end) return null;
    const startText = start ? formatDisplayDate(start.toISOString(), locale) : "—";
    const endText = end ? formatDisplayDate(end.toISOString(), locale) : "—";
    return `${startText} – ${endText}`;
}

/** Seats and price-per-seat summary derived strictly from backend values. */
export function getSubscriptionMeta(
    subscription: BillingSubscription,
    options: {
        locale: string;
        currency: string | null;
        t: (key: string, values?: Record<string, string | number>) => string;
    },
): string {
    const { locale, currency, t } = options;
    const parts: string[] = [];

    if (subscription.seats !== null && subscription.seats >= 0) {
        parts.push(
            t("plan.detail.seats", { seats: subscription.seats }),
        );
    }

    const interval = subscription.interval?.trim().toLowerCase();
    if (
        subscription.pricePerSeat !== null &&
        subscription.pricePerSeat > 0 &&
        (interval === "month" || interval === "year")
    ) {
        parts.push(
            t("plan.detail.pricePerSeat", {
                price: formatCurrency(subscription.pricePerSeat, currency, locale),
                interval: t(`plan.detail.interval.${interval}`),
            }),
        );
    }

    return parts.join(" · ");
}
