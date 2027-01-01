import "server-only";

import {
    appendQueryParam,
    fetchAuth,
    invalidFeatureResponse,
    isRecord,
    readApiId,
    readApiListArray,
    readApiNumber,
    readApiString,
    unwrapApiData,
} from "@/lib/auth/api-client";

import {
    RECORDING_STATUSES,
    UPLOAD_STATUSES,
    type CalendarConnectInput,
    type CalendarStatus,
    type ConnectIntegrationResult,
    type DriveConnectInput,
    type DriveStatus,
    type IntegrationState,
    type RecordingPermissions,
    type RecordingResource,
    type RecordingStatus,
    type RecordingsListResult,
    type RecordingsPaginationLink,
    type RecordingsPaginationMeta,
    type RecordingsQueryParams,
    type StartRecordingInput,
    type UploadStatus,
} from "../types";

const FEATURE = "recordings";

function trimmedString(value: unknown): string | null {
    if (typeof value !== "string") return null;
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
}

function readFirstString(
    record: Record<string, unknown>,
    keys: string[],
): string | null {
    for (const key of keys) {
        const value = trimmedString(record[key]);
        if (value !== null) return value;
    }
    return null;
}

function readFirstNumber(
    record: Record<string, unknown>,
    keys: string[],
): number | null {
    for (const key of keys) {
        const value = readApiNumber(record[key]);
        if (value !== null) return value;
    }
    return null;
}

async function readJsonBody(
    response: Response,
    feature = FEATURE,
): Promise<unknown> {
    if (response.status === 204) return null;
    const text = await response.text().catch(() => "");
    if (!text.trim()) return null;
    try {
        return JSON.parse(text) as unknown;
    } catch {
        throw invalidFeatureResponse(feature, response.status);
    }
}

function parseRecordingStatus(raw: string | null): RecordingStatus | null {
    if (!raw) return null;
    const token = raw.trim().toLowerCase();
    return (RECORDING_STATUSES as readonly string[]).includes(token)
        ? (token as RecordingStatus)
        : null;
}

function parseUploadStatus(raw: string | null): UploadStatus | null {
    if (!raw) return null;
    const token = raw.trim().toLowerCase();
    return (UPLOAD_STATUSES as readonly string[]).includes(token)
        ? (token as UploadStatus)
        : null;
}

function parseRelation(value: unknown): {
    id: string | null;
    name: string | null;
} {
    if (typeof value === "string") {
        return { id: null, name: trimmedString(value) };
    }
    if (!isRecord(value)) {
        return { id: null, name: null };
    }
    const nestedUser = isRecord(value.user) ? value.user : null;
    const source = nestedUser ?? value;
    return {
        id:
            readApiId(source.id) ??
            readApiId(source.user_id) ??
            readApiId(value.id),
        name:
            readFirstString(source, [
                "name",
                "full_name",
                "display_name",
                "email",
            ]) ??
            readFirstString(value, ["name", "full_name", "display_name", "email"]),
    };
}

