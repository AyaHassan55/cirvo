/**
 * Centralized TanStack Query keys for Plan & Billing. Organization id is part
 * of every organization-scoped key so cached billing data cannot leak across
 * organization switches; invoice pages each get their own key.
 */
export const planBillingKeys = {
    all: ["plan-billing"] as const,
    billing: (organizationId: string) =>
        [...planBillingKeys.all, "billing", organizationId] as const,
    plans: (locale: string) =>
        [...planBillingKeys.all, "plans", locale] as const,
    invoicesRoot: (organizationId: string) =>
        [...planBillingKeys.all, "invoices", organizationId] as const,
    invoiceList: (organizationId: string, page: number) =>
        [...planBillingKeys.invoicesRoot(organizationId), "list", page] as const,
    invoiceDetail: (organizationId: string, invoiceId: string) =>
        [
            ...planBillingKeys.invoicesRoot(organizationId),
            "detail",
            invoiceId,
        ] as const,
} as const;
