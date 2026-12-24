export type RoomAccessStatus =
    | "public"
    | "private"
    | "membersOnly"
    | "guestsAllowed";

export type RoomPrivacy = "public" | "private" | "members_only";

/** Tint used by the decorative room visual header. */
export type RoomVisualTone =
    | "blue"
    | "violet"
    | "danger"
    | "cyan"
    | "amber"
    | "green";

export type RoomAvatarTone =
    | "navy"
    | "pink"
    | "green"
    | "red"
    | "amber"
    | "blue"
    | "cyan"
    | "violet"
    | "brown"
    | "teal";

export interface RoomAvatar {
    initials: string;
    tone: RoomAvatarTone;
}

export interface WorkspaceMapRect {
    x: number;
    y: number;
    w: number;
    h: number;
}

export interface WorkspaceMapSpawn {
    x: number;
    y: number;
}

export interface WorkspaceFurniture extends WorkspaceMapRect {
    kind: string;
    rotated: boolean;
    solid: boolean;
}

export interface WorkspaceMap {
    width: number;
    height: number;
    spawn: WorkspaceMapSpawn;
    obstacles: WorkspaceMapRect[];
    theme: string;
    furniture: WorkspaceFurniture[];
}

export interface RoomMember {
    id: string;
    name: string;
}

export interface RoomBounds {
    x: number;
    y: number;
    w: number;
    h: number;
}

export interface RoomResource {
    id: string;
    name: string;
    privacy: RoomPrivacy;
    guestsAllowed: boolean;
    bounds: RoomBounds;
    floor: number | null;
    microphoneAllowed: boolean;
    cameraAllowed: boolean;
    screenShareAllowed: boolean;
    recordingAllowed: boolean;
    members: RoomMember[];
    createdAt: string;
    updatedAt: string | null;
}

export interface WorkspaceResource {
    id: string;
    name: string;
    map: WorkspaceMap;
    rooms: RoomResource[];
    createdAt: string;
    updatedAt: string;
}

export interface WorkspacePaginationLink {
    url: string | null;
    label: string;
    page: number | null;
    active: boolean;
}

export interface WorkspacePaginationMeta {
    currentPage: number;
    lastPage: number;
    perPage: number;
    total: number;
    from: number | null;
    to: number | null;
    links: WorkspacePaginationLink[];
}

export interface WorkspaceListResult {
    items: WorkspaceResource[];
    meta: WorkspacePaginationMeta;
}

export interface WorkspacesQueryParams {
    page: number;
}

export interface CreateWorkspaceInput {
    name: string;
    map: WorkspaceMap;
}

export interface UpdateWorkspaceInput {
    name?: string;
    map: WorkspaceMap;
}

export interface CreateRoomInput {
    name: string;
    privacy: RoomPrivacy;
    bounds: RoomBounds;
    guestsAllowed: boolean;
    microphoneAllowed: boolean;
    cameraAllowed: boolean;
    screenShareAllowed: boolean;
    recordingAllowed: boolean;
    memberIds?: string[];
}

export interface UpdateRoomInput {
    name?: string;
    privacy?: RoomPrivacy;
    bounds?: RoomBounds;
    guestsAllowed?: boolean;
    microphoneAllowed?: boolean;
    cameraAllowed?: boolean;
    screenShareAllowed?: boolean;
    recordingAllowed?: boolean;
    memberIds?: string[];
}

export interface WorkspaceFormValues {
    name: string;
    map: WorkspaceMap;
}

export interface RoomFormValues {
    name: string;
    privacy: RoomPrivacy;
    bounds: RoomBounds;
    guestsAllowed: boolean;
    microphoneAllowed: boolean;
    cameraAllowed: boolean;
    screenShareAllowed: boolean;
    recordingAllowed: boolean;
    memberIds: string[];
}

export type WorkspaceErrorCode =
    | "VALIDATION"
    | "UNAUTHORIZED"
    | "FORBIDDEN"
    | "RATE_LIMIT"
    | "NETWORK_ERROR"
    | "INVALID_RESPONSE"
    | "NO_ORGANIZATION"
    | "NOT_FOUND"
    | "SERVER_ERROR";

export interface WorkspaceActionError {
    code: WorkspaceErrorCode;
    message: string;
    errors?: Record<string, string[]>;
}

export type WorkspaceActionResult<T> =
    | { success: true; data: T }
    | { success: false; error: WorkspaceActionError };
