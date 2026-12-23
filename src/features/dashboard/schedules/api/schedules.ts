"use server";

import {
    AuthApiError,
    createOrganizationSchedule as createOrganizationScheduleRequest,
    endOrganizationSchedule as endOrganizationScheduleRequest,
    getOrganizationSchedule as getOrganizationScheduleRequest,
    getOrganizationScheduleExceptions as getOrganizationScheduleExceptionsRequest,
    getOrganizationSchedules as getOrganizationSchedulesRequest,
    updateOrganizationSchedule as updateOrganizationScheduleRequest,
} from "@/lib/auth/api-client";
import { returnToken } from "@/lib/auth/return-token";

import {
    createSchedulePayloadSchema,
    scheduleExceptionFiltersSchema,
    scheduleFiltersSchema,
    updateSchedulePayloadSchema,
} from "../schemas/schedule.schema";
import type {
    CreateScheduleInput,
    ScheduleActionError,
    ScheduleActionResult,
    ScheduleExceptionFilters,
    ScheduleExceptionListResult,
    ScheduleFilters,
    ScheduleListResult,
    ScheduleResource,
    UpdateScheduleInput,
} from "../types";

async function getOrganizationId(): Promise<string | null> {
    const user = await returnToken();
    return user?.memberships?.[0]?.organizationId ?? null;
}

function mapScheduleError(
    error: unknown,
    fallback: string,
): ScheduleActionError {
    if (error instanceof AuthApiError) {
        if (error.code === "VALIDATION") {
            return {
                code: "VALIDATION",
                message: fallback,
                errors: error.errors,
            };
        }
        if (
            error.code === "UNAUTHORIZED" ||
            error.code === "FORBIDDEN" ||
            error.code === "RATE_LIMIT" ||
            error.code === "NETWORK_ERROR" ||
            error.code === "INVALID_RESPONSE"
        ) {
            return { code: error.code, message: fallback };
        }
        if (error.status === 404) {
            return { code: "NOT_FOUND", message: fallback };
        }
    } else {
        console.error("[schedules] Unexpected API error:", error);
    }
    return { code: "SERVER_ERROR", message: fallback };
}

function validationResult(
    errors: Record<string, string[]>,
): ScheduleActionResult<never> {
    return {
        success: false,
        error: {
            code: "VALIDATION",
            message: "Please check the schedule details.",
            errors,
        },
    };
}

function collectValidationErrors(
    issues: { path: PropertyKey[]; message: string }[],
): Record<string, string[]> {
    const errors: Record<string, string[]> = {};
    for (const issue of issues) {
        const key = issue.path.map(String).join(".") || "schedule";
        (errors[key] ??= []).push(issue.message);
    }
    return errors;
}

export async function getSchedules(
    filters: ScheduleFilters,
): Promise<ScheduleActionResult<ScheduleListResult>> {
    const parsed = scheduleFiltersSchema.safeParse(filters);
    if (!parsed.success) {
        return validationResult(collectValidationErrors(parsed.error.issues));
    }

    try {
        const organizationId = await getOrganizationId();
        if (!organizationId) {
            return {
                success: false,
                error: {
                    code: "NO_ORGANIZATION",
                    message: "No organization is linked to this account.",
                },
            };
        }
        const data = await getOrganizationSchedulesRequest(
            organizationId,
            parsed.data,
        );
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapScheduleError(error, "Unable to load schedules."),
        };
    }
}

export async function getScheduleExceptions(
    filters: ScheduleExceptionFilters,
): Promise<ScheduleActionResult<ScheduleExceptionListResult>> {
    const parsed = scheduleExceptionFiltersSchema.safeParse(filters);
    if (!parsed.success) {
        return validationResult(collectValidationErrors(parsed.error.issues));
    }

    try {
        const organizationId = await getOrganizationId();
        if (!organizationId) {
            return {
                success: false,
                error: {
                    code: "NO_ORGANIZATION",
                    message: "No organization is linked to this account.",
                },
            };
        }
        const data = await getOrganizationScheduleExceptionsRequest(
            organizationId,
            parsed.data,
        );
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapScheduleError(
                error,
                "Unable to load schedule exceptions.",
            ),
        };
    }
}

export async function getSchedule(
    scheduleId: string,
): Promise<ScheduleActionResult<ScheduleResource>> {
    if (!scheduleId.trim()) {
        return validationResult({ scheduleId: ["Schedule ID is required."] });
    }
    try {
        const organizationId = await getOrganizationId();
        if (!organizationId) {
            return {
                success: false,
                error: {
                    code: "NO_ORGANIZATION",
                    message: "No organization is linked to this account.",
                },
            };
        }
        const data = await getOrganizationScheduleRequest(
            organizationId,
            scheduleId,
        );
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapScheduleError(error, "Unable to load this schedule."),
        };
    }
}

export async function createSchedule(
    input: CreateScheduleInput,
): Promise<ScheduleActionResult<ScheduleResource>> {
    const parsed = createSchedulePayloadSchema.safeParse(input);
    if (!parsed.success) {
        return validationResult(collectValidationErrors(parsed.error.issues));
    }
    try {
        const organizationId = await getOrganizationId();
        if (!organizationId) {
            return {
                success: false,
                error: {
                    code: "NO_ORGANIZATION",
                    message: "No organization is linked to this account.",
                },
            };
        }
        const data = await createOrganizationScheduleRequest(
            organizationId,
            parsed.data,
        );
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapScheduleError(error, "Unable to create the schedule."),
        };
    }
}

export async function updateSchedule(
    scheduleId: string,
    input: UpdateScheduleInput,
): Promise<ScheduleActionResult<ScheduleResource>> {
    if (!scheduleId.trim()) {
        return validationResult({ scheduleId: ["Schedule ID is required."] });
    }
    const parsed = updateSchedulePayloadSchema.safeParse(input);
    if (!parsed.success) {
        return validationResult(collectValidationErrors(parsed.error.issues));
    }
    if (Object.keys(parsed.data).length === 0) {
        return validationResult({ schedule: ["No schedule changes were provided."] });
    }
    try {
        const organizationId = await getOrganizationId();
        if (!organizationId) {
            return {
                success: false,
                error: {
                    code: "NO_ORGANIZATION",
                    message: "No organization is linked to this account.",
                },
            };
        }
        const data = await updateOrganizationScheduleRequest(
            organizationId,
            scheduleId,
            parsed.data,
        );
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapScheduleError(error, "Unable to update the schedule."),
        };
    }
}

export async function endSchedule(
    scheduleId: string,
): Promise<ScheduleActionResult<void>> {
    if (!scheduleId.trim()) {
        return validationResult({ scheduleId: ["Schedule ID is required."] });
    }

    try {
        const organizationId = await getOrganizationId();
        if (!organizationId) {
            return {
                success: false,
                error: {
                    code: "NO_ORGANIZATION",
                    message: "No organization is linked to this account.",
                },
            };
        }

        await endOrganizationScheduleRequest(organizationId, scheduleId);
        return { success: true, data: undefined };
    } catch (error) {
        return {
            success: false,
            error: mapScheduleError(error, "Unable to end the schedule."),
        };
    }
}
