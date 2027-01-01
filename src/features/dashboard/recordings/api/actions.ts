"use server";

import {
    connectOrganizationCalendar,
    connectOrganizationDrive,
    deleteOrganizationRecording,
    getOrganizationCalendarStatus,
    getOrganizationDriveStatus,
    getOrganizationRecordings,
    getOrganizationRecording,
    retryOrganizationRecording,
    startOrganizationRecording,
    stopOrganizationRecording,
    disconnectOrganizationCalendar,
    disconnectOrganizationDrive,
} from "./api";

import {
    collectValidationErrors,
    getDashboardOrganizationContext,
    mapDashboardError,
    noOrganizationResult,
    validationResult,
    forbiddenResult,
} from "@/features/dashboard/shared/utils/action-result";
import type { DashboardActionResult } from "@/features/dashboard/shared/types/action-result";

import {
    driveConnectPayloadSchema,
    calendarConnectPayloadSchema,
    recordingsQuerySchema,
    startRecordingInputSchema,
} from "../schemas/recording.schema";
import type {
    DriveConnectInput,
    CalendarConnectInput,
    RecordingsQueryParams,
    StartRecordingInput,
} from "../types";
import type {
    RecordingsListResult,
    RecordingResource,
    DriveStatus,
    CalendarStatus,
    ConnectIntegrationResult,
} from "../types";

// ---------------------------------------------------------------------------
// Recording queries
// ---------------------------------------------------------------------------

export async function getRecordings(
    query: RecordingsQueryParams = {},
): Promise<DashboardActionResult<RecordingsListResult>> {
    try {
        const context = await getDashboardOrganizationContext();
        if (!context) return noOrganizationResult();

        const parsed = recordingsQuerySchema.safeParse(query);
        if (!parsed.success) {
            return validationResult(
                collectValidationErrors(parsed.error.issues),
                "Please check the recording filters.",
            );
        }

        const data = await getOrganizationRecordings(
            context.organizationId,
            parsed.data,
        );
        return {
            success: true,
            data: { ...data, permissions: { isAdmin: context.isAdmin } },
        };
    } catch (error) {
        return {
            success: false,
            error: mapDashboardError(
                error,
                "Unable to load recordings.",
                "recordings",
            ),
        };
    }
}

export async function getRecording(
    recordingId: string,
): Promise<DashboardActionResult<RecordingResource>> {
    try {
        const context = await getDashboardOrganizationContext();
        if (!context) return noOrganizationResult();

        const data = await getOrganizationRecording(
            context.organizationId,
            recordingId,
        );
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapDashboardError(
                error,
                "Unable to load the recording.",
                "recordings",
            ),
        };
    }
}

// ---------------------------------------------------------------------------
// Recording mutations
// ---------------------------------------------------------------------------

export async function startRecording(
    input: StartRecordingInput,
): Promise<DashboardActionResult<RecordingResource>> {
    const parsed = startRecordingInputSchema.safeParse(input);
    if (!parsed.success) {
        return validationResult(
            collectValidationErrors(parsed.error.issues),
            "Please check the recording details.",
        );
    }

    try {
        const context = await getDashboardOrganizationContext();
        if (!context) return noOrganizationResult();

        const data = await startOrganizationRecording(
            context.organizationId,
            parsed.data,
        );
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapDashboardError(
                error,
                "Unable to start the recording.",
                "recordings",
            ),
        };
    }
}

export async function stopRecording(
    recordingId: string,
): Promise<DashboardActionResult<RecordingResource | null>> {
    try {
        const context = await getDashboardOrganizationContext();
        if (!context) return noOrganizationResult();

        const data = await stopOrganizationRecording(
            context.organizationId,
            recordingId,
        );
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapDashboardError(
                error,
                "Unable to stop the recording.",
                "recordings",
            ),
        };
    }
}

export async function retryRecording(
    recordingId: string,
): Promise<DashboardActionResult<RecordingResource | null>> {
    try {
        const context = await getDashboardOrganizationContext();
        if (!context) return noOrganizationResult();

        const data = await retryOrganizationRecording(
            context.organizationId,
            recordingId,
        );
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapDashboardError(
                error,
                "Unable to retry the recording upload.",
                "recordings",
            ),
        };
    }
}

