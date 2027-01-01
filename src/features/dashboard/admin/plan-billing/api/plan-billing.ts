"use server";

import {
    cancelOrganizationBilling as cancelOrganizationBillingRequest,
    createOrganizationBillingCheckout as createOrganizationBillingCheckoutRequest,
    getOrganizationBilling as getOrganizationBillingRequest,
    getOrganizationBillingInvoice as getOrganizationBillingInvoiceRequest,
    getOrganizationBillingInvoicePdf as getOrganizationBillingInvoicePdfRequest,
    getOrganizationBillingInvoices as getOrganizationBillingInvoicesRequest,
    getPlans as getPlansRequest,
    payOrganizationBillingInvoice as payOrganizationBillingInvoiceRequest,
    resumeOrganizationBilling as resumeOrganizationBillingRequest,
} from "@/lib/auth/api-client";
import {
    collectValidationErrors,
    forbiddenResult,
    getDashboardOrganizationContext,
    mapDashboardError,
    noOrganizationResult,
    validationResult,
} from "@/features/dashboard/shared/utils/action-result";

import {
    checkoutBillingPayloadSchema,
    invoiceIdSchema,
    invoicesQuerySchema,
    payInvoicePayloadSchema,
    plansLocaleSchema,
} from "../schemas/plan-billing.schema";
import type {
    BillingActionResult,
    BillingCheckoutResult,
    BillingSubscription,
    BillingSummary,
    CheckoutBillingInput,
    Invoice,
    InvoicePdfResult,
    InvoicesListResult,
    PayInvoiceInput,
    PublicPlansResult,
    SupportedLocale,
} from "../types";

const FORBIDDEN_MESSAGE = "Only organization admins can manage billing.";

/**
 * GET /orgs/{organization}/billing. The organization is always resolved from
 * the verified server session, never accepted from the browser.
 */
export async function getBillingSummary(): Promise<
    BillingActionResult<BillingSummary>
> {
    try {
        const context = await getDashboardOrganizationContext();
        if (!context) return noOrganizationResult();
        if (!context.isAdmin) return forbiddenResult(FORBIDDEN_MESSAGE);

        const data = await getOrganizationBillingRequest(context.organizationId);
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapDashboardError(
                error,
                "Unable to load billing information.",
                "plan-billing",
            ),
        };
    }
}

/**
 * GET /plans?locale= — active plans for the customer-facing comparison.
 * This intentionally uses the public customer plans endpoint, not /platform/plans.
 */
export async function getAvailablePlans(
    locale: string,
): Promise<BillingActionResult<PublicPlansResult>> {
    const parsed = plansLocaleSchema.safeParse(locale);
    if (!parsed.success) {
        return validationResult(
            collectValidationErrors(parsed.error.issues),
            "Please check the requested locale.",
        );
    }

    try {
        const context = await getDashboardOrganizationContext();
        if (!context) return noOrganizationResult();
        if (!context.isAdmin) return forbiddenResult(FORBIDDEN_MESSAGE);

        const data = await getPlansRequest(parsed.data as SupportedLocale);
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapDashboardError(
                error,
                "Unable to load available plans.",
                "plan-billing",
            ),
        };
    }
}

/**
 * POST /orgs/{organization}/billing/checkout. Returns the provider checkout
 * URL exactly as the backend supplied it.
 */
export async function startPlanCheckout(
    input: CheckoutBillingInput,
): Promise<BillingActionResult<BillingCheckoutResult>> {
    const parsed = checkoutBillingPayloadSchema.safeParse(input);
    if (!parsed.success) {
        return validationResult(
            collectValidationErrors(parsed.error.issues),
            "Please check the plan details.",
        );
    }

    try {
        const context = await getDashboardOrganizationContext();
        if (!context) return noOrganizationResult();
        if (!context.isAdmin) return forbiddenResult(FORBIDDEN_MESSAGE);

        const data = await createOrganizationBillingCheckoutRequest(
            context.organizationId,
            {
                plan: parsed.data.plan,
                interval: parsed.data.interval,
                seats: parsed.data.seats,
                return_path: parsed.data.returnPath,
            },
        );
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapDashboardError(
                error,
                "Unable to start checkout.",
                "plan-billing",
            ),
        };
    }
}

/** POST /orgs/{organization}/billing/cancel — stop renewing. */
export async function cancelSubscription(): Promise<
    BillingActionResult<BillingSubscription | null>
