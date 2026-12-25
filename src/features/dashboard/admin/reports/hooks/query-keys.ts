import type { ReportDeliveryFilters } from "../types";

export const reportsKeys = {
    all: ["reports"] as const,
    forOrganization: (organizationId: string) =>
        [...reportsKeys.all, organizationId] as const,
    settings: (organizationId: string) =>
        [...reportsKeys.forOrganization(organizationId), "settings"] as const,
    recipients: (organizationId: string) =>
        [...reportsKeys.forOrganization(organizationId), "recipients"] as const,
    deliveries: (
        organizationId: string,
        filters: ReportDeliveryFilters,
    ) =>
        [
            ...reportsKeys.forOrganization(organizationId),
            "deliveries",
            filters.kind ?? "",
            filters.status ?? "",
        ] as const,
    updateSettings: (organizationId: string) =>
        [...reportsKeys.forOrganization(organizationId), "update-settings"] as const,
    createRecipient: (organizationId: string) =>
        [...reportsKeys.forOrganization(organizationId), "create-recipient"] as const,
    updateRecipient: (organizationId: string, recipientId: string) =>
        [
            ...reportsKeys.forOrganization(organizationId),
            "update-recipient",
            recipientId,
        ] as const,
    deleteRecipient: (organizationId: string, recipientId: string) =>
        [
            ...reportsKeys.forOrganization(organizationId),
            "delete-recipient",
            recipientId,
        ] as const,
};
