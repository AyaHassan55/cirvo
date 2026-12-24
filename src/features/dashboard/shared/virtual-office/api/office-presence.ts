"use server";

import {
    getOrganizationPresence as getOrganizationPresenceRequest,
    reportOrganizationPresence as reportOrganizationPresenceRequest,
} from "@/lib/auth/api-client";

import { resolveOfficeMember } from "./office-auth";
import {
    collectZodErrors,
    fail,
    mapOfficeError,
    ok,
    validationFailure,
} from "./office-errors";
import { reportOrganizationPresenceSchema } from "../schemas/office.schema";
import type {
    OfficeActionResult,
    OrganizationPresenceMember,
    PresenceReportPayload,
    ReportOrganizationPresenceInput,
} from "../types/office-api.types";

export async function getOrganizationPresenceAction(): Promise<
    OfficeActionResult<OrganizationPresenceMember[]>
> {
    const member = await resolveOfficeMember();
    if (!member.ok) {
        return fail(member.error);
    }
    // Access: organization admin or mentor. Mentors only receive their own
    // students because the backend scopes the response; never filter or
    // widen the list on the client.
    if (!member.context.canManageMeeting) {
        return fail({
            code: "FORBIDDEN",
            message: "Only admins and mentors can view organization presence.",
            status: 403,
        });
    }

    try {
        const data = await getOrganizationPresenceRequest(
            member.context.organizationId,
        );
        return ok(data);
    } catch (error) {
        return fail(
            mapOfficeError(error, "Unable to load organization presence."),
        );
    }
}

export async function reportOrganizationPresenceAction(
    input: ReportOrganizationPresenceInput,
): Promise<OfficeActionResult<PresenceReportPayload>> {
    const parsed = reportOrganizationPresenceSchema.safeParse(input);
    if (!parsed.success) {
        return validationFailure(collectZodErrors(parsed.error.issues));
    }

    // Any organization member may report browser presence.
    const member = await resolveOfficeMember();
    if (!member.ok) {
        return fail(member.error);
    }

    try {
        const data = await reportOrganizationPresenceRequest(
            member.context.organizationId,
            parsed.data,
        );
        return ok(data);
    } catch (error) {
        return fail(mapOfficeError(error, "Unable to report presence."));
    }
}
