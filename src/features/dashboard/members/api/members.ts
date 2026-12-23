"use server";

import {
    AuthApiError,
    createOrganizationMember as createOrganizationMemberRequest,
    getOrganizationMembers as getOrganizationMembersRequest,
    getOrganizationMember as getOrganizationMemberRequest,
    updateOrganizationMember as updateOrganizationMemberRequest,
    revokeOrganizationMemberSessions as revokeOrganizationMemberSessionsRequest,
    getOrganizationMentorship as getOrganizationMentorshipRequest,
    getOrganizationTeams as getOrganizationTeamsRequest,
} from "@/lib/auth/api-client";
import { returnToken } from "@/lib/auth/return-token";

import {
    createMemberPayloadSchema,
    membersQuerySchema,
    revokeMemberSessionsPayloadSchema,
    updateMemberPayloadSchema,
} from "../schemas/member.schema";
import type {
    CreateMemberInput,
    Member,
    MembersActionError,
    MembersActionResult,
    MembersListResult,
    MembersQueryParams,
    MemberTeam,
    MentorshipResponse,
    RevokeMemberSessionsInput,
    UpdateMemberInput,
} from "../types";
import { resolveOrganizationId } from "../utils/members";

function mapAuthError(
    error: unknown,
    fallbackMessage: string,
): MembersActionError {
    if (error instanceof AuthApiError) {
        switch (error.code) {
            case "VALIDATION":
                return {
                    code: "VALIDATION",
                    message: error.message || fallbackMessage,
                    errors: error.errors,
                };
            case "UNAUTHORIZED":
                return {
                    code: "UNAUTHORIZED",
                    message: error.message || fallbackMessage,
                };
            case "FORBIDDEN":
                return {
                    code: "FORBIDDEN",
                    message: error.message || fallbackMessage,
                };
            case "RATE_LIMIT":
                return {
                    code: "RATE_LIMIT",
                    message: error.message || fallbackMessage,
                };
            case "NETWORK_ERROR":
                return {
                    code: "NETWORK_ERROR",
                    message: error.message || fallbackMessage,
                };
            case "INVALID_RESPONSE":
                return {
                    code: "INVALID_RESPONSE",
                    message: error.message || fallbackMessage,
                };
            case "SERVER_ERROR":
            default:
                if (error.status === 404) {
                    return {
                        code: "NO_ORGANIZATION",
                        message: error.message || fallbackMessage,
                    };
                }
                return {
                    code: "SERVER_ERROR",
                    message: error.message || fallbackMessage,
                };
        }
    }

    console.error("[members] Unexpected API error:", error);
    return {
        code: "SERVER_ERROR",
        message: fallbackMessage,
    };
}

async function resolveSessionOrganizationId(): Promise<string | null> {
    const user = await returnToken();
    return resolveOrganizationId(user);
}

function validationError(
    fieldErrors: Record<string, string[]>,
    message: string,
): MembersActionResult<never> {
    return {
        success: false,
        error: {
            code: "VALIDATION",
            message,
            errors: fieldErrors,
        },
    };
}

/**
 * Server action: list members for the authenticated user's organization
 * through GET /orgs/{organization}/members. The organization id is resolved
 * from the verified server session, never accepted from the client.
 */
export async function getMembers(
    params: MembersQueryParams,
): Promise<MembersActionResult<MembersListResult>> {
    const parsed = membersQuerySchema.safeParse(params);

    if (!parsed.success) {
        const fieldErrors: Record<string, string[]> = {};
        for (const issue of parsed.error.issues) {
            const key = issue.path.join(".") || "filters";
            (fieldErrors[key] ??= []).push(issue.message);
        }
        return validationError(
            fieldErrors,
            "Please check the member filters and try again.",
        );
    }

    try {
        const organizationId = await resolveSessionOrganizationId();

        if (!organizationId) {
            return {
                success: false,
                error: {
                    code: "NO_ORGANIZATION",
                    message: "No organization is linked to this account.",
                },
            };
        }

        const result = await getOrganizationMembersRequest(
            organizationId,
            parsed.data,
        );
        return { success: true, data: result };
    } catch (error) {
        return {
            success: false,
            error: mapAuthError(
                error,
                "Unable to load members. Please try again.",
            ),
        };
    }
}

/**
 * Server action: list the organization's teams for the team filter through
 * GET /orgs/{organization}/teams.
 */
export async function getMemberTeams(): Promise<
    MembersActionResult<MemberTeam[]>
