import { InvoicesCard } from "./invoices-card";
import { PlanOverview } from "./plan-overview";

/**
 * Plan & Billing page body: overview cards first, invoices below, spaced with
 * the same 24px rhythm as the shell (Figma Frame 427 gap=24).
 */
export function PlanBillingContent() {
    return (
        <div className="flex flex-col gap-6">
            <PlanOverview />
            <InvoicesCard />
        </div>
    );
}
