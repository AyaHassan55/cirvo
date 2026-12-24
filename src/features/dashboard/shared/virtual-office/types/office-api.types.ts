export type OfficeMemberRole = "admin" | "mentor" | "student";

export type OfficeRole = OfficeMemberRole | "guest";

export type OfficeErrorCode =
    | "VALIDATION"
    | "UNAUTHORIZED"
    | "FORBIDDEN"
    | "NOT_FOUND"
    | "RATE_LIMIT"
    | "NETWORK_ERROR"
    | "INVALID_RESPONSE"
    | "SERVER_ERROR"
    | "NO_ORGANIZATION"
    | "NO_WORKSPACE"
    | "GUEST_NOT_ADMITTED"
    | "TOKEN_EXPIRED"
    | "MEDIA_PERMISSION_DENIED"
    | "SCREEN_SHARE_NOT_ALLOWED"
    | "SOURCE_NOT_ALLOWED";

export interface OfficeActionError {
    code: OfficeErrorCode;
    message: string;
    errors?: Record<string, string[]>;
    status?: number;
    retryAfter?: number;
}

export type OfficeActionResult<T> =
    | { success: true; data: T }
    | { success: false; error: OfficeActionError };

export interface WorldTokenPayload {
    token: string;
    url: string;
    expiresAt: string | null;
    expiresAtMs: number | null;
}

export interface GuestWorkspace {
    id: string;
    name: string;
}

export interface GuestWorldTokenPayload extends WorldTokenPayload {
    workspace: GuestWorkspace;
}

export interface MediaTokenPayload {
    token: string;
    url: string;
    /** LiveKit room id/name returned by the backend. */
    room: string | null;
    /**
     * Normalized lowercase source names allowed by the backend token.
     * Unknown source names are kept as-is instead of being guessed.
     */
    sources: string[];
    host: boolean;
    expiresAt: string | null;
    expiresAtMs: number | null;
}

export interface MeetingMutePayload {
    muteAll: boolean;
    screenShare: boolean;
}

export type PresenceAction =
    | "join"
    | "heartbeat"
    | "leave"
    | "break_start"
    | "break_end";

export interface OrganizationPresenceMembership {
    id: string;
    name: string;
    role: string;
}

export interface OrganizationPresenceMember {
    membership: OrganizationPresenceMembership;
    since: string;
    presence: string;
    /**
     * The backend documents `place` only as an object or null. Its internal
     * shape is intentionally kept opaque until the backend contract is
     * confirmed; UI helpers inspect it defensively without assuming fields.
     */
    place: Record<string, unknown> | null;
}

export interface PresenceReportPayload {
    heartbeatSeconds: number;
    timeoutSeconds: number;
}

export interface OfficeRoomSummary {
    id: string;
    name: string;
    privacy: string;
    guestsAllowed: boolean;
    microphoneAllowed: boolean;
    cameraAllowed: boolean;
    screenShareAllowed: boolean;
    recordingAllowed: boolean;
}

export interface OfficeWorkspaceSummary {
    id: string;
    name: string;
    rooms: OfficeRoomSummary[];
}

export interface MemberOfficeBootstrap {
    kind: "member";
    user: {
        id: string;
        name: string;
    };
    organizationId: string;
    role: OfficeMemberRole;
    canManageMeeting: boolean;
    workspace: OfficeWorkspaceSummary | null;
    workspaces: {
        id: string;
        name: string;
    }[];
    selectedRoomId: string | null;
}

export type GuestOfficeStatus =
    | "unauthenticated"
    | "waiting_admission"
    | "admitted";

export interface GuestOfficeBootstrap {
    kind: "guest";
    status: GuestOfficeStatus;
    workspace: GuestWorkspace | null;
}

export type OfficeBootstrap = MemberOfficeBootstrap | GuestOfficeBootstrap;

export interface RequestWorldTokenInput {
    workspaceId: string;
}

export interface RequestMediaTokenInput {
    workspaceId: string;
    roomId: string | null;
}

export interface RequestGuestWorldTokenInput {
    workspaceId?: string;
}

export interface RequestGuestMediaTokenInput {
    workspaceId: string;
    roomId: string | null;
}

export interface GuestMeetingHandInput {
    workspaceId: string;
    roomId: string;
    raised: boolean;
}

export interface MuteMeetingParticipantInput {
    workspaceId: string;
    roomId: string;
    identity?: string | null;
    muted: boolean;
}

export interface SetMeetingScreenShareInput {
    workspaceId: string;
    roomId: string;
    identity?: string | null;
    allowed: boolean;
}

export interface LowerMeetingHandsInput {
    workspaceId: string;
    roomId: string;
    identity?: string | null;
}

export interface ReportOrganizationPresenceInput {
    connectionId: string;
    action: PresenceAction;
}

export interface AccessLinkResource {
    id: string;
    type: AccessLinkType;
    label?: string | null;
    role?: string | null;
    phone?: string | null;
    user?: { id: string; name: string } | null;
    room?: { id: string; name: string } | null;
    permissions?: {
        microphone?: boolean;
        camera?: boolean;
        screen_share?: boolean;
        chat?: boolean;
    };
    requires_approval?: boolean;
    max_uses?: number | null;
    uses_count?: number | null;
    status: "active" | "used" | "expired" | "revoked";
    expires_at?: string | null;
    revoked_at?: string | null;
    created_at: string;
}

export interface CreateAccessLinkInput {
    type: AccessLinkType;
    label?: string | null;
    expires_in_minutes?: number;
    expires_at?: string | null;
    room_id?: string | null;
    requires_approval?: boolean;
    permissions?: {
        microphone?: boolean;
        camera?: boolean;
        screen_share?: boolean;
        chat?: boolean;
    };
    max_uses?: number | null;
    name?: string;
    phone?: string;
    country?: string;
    role?: "admin" | "mentor" | "student";
    membership_id?: string;
}
