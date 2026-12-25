"use server";

import { getOrganizationAuditLogs as getOrganizationAuditLogsRequest } from "@/lib/auth/api-client";

import {
    collectValidationErrors,
    forbiddenResult,
    getDashboardOrganizationContext,
    mapDashboardError,
    noOrganizationResult,
    validationResult,
} from "@/features/dashboard/shared/utils/action-result";
import type { DashboardActionResult } from "@/features/dashboard/shared/types/action-result";

import { auditLogFiltersSchema } from "../schemas/audit-log.schema";
import type { AuditLogFilters, AuditLogListResult } from "../types/audit-log.types";

export async function getAuditLogs(
    filters: AuditLogFilters = {},
): Promise<DashboardActionResult<AuditLogListResult>> {
    const parsed = auditLogFiltersSchema.safeParse(filters);
    if (!parsed.success) {
        return validationResult(
            collectValidationErrors(parsed.error.issues),
            "Please check the audit log filters.",
        );
    }

    try {
        const context = await getDashboardOrganizationContext();
        if (!context) return noOrganizationResult();
        if (!context.isAdmin) {
            return forbiddenResult("Only organization admins can view audit logs.");
        }
        const data = await getOrganizationAuditLogsRequest(
            context.organizationId,
            parsed.data,
        );
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapDashboardError(error, "Unable to load audit logs.", "audit-logs"),
        };
    }
}