> {
    try {
        const context = await getDashboardOrganizationContext();
        if (!context) return noOrganizationResult();
        if (!context.isAdmin) return forbiddenResult(FORBIDDEN_MESSAGE);

        const data = await cancelOrganizationBillingRequest(
            context.organizationId,
        );
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapDashboardError(
                error,
                "Unable to cancel the renewal.",
                "plan-billing",
            ),
        };
    }
}

/** POST /orgs/{organization}/billing/resume — undo a cancellation. */
export async function resumeSubscription(): Promise<
    BillingActionResult<BillingSubscription | null>
> {
    try {
        const context = await getDashboardOrganizationContext();
        if (!context) return noOrganizationResult();
        if (!context.isAdmin) return forbiddenResult(FORBIDDEN_MESSAGE);

        const data = await resumeOrganizationBillingRequest(
            context.organizationId,
        );
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapDashboardError(
                error,
                "Unable to resume the subscription.",
                "plan-billing",
            ),
        };
    }
}

/** GET /orgs/{organization}/billing/invoices?page= — invoices, newest first. */
export async function getInvoices(
    page = 1,
): Promise<BillingActionResult<InvoicesListResult>> {
    const parsed = invoicesQuerySchema.safeParse({ page });
    if (!parsed.success) {
        return validationResult(
            collectValidationErrors(parsed.error.issues),
            "Please check the requested page.",
        );
    }

    try {
        const context = await getDashboardOrganizationContext();
        if (!context) return noOrganizationResult();
        if (!context.isAdmin) return forbiddenResult(FORBIDDEN_MESSAGE);

        const data = await getOrganizationBillingInvoicesRequest(
            context.organizationId,
            { page: parsed.data.page },
        );
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapDashboardError(
                error,
                "Unable to load invoices.",
                "plan-billing",
            ),
        };
    }
}

/** GET /orgs/{organization}/billing/invoices/{invoice}. */
export async function getInvoice(
    invoiceId: string,
): Promise<BillingActionResult<Invoice>> {
    const parsed = invoiceIdSchema.safeParse(invoiceId);
    if (!parsed.success) {
        return validationResult(
            collectValidationErrors(parsed.error.issues),
            "Please check the invoice id.",
        );
    }

    try {
        const context = await getDashboardOrganizationContext();
        if (!context) return noOrganizationResult();
        if (!context.isAdmin) return forbiddenResult(FORBIDDEN_MESSAGE);

        const data = await getOrganizationBillingInvoiceRequest(
            context.organizationId,
            parsed.data,
        );
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapDashboardError(
                error,
                "Unable to load the invoice.",
                "plan-billing",
            ),
        };
    }
}

/** GET /orgs/{organization}/billing/invoices/{invoice}/pdf. */
export async function downloadInvoicePdf(
    invoiceId: string,
): Promise<BillingActionResult<InvoicePdfResult>> {
    const parsed = invoiceIdSchema.safeParse(invoiceId);
    if (!parsed.success) {
        return validationResult(
            collectValidationErrors(parsed.error.issues),
            "Please check the invoice id.",
        );
    }

    try {
        const context = await getDashboardOrganizationContext();
        if (!context) return noOrganizationResult();
        if (!context.isAdmin) return forbiddenResult(FORBIDDEN_MESSAGE);

        const data = await getOrganizationBillingInvoicePdfRequest(
            context.organizationId,
            parsed.data,
        );
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapDashboardError(
                error,
                "Unable to download the invoice PDF.",
                "plan-billing",
            ),
        };
    }
}

/**
 * POST /orgs/{organization}/billing/invoices/{invoice}/pay. Returns the
 * provider checkout URL exactly as the backend supplied it.
 */
export async function payInvoice(
    input: PayInvoiceInput,
): Promise<BillingActionResult<BillingCheckoutResult>> {
    const parsed = payInvoicePayloadSchema.safeParse(input);
    if (!parsed.success) {
        return validationResult(
            collectValidationErrors(parsed.error.issues),
            "Please check the invoice details.",
        );
    }

    try {
        const context = await getDashboardOrganizationContext();
        if (!context) return noOrganizationResult();
        if (!context.isAdmin) return forbiddenResult(FORBIDDEN_MESSAGE);

        const data = await payOrganizationBillingInvoiceRequest(
            context.organizationId,
            parsed.data.invoiceId,
            { return_path: parsed.data.returnPath },
        );
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapDashboardError(
                error,
                "Unable to start the invoice payment.",
                "plan-billing",
            ),
        };
    }
}
