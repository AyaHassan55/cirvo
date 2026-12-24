"use server";

import {
    createGuestMediaToken,
    createGuestWorldToken,
    setGuestMeetingHand as setGuestMeetingHandRequest,
} from "@/lib/auth/api-client";

import { getGuestSessionAuth } from "./guest-session";
import {
    collectZodErrors,
    fail,
    mapOfficeError,
    ok,
    validationFailure,
} from "./office-errors";
import {
    guestMeetingHandSchema,
    requestGuestMediaTokenSchema,
    requestGuestWorldTokenSchema,
} from "../schemas/office.schema";
import type {
    GuestMeetingHandInput,
    GuestWorldTokenPayload,
    MediaTokenPayload,
    OfficeActionResult,
    RequestGuestMediaTokenInput,
    RequestGuestWorldTokenInput,
} from "../types/office-api.types";

function guestUnauthorized(): OfficeActionResult<never> {
    return fail({
        code: "UNAUTHORIZED",
        message: "Guest session expired.",
        status: 401,
    });
}

/**
 * Requests a guest world token. This is also the only admission-gated endpoint
 * currently documented for guests: a 403 means the host has not admitted the
 * guest yet and the UI must stay in the waiting state.
 */
export async function requestGuestWorldToken(
    input: RequestGuestWorldTokenInput,
): Promise<OfficeActionResult<GuestWorldTokenPayload>> {
    const parsed = requestGuestWorldTokenSchema.safeParse(input ?? {});
    if (!parsed.success) {
        return validationFailure(collectZodErrors(parsed.error.issues));
    }

    const session = await getGuestSessionAuth();
    if (!session.authenticated) {
        return guestUnauthorized();
    }

    try {
        const data = await createGuestWorldToken(
            { workspaceId: parsed.data.workspaceId },
            session.auth,
        );
        return ok(data);
    } catch (error) {
        return fail(
            mapOfficeError(error, "Unable to enter the office.", {
                forbiddenCode: "GUEST_NOT_ADMITTED",
            }),
        );
    }
}

export async function requestGuestMediaToken(
    input: RequestGuestMediaTokenInput,
): Promise<OfficeActionResult<MediaTokenPayload>> {
    const parsed = requestGuestMediaTokenSchema.safeParse(input);
    if (!parsed.success) {
        return validationFailure(collectZodErrors(parsed.error.issues));
    }

    const session = await getGuestSessionAuth();
    if (!session.authenticated) {
        return guestUnauthorized();
    }

    try {
        const data = await createGuestMediaToken(
            {
                workspaceId: parsed.data.workspaceId,
                roomId: parsed.data.roomId,
            },
            session.auth,
        );
        return ok(data);
    } catch (error) {
        return fail(
            mapOfficeError(error, "Unable to request the media token."),
        );
    }
}

export async function setGuestMeetingHand(
    input: GuestMeetingHandInput,
): Promise<OfficeActionResult<null>> {
    const parsed = guestMeetingHandSchema.safeParse(input);
    if (!parsed.success) {
        return validationFailure(collectZodErrors(parsed.error.issues));
    }

    const session = await getGuestSessionAuth();
    if (!session.authenticated) {
        return guestUnauthorized();
    }

    try {
        await setGuestMeetingHandRequest(
            {
                workspaceId: parsed.data.workspaceId,
                roomId: parsed.data.roomId,
                raised: parsed.data.raised,
            },
            session.auth,
        );
        return ok(null);
    } catch (error) {
        return fail(
            mapOfficeError(error, "Unable to update the hand state."),
        );
    }
}
