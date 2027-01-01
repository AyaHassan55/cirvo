export const RECORDING_STATUSES = ["recording", "ready", "failed"] as const;
export type RecordingStatus = (typeof RECORDING_STATUSES)[number];

export const UPLOAD_STATUSES = [
    "pending",
    "uploading",
    "uploaded",
    "retrying",
    "failed",
] as const;
export type UploadStatus = (typeof UPLOAD_STATUSES)[number];

export const INTEGRATION_STATES = [
    "connected",
    "disconnected",
    "error",
    "pending",
    "unknown",
] as const;
export type IntegrationState = (typeof INTEGRATION_STATES)[number];

export interface RecordingResource {
    id: string;
    workspaceId: string | null;
    workspaceName: string | null;
    roomId: string | null;
    roomName: string | null;
    sessionName: string | null;
    startedById: string | null;
    startedByName: string | null;
    /** Lifecycle state reported by the backend (`recording|ready|failed`). */
    status: RecordingStatus | "unknown";
    rawStatus: string | null;
    startedAt: string | null;
    endedAt: string | null;
    sizeBytes: number | null;
    durationSeconds: number | null;
    /** Upload state reported by the backend (`pending|uploading|uploaded|retrying|failed`). */
    uploadStatus: UploadStatus | null;
    uploadAttempts: number | null;
    uploadProgress: number | null;
    nextAttemptAt: string | null;
    lastError: string | null;
    stopReason: string | null;
    driveFileId: string | null;
    driveUrl: string | null;
    uploadedAt: string | null;
    transcriptStatus: string | null;
    transcriptError: string | null;
    transcribedAt: string | null;
    transcript: unknown;
    createdAt: string | null;
    updatedAt: string | null;
}

export interface RecordingsPaginationLink {
    url: string | null;
    label: string;
    page: number | null;
    active: boolean;
}

export interface RecordingsPaginationMeta {
    currentPage: number;
    lastPage: number;
    perPage: number;
    total: number;
    from: number | null;
    to: number | null;
    links: RecordingsPaginationLink[];
}

export interface RecordingPermissions {
    isAdmin: boolean;
}

export interface RecordingsListResult {
    items: RecordingResource[];
    meta: RecordingsPaginationMeta;
    permissions: RecordingPermissions;
}

export interface RecordingDetailsResult {
    recording: RecordingResource;
    permissions: RecordingPermissions;
}

export interface RecordingsQueryParams {
    page?: number;
    workspaceId?: string;
    roomId?: string;
    status?: RecordingStatus;
    uploadStatus?: UploadStatus;
    from?: string;
    to?: string;
    search?: string;
}

export interface StartRecordingInput {
    workspaceId: string;
    roomId: string;
}

export interface DriveStatus {
    state: IntegrationState;
    rawState: string | null;
    accountEmail: string | null;
    folderName: string | null;
    folderUrl: string | null;
    lastError: string | null;
    connectedAt: string | null;
}

export interface CalendarStatus {
    state: IntegrationState;
    rawState: string | null;
    accountEmail: string | null;
    lastError: string | null;
    lastSyncedAt: string | null;
    connectedAt: string | null;
}

export interface DriveConnectInput {
    folderName?: string;
    returnPath?: string;
}

export interface CalendarConnectInput {
    returnPath?: string;
}

export interface ConnectIntegrationResult {
    authorizationUrl: string;
}

export type RecordingsFeedbackKey =
    | "loadFailed"
    | "detailLoadFailed"
    | "startFailed"
    | "stopFailed"
    | "retryFailed"
    | "deleteFailed"
    | "driveLoadFailed"
    | "driveConnectFailed"
    | "driveDisconnectFailed"
    | "calendarLoadFailed"
    | "calendarConnectFailed"
    | "calendarDisconnectFailed"
    | "unauthorized"
    | "forbidden"
    | "rateLimited"
    | "networkError"
    | "noOrganization"
    | "notFound"
    | "validation"
    | "invalidResponse"
    | "serverError"
    | "driveNotConnected"
    | "callbackVerifyFailed";