> {
    try {
        const organizationId = await resolveSessionOrganizationId();

        if (!organizationId) {
            return {
                success: false,
                error: {
                    code: "NO_ORGANIZATION",
                    message: "No organization is linked to this account.",
                },
            };
        }

        const teams = await getOrganizationTeamsRequest(organizationId);
        return { success: true, data: teams };
    } catch (error) {
        return {
            success: false,
            error: mapAuthError(
                error,
                "Unable to load teams. Please try again.",
            ),
        };
    }
}

/**
 * Server action: validate and create an organization member through
 * POST /orgs/{organization}/members. The backend enforces the admin role and
 * returns the created membership resource.
 */
export async function createMember(
    input: CreateMemberInput,
): Promise<MembersActionResult<Member>> {
    const parsed = createMemberPayloadSchema.safeParse(input);

    if (!parsed.success) {
        const fieldErrors: Record<string, string[]> = {};
        for (const issue of parsed.error.issues) {
            const key = issue.path.join(".") || "member";
            (fieldErrors[key] ??= []).push(issue.message);
        }
        return validationError(
            fieldErrors,
            "Please check the member details and try again.",
        );
    }

    try {
        const organizationId = await resolveSessionOrganizationId();

        if (!organizationId) {
            return {
                success: false,
                error: {
                    code: "NO_ORGANIZATION",
                    message: "No organization is linked to this account.",
                },
            };
        }

        const member = await createOrganizationMemberRequest(
            organizationId,
            parsed.data,
        );
        return { success: true, data: member };
    } catch (error) {
        return {
            success: false,
            error: mapAuthError(
                error,
                "Unable to create member. Please try again.",
            ),
        };
    }
}

export async function getOrganizationMember(
    membershipId: string,
): Promise<MembersActionResult<Member>> {
    try {
        const organizationId = await resolveSessionOrganizationId();
        if (!organizationId) {
            return {
                success: false,
                error: {
                    code: "NO_ORGANIZATION",
                    message: "No organization is linked to this account.",
                },
            };
        }
        const member = await getOrganizationMemberRequest(
            organizationId,
            membershipId,
        );
        return { success: true, data: member };
    } catch (error) {
        return {
            success: false,
            error: mapAuthError(error, "Unable to load member. Please try again."),
        };
    }
}

export async function updateOrganizationMember(
    membershipId: string,
    input: UpdateMemberInput,
): Promise<MembersActionResult<Member>> {
    const parsed = updateMemberPayloadSchema.safeParse(input);
    if (!parsed.success) {
        const fieldErrors: Record<string, string[]> = {};
        for (const issue of parsed.error.issues) {
            const key = issue.path.join(".") || "member";
            (fieldErrors[key] ??= []).push(issue.message);
        }
        return validationError(fieldErrors, "Please check the member details.");
    }
    try {
        const organizationId = await resolveSessionOrganizationId();
        if (!organizationId) {
            return {
                success: false,
                error: { code: "NO_ORGANIZATION", message: "No organization is linked to this account." },
            };
        }
        const member = await updateOrganizationMemberRequest(
            organizationId,
            membershipId,
            parsed.data,
        );
        return { success: true, data: member };
    } catch (error) {
        return {
            success: false,
            error: mapAuthError(error, "Unable to update member. Please try again."),
        };
    }
}

export async function revokeMemberSessions(
    membershipId: string,
    input: RevokeMemberSessionsInput,
): Promise<MembersActionResult<Member>> {
    const parsed = revokeMemberSessionsPayloadSchema.safeParse(input);
    if (!parsed.success) {
        const fieldErrors: Record<string, string[]> = {};
        for (const issue of parsed.error.issues) {
            const key = issue.path.join(".") || "reason";
            (fieldErrors[key] ??= []).push(issue.message);
        }
        return validationError(fieldErrors, "Please check the reason.");
    }
    try {
        const organizationId = await resolveSessionOrganizationId();
        if (!organizationId) {
            return {
                success: false,
                error: { code: "NO_ORGANIZATION", message: "No organization is linked to this account." },
            };
        }
        const member = await revokeOrganizationMemberSessionsRequest(
            organizationId,
            membershipId,
            parsed.data,
        );
        return { success: true, data: member };
    } catch (error) {
        return {
            success: false,
            error: mapAuthError(error, "Unable to revoke member sessions. Please try again."),
        };
    }
}

export async function getMentorship(): Promise<
    MembersActionResult<MentorshipResponse>
> {
    try {
        const organizationId = await resolveSessionOrganizationId();
        if (!organizationId) {
            return {
                success: false,
                error: { code: "NO_ORGANIZATION", message: "No organization is linked to this account." },
            };
        }
        const data = await getOrganizationMentorshipRequest(organizationId);
        return { success: true, data };
    } catch (error) {
        return {
            success: false,
            error: mapAuthError(error, "Unable to load mentorship data. Please try again."),
        };
    }
}
