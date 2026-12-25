"use server";

import {
    createOrganizationReportRecipient as createOrganizationReportRecipientRequest,
    deleteOrganizationReportRecipient as deleteOrganizationReportRecipientRequest,
    getOrganizationReportDeliveries as getOrganizationReportDeliveriesRequest,
    getOrganizationReportRecipients as getOrganizationReportRecipientsRequest,
    getOrganizationReportSettings as getOrganizationReportSettingsRequest,
    updateOrganizationReportRecipient as updateOrganizationReportRecipientRequest,
    updateOrganizationReportSettings as updateOrganizationReportSettingsRequest,
} from "@/lib/auth/api-client";

import {
    collectValidationErrors,
    forbiddenResult,
    getDashboardOrganizationContext,
    mapDashboardError,
    noOrganizationResult,
    validationResult,
} from "@/features/dashboard/shared/utils/action-result";
import type { DashboardActionResult } from "@/features/dashboard/shared/types/action-result";

import {
    reportDeliveryFiltersSchema,
    reportRecipientIdSchema,
    reportRecipientPayloadSchema,
    reportSettingsPayloadSchema,
} from "../schemas/reports.schema";
import type {
    ReportDeliveryFilters,
    ReportDeliveryListResult,
    ReportRecipient,
    ReportRecipientInput,
    ReportSettings,
    ReportSettingsInput,
} from "../types";

export async function getReportSettings(): Promise<
    DashboardActionResult<ReportSettings>
> {
    try {
        const context = await getDashboardOrganizationContext();
        if (!context) return noOrganizationResult();
        if (!context.isAdmin) {
            return forbiddenResult("Only organization admins can manage reports.");
        }
        const data = await getOrganizationReportSettingsRequest(
            context.organizationId,
        );
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapDashboardError(
                error,
                "Unable to load report settings.",
                "reports",
            ),
        };
    }
}

export async function updateReportSettings(
    input: ReportSettingsInput,
): Promise<DashboardActionResult<ReportSettings>> {
    const parsed = reportSettingsPayloadSchema.safeParse(input);
    if (!parsed.success) {
        return validationResult(
            collectValidationErrors(parsed.error.issues),
            "Please check the report settings.",
        );
    }

    try {
        const context = await getDashboardOrganizationContext();
        if (!context) return noOrganizationResult();
        if (!context.isAdmin) {
            return forbiddenResult("Only organization admins can manage reports.");
        }
        const data = await updateOrganizationReportSettingsRequest(
            context.organizationId,
            parsed.data,
        );
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapDashboardError(
                error,
                "Unable to save report settings.",
                "reports",
            ),
        };
    }
}

export async function getReportRecipients(): Promise<
    DashboardActionResult<ReportRecipient[]>
> {
    try {
        const context = await getDashboardOrganizationContext();
        if (!context) return noOrganizationResult();
        if (!context.isAdmin) {
            return forbiddenResult("Only organization admins can manage reports.");
        }
        const data = await getOrganizationReportRecipientsRequest(
            context.organizationId,
        );
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapDashboardError(
                error,
                "Unable to load report recipients.",
                "reports",
            ),
        };
    }
}

export async function createReportRecipient(
    input: ReportRecipientInput,
): Promise<DashboardActionResult<ReportRecipient>> {
    const parsed = reportRecipientPayloadSchema.safeParse(input);
    if (!parsed.success) {
        return validationResult(
            collectValidationErrors(parsed.error.issues),
            "Please check the recipient details.",
        );
    }

    try {
        const context = await getDashboardOrganizationContext();
        if (!context) return noOrganizationResult();
        if (!context.isAdmin) {
            return forbiddenResult("Only organization admins can manage reports.");
        }
        const data = await createOrganizationReportRecipientRequest(
            context.organizationId,
            parsed.data,
        );
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapDashboardError(
                error,
                "Unable to add the report recipient.",
                "reports",
            ),
        };
    }
}

export async function updateReportRecipient(
    recipientId: string,
    input: ReportRecipientInput,
): Promise<DashboardActionResult<ReportRecipient>> {
    const parsedId = reportRecipientIdSchema.safeParse(recipientId);
    const parsed = reportRecipientPayloadSchema.safeParse(input);
    if (!parsedId.success || !parsed.success) {
        const errors: Record<string, string[]> = {};
        if (!parsedId.success) {
            errors.recipientId = parsedId.error.issues.map((issue) => issue.message);
        }
        if (!parsed.success) {
            Object.assign(errors, collectValidationErrors(parsed.error.issues));
        }
        return validationResult(errors, "Please check the recipient details.");
    }

    try {
        const context = await getDashboardOrganizationContext();
        if (!context) return noOrganizationResult();
        if (!context.isAdmin) {
            return forbiddenResult("Only organization admins can manage reports.");
        }
        const data = await updateOrganizationReportRecipientRequest(
            context.organizationId,
            parsedId.data,
            parsed.data,
        );
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapDashboardError(
                error,
                "Unable to update the report recipient.",
                "reports",
            ),
        };
    }
}

export async function deleteReportRecipient(
    recipientId: string,
): Promise<DashboardActionResult<void>> {
    const parsedId = reportRecipientIdSchema.safeParse(recipientId);
    if (!parsedId.success) {
        return validationResult({
            recipientId: parsedId.error.issues.map((issue) => issue.message),
        });
    }

    try {
        const context = await getDashboardOrganizationContext();
        if (!context) return noOrganizationResult();
        if (!context.isAdmin) {
            return forbiddenResult("Only organization admins can manage reports.");
        }
        await deleteOrganizationReportRecipientRequest(
            context.organizationId,
            parsedId.data,
        );
        return { success: true, data: undefined };
    } catch (error) {
        return {
            success: false,
            error: mapDashboardError(
                error,
                "Unable to delete the report recipient.",
                "reports",
            ),
        };
    }
}

export async function getReportDeliveries(
    filters: ReportDeliveryFilters = {},
): Promise<DashboardActionResult<ReportDeliveryListResult>> {
    const parsed = reportDeliveryFiltersSchema.safeParse(filters);
    if (!parsed.success) {
        return validationResult(
            collectValidationErrors(parsed.error.issues),
            "Please check the delivery filters.",
        );
    }

    try {
        const context = await getDashboardOrganizationContext();
        if (!context) return noOrganizationResult();
        if (!context.isAdmin) {
            return forbiddenResult("Only organization admins can manage reports.");
        }
        const data = await getOrganizationReportDeliveriesRequest(
            context.organizationId,
            parsed.data,
        );
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapDashboardError(
                error,
                "Unable to load report deliveries.",
                "reports",
            ),
        };
    }
}