function parseRecordingResource(
    value: unknown,
    status: number,
): RecordingResource {
    if (!isRecord(value)) {
        throw invalidFeatureResponse(FEATURE, status);
    }

    const id = readApiId(value.id);
    if (!id) {
        throw invalidFeatureResponse(FEATURE, status);
    }

    const startedBy = parseRelation(value.started_by ?? value.startedBy);
    const room = parseRelation(value.room);
    const workspace = parseRelation(value.workspace);

    const rawStatus = readFirstString(value, ["status"]);
    const rawUploadStatus = readFirstString(value, [
        "upload_status",
        "uploadStatus",
    ]);

    const rawProgress = readFirstNumber(value, [
        "upload_progress",
        "uploadProgress",
    ]);
    const uploadProgress =
        rawProgress === null
            ? null
            : Math.min(100, Math.max(0, rawProgress));

    const transcript = value.transcript;

    return {
        id,
        workspaceId:
            readApiId(value.workspace_id) ?? readApiId(value.workspaceId) ??
            workspace.id,
        workspaceName:
            readFirstString(value, ["workspace_name", "workspaceName"]) ??
            workspace.name,
        roomId: readApiId(value.room_id) ?? readApiId(value.roomId) ?? room.id,
        roomName:
            readFirstString(value, ["room_name", "roomName"]) ?? room.name,
        sessionName: readFirstString(value, [
            "session_name",
            "session_title",
            "title",
            "name",
        ]),
        startedById:
            readApiId(value.started_by_id) ??
            readApiId(value.startedById) ??
            startedBy.id,
        startedByName:
            readFirstString(value, ["started_by_name", "startedByName"]) ??
            startedBy.name,
        status: parseRecordingStatus(rawStatus) ?? "unknown",
        rawStatus,
        startedAt: readFirstString(value, ["started_at", "startedAt"]),
        endedAt: readFirstString(value, ["ended_at", "endedAt"]),
        sizeBytes: readFirstNumber(value, ["size_bytes", "sizeBytes"]),
        durationSeconds: readFirstNumber(value, [
            "duration_seconds",
            "durationSeconds",
        ]),
        uploadStatus: parseUploadStatus(rawUploadStatus),
        uploadAttempts: readFirstNumber(value, [
            "upload_attempts",
            "uploadAttempts",
        ]),
        uploadProgress,
        nextAttemptAt: readFirstString(value, [
            "next_attempt_at",
            "nextAttemptAt",
        ]),
        lastError: readFirstString(value, ["last_error", "lastError"]),
        stopReason: readFirstString(value, ["stop_reason", "stopReason"]),
        driveFileId: readFirstString(value, ["drive_file_id", "driveFileId"]),
        driveUrl: readFirstString(value, ["drive_url", "driveUrl"]),
        uploadedAt: readFirstString(value, ["uploaded_at", "uploadedAt"]),
        transcriptStatus: readFirstString(value, [
            "transcript_status",
            "transcriptStatus",
        ]),
        transcriptError: readFirstString(value, [
            "transcript_error",
            "transcriptError",
        ]),
        transcribedAt: readFirstString(value, [
            "transcribed_at",
            "transcribedAt",
        ]),
        transcript:
            transcript === undefined || transcript === null
                ? null
                : transcript,
        createdAt: readFirstString(value, ["created_at", "createdAt"]),
        updatedAt: readFirstString(value, ["updated_at", "updatedAt"]),
    };
}

function parsePaginationLinks(
    meta: Record<string, unknown>,
    payload: Record<string, unknown>,
): RecordingsPaginationLink[] {
    const rawLinks = Array.isArray(meta.links)
        ? meta.links
        : Array.isArray(payload.links)
          ? payload.links
          : [];

    const links: RecordingsPaginationLink[] = [];
    for (const rawLink of rawLinks) {
        if (!isRecord(rawLink)) continue;
        const label = trimmedString(rawLink.label);
        if (!label) continue;
        links.push({
            url: trimmedString(rawLink.url),
            label,
            page: readApiNumber(rawLink.page),
            active: rawLink.active === true,
        });
    }
    return links;
}

function parsePaginationMeta(
    payload: Record<string, unknown>,
    metaValue: unknown,
    itemCount: number,
): RecordingsPaginationMeta {
    const meta = isRecord(metaValue) ? metaValue : {};
    const currentPage = readFirstNumber(meta, [
        "current_page",
        "currentPage",
        "page",
    ]);
    const lastPage = readFirstNumber(meta, ["last_page", "lastPage"]);
    const perPage = readFirstNumber(meta, ["per_page", "perPage"]);
    const total = readFirstNumber(meta, ["total"]);

    return {
        currentPage:
            currentPage !== null && currentPage >= 1
                ? Math.trunc(currentPage)
                : 1,
        lastPage:
            lastPage !== null && lastPage >= 1 ? Math.trunc(lastPage) : 1,
        perPage: perPage !== null && perPage >= 0 ? Math.trunc(perPage) : 0,
        total:
            total !== null && total >= 0 ? Math.trunc(total) : itemCount,
        from: readFirstNumber(meta, ["from"]),
        to: readFirstNumber(meta, ["to"]),
        links: parsePaginationLinks(meta, payload),
    };
}

function parseRecordingListPayload(
    payload: unknown,
    status: number,
): { items: RecordingResource[]; meta: RecordingsPaginationMeta; permissions: RecordingPermissions } {
    if (Array.isArray(payload)) {
        const items = payload.map((item) =>
            parseRecordingResource(item, status),
        );
        return {
            items,
            meta: parsePaginationMeta({}, {}, items.length),
            permissions: { isAdmin: false },
        };
    }

    if (!isRecord(payload)) {
        throw invalidFeatureResponse(FEATURE, status);
    }

    const rawItems = readApiListArray(payload, FEATURE, status);
    const seenIds = new Set<string>();
    const items: RecordingResource[] = [];
    for (const rawItem of rawItems) {
        const recording = parseRecordingResource(rawItem, status);
        if (seenIds.has(recording.id)) continue;
        seenIds.add(recording.id);
        items.push(recording);
    }

    return {
        items,
        meta: parsePaginationMeta(payload, payload.meta, items.length),
        permissions: { isAdmin: false },
    };
}

