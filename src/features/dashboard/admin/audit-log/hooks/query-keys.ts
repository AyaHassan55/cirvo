import type { AuditLogFilters } from "../types/audit-log.types";

export const auditLogKeys = {
    all: ["audit-logs"] as const,
    forOrganization: (organizationId: string) =>
        [...auditLogKeys.all, organizationId] as const,
    list: (organizationId: string, filters: AuditLogFilters) =>
        [
            ...auditLogKeys.forOrganization(organizationId),
            "list",
            filters.action ?? "",
            filters.targetType ?? "",
            filters.targetId ?? "",
            filters.actorUserId ?? "",
            filters.from ?? "",
            filters.to ?? "",
        ] as const,
};
