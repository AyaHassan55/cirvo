"use server";

import {
    getOrganizationNotifications,
    markOrganizationNotificationsRead,
} from "./api";

import {
    collectValidationErrors,
    getDashboardOrganizationContext,
    mapDashboardError,
    noOrganizationResult,
    validationResult,
} from "@/features/dashboard/shared/utils/action-result";
import type { DashboardActionResult } from "@/features/dashboard/shared/types/action-result";

import { markNotificationsReadPayloadSchema } from "../schemas/notification.schema";
import type {
    MarkNotificationsReadPayload,
    NotificationsResult,
} from "../types";

export async function getNotifications(): Promise<
    DashboardActionResult<NotificationsResult>
> {
    try {
        const context = await getDashboardOrganizationContext();
        if (!context) return noOrganizationResult();
        const data = await getOrganizationNotifications(
            context.organizationId,
        );
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapDashboardError(
                error,
                "Unable to load notifications.",
                "notifications",
            ),
        };
    }
}

export async function markNotificationsRead(
    input: MarkNotificationsReadPayload = {},
): Promise<DashboardActionResult<null>> {
    const parsed = markNotificationsReadPayloadSchema.safeParse(input);
    if (!parsed.success) {
        return validationResult(
            collectValidationErrors(parsed.error.issues),
            "Please check the notification details.",
        );
    }

    try {
        const context = await getDashboardOrganizationContext();
        if (!context) return noOrganizationResult();
        await markOrganizationNotificationsRead(
            context.organizationId,
            parsed.data,
        );
        return { success: true, data: null };
    } catch (error) {
        return {
            success: false,
            error: mapDashboardError(
                error,
                "Unable to mark notifications as read.",
                "notifications",
            ),
        };
    }
}