function parseSingleRecordingPayload(
    payload: unknown,
    status: number,
): RecordingResource {
    const resource = unwrapApiData(payload);
    return parseRecordingResource(resource, status);
}

function normalizeIntegrationState(value: unknown): {
    state: IntegrationState;
    rawState: string | null;
} {
    let rawState: string | null = null;
    if (typeof value === "string" && value.trim().length > 0) {
        rawState = value.trim();
    } else if (typeof value === "boolean") {
        rawState = value ? "connected" : "disconnected";
    } else if (typeof value === "number" && Number.isFinite(value)) {
        if (value === 1) rawState = "connected";
        else if (value === 0) rawState = "disconnected";
    }

    const token = rawState?.toLowerCase().replace(/[\s-]+/g, "_") ?? "";
    let state: IntegrationState = "unknown";
    if (token === "connected" || token === "active" || token === "ok") {
        state = "connected";
    } else if (
        token === "disconnected" ||
        token === "not_connected" ||
        token === "revoked"
    ) {
        state = "disconnected";
    } else if (
        token === "error" ||
        token === "failed" ||
        token === "invalid" ||
        token === "expired" ||
        token === "token_expired" ||
        token === "needs_reauth"
    ) {
        state = "error";
    } else if (
        token === "pending" ||
        token === "connecting" ||
        token === "processing"
    ) {
        state = "pending";
    }

    return { state, rawState };
}

export function parseDriveStatusPayload(
    payload: unknown,
    status: number,
): DriveStatus {
    const resource = unwrapApiData(payload);
    if (!isRecord(resource)) {
        throw invalidFeatureResponse("drive", status);
    }

    const { state, rawState } = normalizeIntegrationState(
        resource.state ?? resource.status,
    );

    return {
        state,
        rawState,
        accountEmail: readFirstString(resource, [
            "account_email",
            "accountEmail",
            "email",
        ]),
        folderName: readFirstString(resource, ["folder_name", "folderName"]),
        folderUrl: readFirstString(resource, ["folder_url", "folderUrl"]),
        lastError: readFirstString(resource, ["last_error", "lastError"]),
        connectedAt: readFirstString(resource, ["connected_at", "connectedAt"]),
    };
}

export function parseCalendarStatusPayload(
    payload: unknown,
    status: number,
): CalendarStatus {
    const resource = unwrapApiData(payload);
    if (!isRecord(resource)) {
        throw invalidFeatureResponse("calendar", status);
    }

    const { state, rawState } = normalizeIntegrationState(
        resource.state ?? resource.status,
    );

    return {
        state,
        rawState,
        accountEmail: readFirstString(resource, [
            "account_email",
            "accountEmail",
            "email",
        ]),
        lastError: readFirstString(resource, ["last_error", "lastError"]),
        lastSyncedAt: readFirstString(resource, [
            "last_synced_at",
            "lastSyncedAt",
        ]),
        connectedAt: readFirstString(resource, ["connected_at", "connectedAt"]),
    };
}

function isHttpUrl(value: string): boolean {
    try {
        const parsed = new URL(value);
        return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch {
        return false;
    }
}

function parseAuthorizationUrl(payload: unknown, status: number): string {
    const resource = unwrapApiData(payload);
    if (!isRecord(resource)) {
        throw invalidFeatureResponse("integration", status);
    }

    const url = readFirstString(resource, [
        "authorization_url",
        "authorizationUrl",
        "url",
    ]);
    if (!url || !isHttpUrl(url)) {
        throw invalidFeatureResponse("integration", status);
    }

    return url;
}

// ---------------------------------------------------------------------------
// Recording endpoints
// ---------------------------------------------------------------------------

export async function getOrganizationRecordings(
    organizationId: string,
    query: RecordingsQueryParams = {},
): Promise<RecordingsListResult> {
    const params = new URLSearchParams();
    appendQueryParam(params, "page", query.page);
    appendQueryParam(params, "workspace_id", query.workspaceId);
    appendQueryParam(params, "room_id", query.roomId);
    appendQueryParam(params, "status", query.status);
    appendQueryParam(params, "upload_status", query.uploadStatus);
    appendQueryParam(params, "from", query.from);
    appendQueryParam(params, "to", query.to);
    appendQueryParam(params, "search", query.search);

    const qs = params.toString();
    const endpoint = `/orgs/${encodeURIComponent(organizationId)}/recordings${
        qs ? `?${qs}` : ""
    }`;

    const { response } = await fetchAuth(endpoint, {
        method: "GET",
        cache: "no-store",
    });
    const payload = await readJsonBody(response);
    const parsed = parseRecordingListPayload(payload, response.status);

    return parsed;
}

export async function getOrganizationRecording(
    organizationId: string,
    recordingId: string,
): Promise<RecordingResource> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/recordings/${encodeURIComponent(
            recordingId,
        )}`,
        { method: "GET", cache: "no-store" },
    );
    const payload = await readJsonBody(response);
    return parseSingleRecordingPayload(payload, response.status);
}

export async function startOrganizationRecording(
    organizationId: string,
    input: StartRecordingInput,
): Promise<RecordingResource> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/workspaces/${encodeURIComponent(
            input.workspaceId,
        )}/rooms/${encodeURIComponent(input.roomId)}/recordings`,
        {
            method: "POST",
            cache: "no-store",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ consent: "yes" }),
        },
    );
    const payload = await readJsonBody(response);
    if (payload === null) {
        throw invalidFeatureResponse(FEATURE, response.status);
    }
    return parseSingleRecordingPayload(payload, response.status);
}

