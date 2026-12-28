import type { SupportedLocale } from "../types";
import { CheckoutReturnBanner } from "./checkout-return-banner";
import { InvoicesCard } from "./invoices-card";
import { PlanOverview } from "./plan-overview";

export interface CheckoutReturnParams {
    invoiceId: string | null;
    checkoutRef: string | null;
}

interface PlanBillingContentProps {
    organizationId: string;
    locale: SupportedLocale;
    checkoutReturn: CheckoutReturnParams | null;
}

/**
 * Plan & Billing page body: overview cards first, invoices below, spaced with
 * the same 24px rhythm as the shell (Figma Frame 427 gap=24). Each section
 * owns its query so a failure in one does not take down the other.
 */
export function PlanBillingContent({
    organizationId,
    locale,
    checkoutReturn,
}: PlanBillingContentProps) {
    return (
        <div className="flex flex-col gap-6">
            {checkoutReturn ? (
                <CheckoutReturnBanner
                    organizationId={organizationId}
                    returnedInvoiceId={checkoutReturn.invoiceId}
                    checkoutRef={checkoutReturn.checkoutRef}
                />
            ) : null}
            <PlanOverview organizationId={organizationId} locale={locale} />
            <InvoicesCard organizationId={organizationId} locale={locale} />
        </div>
    );
}
