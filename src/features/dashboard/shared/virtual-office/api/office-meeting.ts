"use server";

import {
    lowerOrganizationWorkspaceRoomMeetingHands,
    muteOrganizationWorkspaceRoomMeeting,
    updateOrganizationWorkspaceRoomMeetingScreenShare,
} from "@/lib/auth/api-client";

import { resolveOfficeMember } from "./office-auth";
import {
    collectZodErrors,
    fail,
    mapOfficeError,
    ok,
    validationFailure,
} from "./office-errors";
import {
    lowerMeetingHandsSchema,
    muteMeetingParticipantSchema,
    setMeetingScreenShareSchema,
} from "../schemas/office.schema";
import type {
    LowerMeetingHandsInput,
    MeetingMutePayload,
    MuteMeetingParticipantInput,
    OfficeActionError,
    OfficeActionResult,
    SetMeetingScreenShareInput,
} from "../types/office-api.types";

async function resolveMeetingHost(): Promise<
    | { ok: true; organizationId: string }
    | { ok: false; error: OfficeActionError }
> {
    const member = await resolveOfficeMember();
    if (!member.ok) {
        return { ok: false, error: member.error };
    }
    if (!member.context.canManageMeeting) {
        return {
            ok: false,
            error: {
                code: "FORBIDDEN",
                message: "Only admins and mentors can manage the meeting.",
                status: 403,
            },
        };
    }
    return { ok: true, organizationId: member.context.organizationId };
}

export async function muteMeetingParticipant(
    input: MuteMeetingParticipantInput,
): Promise<OfficeActionResult<MeetingMutePayload>> {
    const parsed = muteMeetingParticipantSchema.safeParse(input);
    if (!parsed.success) {
        return validationFailure(collectZodErrors(parsed.error.issues));
    }

    const host = await resolveMeetingHost();
    if (!host.ok) {
        return fail(host.error);
    }

    try {
        const data = await muteOrganizationWorkspaceRoomMeeting(
            host.organizationId,
            parsed.data.workspaceId,
            parsed.data.roomId,
            {
                identity: parsed.data.identity ?? undefined,
                muted: parsed.data.muted,
            },
        );
        return ok(data);
    } catch (error) {
        return fail(mapOfficeError(error, "Unable to update meeting audio."));
    }
}

export async function setMeetingScreenShare(
    input: SetMeetingScreenShareInput,
): Promise<OfficeActionResult<MeetingMutePayload>> {
    const parsed = setMeetingScreenShareSchema.safeParse(input);
    if (!parsed.success) {
        return validationFailure(collectZodErrors(parsed.error.issues));
    }

    const host = await resolveMeetingHost();
    if (!host.ok) {
        return fail(host.error);
    }

    try {
        const data = await updateOrganizationWorkspaceRoomMeetingScreenShare(
            host.organizationId,
            parsed.data.workspaceId,
            parsed.data.roomId,
            {
                identity: parsed.data.identity ?? undefined,
                allowed: parsed.data.allowed,
            },
        );
        return ok(data);
    } catch (error) {
        return fail(
            mapOfficeError(error, "Unable to update screen sharing."),
        );
    }
}

export async function lowerMeetingHands(
    input: LowerMeetingHandsInput,
): Promise<OfficeActionResult<void>> {
    const parsed = lowerMeetingHandsSchema.safeParse(input);
    if (!parsed.success) {
        return validationFailure(collectZodErrors(parsed.error.issues));
    }

    const host = await resolveMeetingHost();
    if (!host.ok) {
        return fail(host.error);
    }

    try {
        // The endpoint responds 204 No Content; there is no body to return.
        await lowerOrganizationWorkspaceRoomMeetingHands(
            host.organizationId,
            parsed.data.workspaceId,
            parsed.data.roomId,
            {
                identity: parsed.data.identity ?? undefined,
            },
        );
        return ok(undefined);
    } catch (error) {
        return fail(mapOfficeError(error, "Unable to lower raised hands."));
    }
}