export async function deleteRecording(
    recordingId: string,
): Promise<DashboardActionResult<void>> {
    try {
        const context = await getDashboardOrganizationContext();
        if (!context) return noOrganizationResult();

        if (!context.isAdmin) {
            return forbiddenResult("Only administrators can delete recordings.");
        }

        await deleteOrganizationRecording(context.organizationId, recordingId);
        return { success: true, data: undefined };
    } catch (error) {
        return {
            success: false,
            error: mapDashboardError(
                error,
                "Unable to delete the recording.",
                "recordings",
            ),
        };
    }
}

// ---------------------------------------------------------------------------
// Google Drive integration
// ---------------------------------------------------------------------------

export async function getDriveStatus(): Promise<DashboardActionResult<DriveStatus>> {
    try {
        const context = await getDashboardOrganizationContext();
        if (!context) return noOrganizationResult();

        const data = await getOrganizationDriveStatus(context.organizationId);
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapDashboardError(
                error,
                "Unable to load Google Drive connection status.",
                "recordings",
            ),
        };
    }
}

export async function connectDrive(
    input: DriveConnectInput,
): Promise<DashboardActionResult<ConnectIntegrationResult>> {
    const parsed = driveConnectPayloadSchema.safeParse(input);
    if (!parsed.success) {
        return validationResult(
            collectValidationErrors(parsed.error.issues),
            "Please check the folder name.",
        );
    }

    try {
        const context = await getDashboardOrganizationContext();
        if (!context) return noOrganizationResult();

        if (!context.isAdmin) {
            return forbiddenResult(
                "Only administrators can connect Google Drive.",
            );
        }

        const data = await connectOrganizationDrive(
            context.organizationId,
            parsed.data,
        );
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapDashboardError(
                error,
                "Unable to connect Google Drive.",
                "recordings",
            ),
        };
    }
}

export async function disconnectDrive(): Promise<DashboardActionResult<void>> {
    try {
        const context = await getDashboardOrganizationContext();
        if (!context) return noOrganizationResult();

        if (!context.isAdmin) {
            return forbiddenResult(
                "Only administrators can disconnect Google Drive.",
            );
        }

        await disconnectOrganizationDrive(context.organizationId);
        return { success: true, data: undefined };
    } catch (error) {
        return {
            success: false,
            error: mapDashboardError(
                error,
                "Unable to disconnect Google Drive.",
                "recordings",
            ),
        };
    }
}

// ---------------------------------------------------------------------------
// Google Calendar integration
// ---------------------------------------------------------------------------

export async function getCalendarStatus(): Promise<DashboardActionResult<CalendarStatus>> {
    try {
        const context = await getDashboardOrganizationContext();
        if (!context) return noOrganizationResult();

        const data = await getOrganizationCalendarStatus(context.organizationId);
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapDashboardError(
                error,
                "Unable to load Google Calendar connection status.",
                "recordings",
            ),
        };
    }
}

export async function connectCalendar(
    input: CalendarConnectInput,
): Promise<DashboardActionResult<ConnectIntegrationResult>> {
    const parsed = calendarConnectPayloadSchema.safeParse(input);
    if (!parsed.success) {
        return validationResult(
            collectValidationErrors(parsed.error.issues),
            "Please check the return path.",
        );
    }

    try {
        const context = await getDashboardOrganizationContext();
        if (!context) return noOrganizationResult();

        const data = await connectOrganizationCalendar(
            context.organizationId,
            parsed.data,
        );
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapDashboardError(
                error,
                "Unable to connect Google Calendar.",
                "recordings",
            ),
        };
    }
}

export async function disconnectCalendar(): Promise<DashboardActionResult<void>> {
    try {
        const context = await getDashboardOrganizationContext();
        if (!context) return noOrganizationResult();

        await disconnectOrganizationCalendar(context.organizationId);
        return { success: true, data: undefined };
    } catch (error) {
        return {
            success: false,
            error: mapDashboardError(
                error,
                "Unable to disconnect Google Calendar.",
                "recordings",
            ),
        };
    }
}
