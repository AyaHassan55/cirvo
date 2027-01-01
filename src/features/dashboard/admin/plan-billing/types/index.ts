import type {
    DashboardActionError,
    DashboardActionResult,
} from "@/features/dashboard/shared/types/action-result";

export type BillingErrorCode = DashboardActionError["code"];
export type BillingActionError = DashboardActionError;
export type BillingActionResult<T> = DashboardActionResult<T>;

export type BillingInterval = "month" | "year";
export type CheckoutPlanKey = "academy" | "institution";
export type SupportedLocale = "en" | "ar";

/** Payment card summary returned by the backend (never a full card number). */
export interface SubscriptionCard {
    brand: string | null;
    last4: string | null;
}

/** Subscription state from GET /orgs/{organization}/billing. */
export interface BillingSubscription {
    plan: string | null;
    planName: string | null;
    status: string | null;
    interval: string | null;
    seats: number | null;
    trialEndsAt: string | null;
    currentPeriodStart: string | null;
    currentPeriodEnd: string | null;
    graceEndsAt: string | null;
    cancelAtPeriodEnd: boolean;
    pricePerSeat: number | null;
    card: SubscriptionCard | null;
}

/**
 * One usage counter from `/billing`. `limit: null` means the backend reports
 * no finite limit (for example `0` or a non-positive value) — i.e. unlimited.
 * `used: null` means the backend did not return a usable counter.
 */
export interface UsageAmount {
    used: number | null;
    limit: number | null;
}

export type UsageMetricId =
    | "seats"
    | "workspaces"
    | "rooms"
    | "storageBytes"
    | "guestMinutes";

export interface BillingUsage {
    seats: UsageAmount;
    workspaces: UsageAmount;
    rooms: UsageAmount;
    storageBytes: UsageAmount;
    guestMinutes: UsageAmount;
}

export interface PlanLimits {
    seats: number | null;
    workspaces: number | null;
    rooms: number | null;
    storageGb: number | null;
    guestMinutes: number | null;
}

export interface PlanPricePerSeat {
    month: number | null;
    year: number | null;
}

/** Plan entry embedded in the billing overview response. */
export interface BillingPlan {
    key: string;
    name: string;
    pricePerSeat: PlanPricePerSeat;
    limits: PlanLimits;
    features: string[];
}

/** Billing overview from GET /orgs/{organization}/billing. */
export interface BillingSummary {
    subscription: BillingSubscription | null;
    usage: BillingUsage;
    plans: BillingPlan[];
    currency: string | null;
    yearlyMonths: number | null;
    paymentsEnabled: boolean | null;
}

export interface PublicPlanCta {
    label: string;
    to: string;
}

/** Active plan from GET /plans (public pricing plans endpoint). */
export interface PublicPlan {
    key: string;
    name: string;
    blurb: string | null;
    badge: string | null;
    highlights: string[];
    cta: PublicPlanCta | null;
    pricePerSeat: PlanPricePerSeat;
    limits: PlanLimits;
    features: string[];
    free: boolean;
    trial: boolean;
}

export interface PublicPlansResult {
    plans: PublicPlan[];
    currency: string | null;
    yearlyMonths: number | null;
    trialDays: number | null;
}

/**
 * Invoice resource returned by the billing invoice endpoints. Status and kind
 * values are backend-driven strings, so they are handled defensively in the UI.
 */
export interface Invoice {
    id: string;
    number: string | null;
    kind: string | null;
    status: string;
    plan: string | null;
    fromPlan: string | null;
    interval: string | null;
    seats: number | null;
    subtotal: number | null;
    credit: number | null;
    amount: number | null;
    currency: string | null;
    periodStart: string | null;
    periodEnd: string | null;
    dueAt: string | null;
    paidAt: string | null;
    payable: boolean;
    lastError: string | null;
    createdAt: string | null;
}

export interface InvoicesPaginationMeta {
    currentPage: number;
    from: number | null;
    lastPage: number;
    perPage: number | null;
    to: number | null;
    total: number;
}

export interface InvoicesListResult {
    invoices: Invoice[];
    meta: InvoicesPaginationMeta;
}

export interface BillingCheckoutResult {
    checkoutUrl: string;
    invoice: Invoice;
}

export interface InvoicePdfResult {
    base64: string;
    filename: string;
    contentType: string;
}

export interface CheckoutBillingInput {
    plan: CheckoutPlanKey;
    interval: BillingInterval;
    seats: number;
    returnPath?: string;
}

export interface PayInvoiceInput {
    invoiceId: string;
    returnPath?: string;
}
