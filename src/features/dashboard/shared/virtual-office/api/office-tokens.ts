"use server";

import {
    createOrganizationWorkspaceMediaToken,
    createOrganizationWorkspaceWorldToken,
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
    requestMediaTokenSchema,
    requestWorldTokenSchema,
} from "../schemas/office.schema";
import type {
    MediaTokenPayload,
    OfficeActionResult,
    RequestMediaTokenInput,
    RequestWorldTokenInput,
    WorldTokenPayload,
} from "../types/office-api.types";

export async function requestMemberWorldToken(
    input: RequestWorldTokenInput,
): Promise<OfficeActionResult<WorldTokenPayload>> {
    const parsed = requestWorldTokenSchema.safeParse(input);
    if (!parsed.success) {
        return validationFailure(collectZodErrors(parsed.error.issues));
    }

    const member = await resolveOfficeMember();
    if (!member.ok) {
        return fail(member.error);
    }

    try {
        const data = await createOrganizationWorkspaceWorldToken(
            member.context.organizationId,
            parsed.data.workspaceId,
        );
        return ok(data);
    } catch (error) {
        return fail(
            mapOfficeError(error, "Unable to request the office world token."),
        );
    }
}

export async function requestMemberMediaToken(
    input: RequestMediaTokenInput,
): Promise<OfficeActionResult<MediaTokenPayload>> {
    const parsed = requestMediaTokenSchema.safeParse(input);
    if (!parsed.success) {
        return validationFailure(collectZodErrors(parsed.error.issues));
    }

    const member = await resolveOfficeMember();
    if (!member.ok) {
        return fail(member.error);
    }

    try {
        const data = await createOrganizationWorkspaceMediaToken(
            member.context.organizationId,
            parsed.data.workspaceId,
            { roomId: parsed.data.roomId },
        );
        return ok(data);
    } catch (error) {
        return fail(
            mapOfficeError(error, "Unable to request the media token."),
        );
    }
}