async function parseOptionalRecordingPayload(
    response: Response,
): Promise<RecordingResource | null> {
    const payload = await readJsonBody(response);
    if (payload === null) return null;
    const resource = unwrapApiData(payload);
    if (resource === null || resource === undefined) return null;
    if (isRecord(resource) && !("id" in resource)) return null;
    return parseRecordingResource(resource, response.status);
}

export async function stopOrganizationRecording(
    organizationId: string,
    recordingId: string,
): Promise<RecordingResource | null> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/recordings/${encodeURIComponent(
            recordingId,
        )}/stop`,
        {
            method: "POST",
            cache: "no-store",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({}),
        },
    );
    return parseOptionalRecordingPayload(response);
}

export async function retryOrganizationRecording(
    organizationId: string,
    recordingId: string,
): Promise<RecordingResource | null> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/recordings/${encodeURIComponent(
            recordingId,
        )}/retry`,
        {
            method: "POST",
            cache: "no-store",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({}),
        },
    );
    return parseOptionalRecordingPayload(response);
}

export async function deleteOrganizationRecording(
    organizationId: string,
    recordingId: string,
): Promise<void> {
    await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/recordings/${encodeURIComponent(
            recordingId,
        )}`,
        { method: "DELETE", cache: "no-store" },
    );
}

// ---------------------------------------------------------------------------
// Google Drive integration endpoints (organization admin only)
// ---------------------------------------------------------------------------

export async function getOrganizationDriveStatus(
    organizationId: string,
): Promise<DriveStatus> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/drive`,
        { method: "GET", cache: "no-store" },
    );
    const payload = await readJsonBody(response);
    return parseDriveStatusPayload(payload, response.status);
}

export async function connectOrganizationDrive(
    organizationId: string,
    input: DriveConnectInput = {},
): Promise<ConnectIntegrationResult> {
    const body: Record<string, string> = {};
    if (input.folderName) body.folder_name = input.folderName;
    if (input.returnPath) body.return_path = input.returnPath;

    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/drive/connect`,
        {
            method: "POST",
            cache: "no-store",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        },
    );
    const payload = await readJsonBody(response);
    return { authorizationUrl: parseAuthorizationUrl(payload, response.status) };
}

export async function disconnectOrganizationDrive(
    organizationId: string,
): Promise<void> {
    await fetchAuth(`/orgs/${encodeURIComponent(organizationId)}/drive`, {
        method: "DELETE",
        cache: "no-store",
    });
}

// ---------------------------------------------------------------------------
// Google Calendar integration endpoints (caller-specific, any member)
// ---------------------------------------------------------------------------

export async function getOrganizationCalendarStatus(
    organizationId: string,
): Promise<CalendarStatus> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/calendar`,
        { method: "GET", cache: "no-store" },
    );
    const payload = await readJsonBody(response);
    return parseCalendarStatusPayload(payload, response.status);
}

export async function connectOrganizationCalendar(
    organizationId: string,
    input: CalendarConnectInput = {},
): Promise<ConnectIntegrationResult> {
    const body: Record<string, string> = {};
    if (input.returnPath) body.return_path = input.returnPath;

    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/calendar/connect`,
        {
            method: "POST",
            cache: "no-store",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        },
    );
    const payload = await readJsonBody(response);
    return { authorizationUrl: parseAuthorizationUrl(payload, response.status) };
}

export async function disconnectOrganizationCalendar(
    organizationId: string,
): Promise<void> {
    await fetchAuth(`/orgs/${encodeURIComponent(organizationId)}/calendar`, {
        method: "DELETE",
        cache: "no-store",
    });
}

// Re-export helper types for server actions that only import from this file.
export type { ConnectIntegrationResult };

// Keep `readApiString` referenced for environments where unused import checks
// flag helper-only imports after type erasure.
void readApiString;
