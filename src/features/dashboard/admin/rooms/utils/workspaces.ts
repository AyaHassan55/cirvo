import type {
    RoomAccessStatus,
    RoomAvatar,
    RoomAvatarTone,
    RoomBounds,
    RoomMember,
    RoomResource,
    RoomVisualTone,
    WorkspaceActionError,
    WorkspaceErrorCode,
    WorkspaceMap,
} from "../types";

const DEFAULT_ROOM_WIDTH = 200;
const DEFAULT_ROOM_HEIGHT = 160;

export interface RoomBoundsIssue {
    field: "x" | "y" | "w" | "h";
    max: number;
}

export function clampNumber(value: number, min: number, max: number): number {
    if (!Number.isFinite(value)) {
        return min;
    }
    if (max < min) {
        return min;
    }
    return Math.min(Math.max(value, min), max);
}

export function getDefaultRoomBounds(
    map: Pick<WorkspaceMap, "width" | "height">,
): RoomBounds {
    return {
        x: 0,
        y: 0,
        w: Math.min(DEFAULT_ROOM_WIDTH, map.width),
        h: Math.min(DEFAULT_ROOM_HEIGHT, map.height),
    };
}

/**
 * Checks that room bounds fit inside the workspace map:
 * x >= 0, y >= 0, x + w <= map.width, y + h <= map.height.
 */
export function getRoomBoundsIssues(
    bounds: RoomBounds,
    map: Pick<WorkspaceMap, "width" | "height">,
): RoomBoundsIssue[] {
    const { x, y, w, h } = bounds;
    if (![x, y, w, h].every((value) => Number.isFinite(value))) {
        return [];
    }
    if (w <= 0 || h <= 0) {
        return [];
    }

    const issues: RoomBoundsIssue[] = [];

    if (w > map.width) {
        issues.push({ field: "w", max: map.width });
    } else if (x + w > map.width) {
        issues.push({ field: "x", max: map.width - w });
    }
    if (x < 0 && !issues.some((issue) => issue.field === "x")) {
        issues.push({
            field: "x",
            max: w <= map.width ? Math.max(0, map.width - w) : 0,
        });
    }

    if (h > map.height) {
        issues.push({ field: "h", max: map.height });
    } else if (y + h > map.height) {
        issues.push({ field: "y", max: map.height - h });
    }
    if (y < 0 && !issues.some((issue) => issue.field === "y")) {
        issues.push({
            field: "y",
            max: h <= map.height ? Math.max(0, map.height - h) : 0,
        });
    }

    return issues;
}

export const ROOM_VISUAL_TONES: readonly RoomVisualTone[] = [
    "blue",
    "violet",
    "danger",
    "cyan",
    "amber",
    "green",
];

export const ROOM_AVATAR_TONES: readonly RoomAvatarTone[] = [
    "navy",
    "pink",
    "green",
    "red",
    "amber",
    "blue",
    "cyan",
    "violet",
    "brown",
    "teal",
];

export class WorkspaceRequestError extends Error {
    code: WorkspaceErrorCode;
    errors?: Record<string, string[]>;

    constructor(error: WorkspaceActionError) {
        super(error.message);
        this.name = "WorkspaceRequestError";
        this.code = error.code;
        this.errors = error.errors;
    }
}

export type WorkspaceFeedbackKey =
    | "loadWorkspacesFailed"
    | "loadWorkspaceFailed"
    | "workspaceCreated"
    | "workspaceUpdated"
    | "workspaceDeleted"
    | "roomCreated"
    | "roomUpdated"
    | "roomDeleted"
    | "workspaceCreateFailed"
    | "workspaceUpdateFailed"
    | "workspaceDeleteFailed"
    | "roomCreateFailed"
    | "roomUpdateFailed"
    | "roomDeleteFailed"
    | "unauthorized"
    | "forbidden"
    | "rateLimited"
    | "networkError"
    | "validation"
    | "noOrganization"
    | "notFound"
    | "retry"
    | "retrying";

type FeedbackTranslator = (key: WorkspaceFeedbackKey) => string;

export function getWorkspaceErrorMessage(
    error: unknown,
    t: FeedbackTranslator,
    fallbackKey: WorkspaceFeedbackKey,
): string {
    if (!(error instanceof WorkspaceRequestError)) {
        return t(fallbackKey);
    }

    switch (error.code) {
        case "UNAUTHORIZED":
            return t("unauthorized");
        case "FORBIDDEN":
            return t("forbidden");
        case "RATE_LIMIT":
            return t("rateLimited");
        case "NETWORK_ERROR":
            return t("networkError");
        case "NO_ORGANIZATION":
            return t("noOrganization");
        case "NOT_FOUND":
            return t("notFound");
        case "VALIDATION": {
            const firstError = error.errors
                ? Object.values(error.errors).flat().find(Boolean)
                : undefined;
            return firstError ?? t("validation");
        }
        case "INVALID_RESPONSE":
        case "SERVER_ERROR":
        default:
            return t(fallbackKey);
    }
}

export function getRoomAccessStatus(
    room: Pick<RoomResource, "privacy" | "guestsAllowed">,
): RoomAccessStatus {
    if (room.privacy === "private") {
        return "private";
    }
    if (room.privacy === "members_only") {
        return "membersOnly";
    }
    return room.guestsAllowed ? "guestsAllowed" : "public";
}

export function getRoomVisualTone(index: number): RoomVisualTone {
    return (
        ROOM_VISUAL_TONES[index % ROOM_VISUAL_TONES.length] ?? "blue"
    );
}

function hashSeed(seed: string): number {
    let hash = 0;
    for (let index = 0; index < seed.length; index += 1) {
        hash = (hash + seed.charCodeAt(index) * (index + 1)) % 9973;
    }
    return hash;
}

export function getRoomMemberAvatars(
    members: RoomMember[],
    limit = 4,
): RoomAvatar[] {
    return members.slice(0, limit).map((member, index) => {
        const words = member.name.trim().split(/\s+/).filter(Boolean);
        const initials =
            words.length > 0
                ? words
                      .slice(0, 2)
                      .map((word) => word.charAt(0))
                      .join("")
                      .toUpperCase()
                : "?";
        const tone =
            ROOM_AVATAR_TONES[
                hashSeed(member.id || `${member.name}-${index}`) %
                    ROOM_AVATAR_TONES.length
            ] ?? "blue";

        return { initials, tone };
    });
}

const FURNITURE_COLORS = [
    "#6366F1",
    "#0EA5E9",
    "#14B8A6",
    "#F59E0B",
    "#EC4899",
    "#8B5CF6",
    "#10B981",
];

export function getFurnitureColor(kind: string): string {
    return (
        FURNITURE_COLORS[hashSeed(kind) % FURNITURE_COLORS.length] ?? "#6366F1"
    );
}

export function normalizeWorkspaceFieldErrors(
    errors: Record<string, string[]> | undefined,
): Record<string, string[]> {
    if (!errors) {
        return {};
    }

    const mapped: Record<string, string[]> = {};
    for (const [rawKey, messages] of Object.entries(errors)) {
        const clean = messages.filter(Boolean);
        if (clean.length === 0) {
            continue;
        }

        let key = rawKey;
        if (rawKey === "name") {
            key = "name";
        } else if (rawKey === "map") {
            key = "map";
        } else if (rawKey.startsWith("map.")) {
            key = rawKey
                .replace(/^map\.obstacles.*/, "map.obstacles")
                .replace(/^map\.furniture.*/, "map.furniture");
        } else {
            key = "form";
        }

        (mapped[key] ??= []).push(...clean);
    }

    return mapped;
}

export function normalizeRoomFieldErrors(
    errors: Record<string, string[]> | undefined,
): Record<string, string[]> {
    if (!errors) {
        return {};
    }

    const mapped: Record<string, string[]> = {};
    for (const [rawKey, messages] of Object.entries(errors)) {
        const clean = messages.filter(Boolean);
        if (clean.length === 0) {
            continue;
        }

        let key = rawKey;
        if (rawKey === "name" || rawKey === "privacy") {
            key = rawKey;
        } else if (rawKey.startsWith("bounds")) {
            key = rawKey === "bounds" ? "bounds" : rawKey;
        } else if (rawKey === "guests_allowed") {
            key = "guestsAllowed";
        } else if (rawKey === "microphone_allowed") {
            key = "microphoneAllowed";
        } else if (rawKey === "camera_allowed") {
            key = "cameraAllowed";
        } else if (rawKey === "screen_share_allowed") {
            key = "screenShareAllowed";
        } else if (rawKey === "recording_allowed") {
            key = "recordingAllowed";
        } else if (rawKey === "member_ids" || rawKey.startsWith("member_ids.")) {
            key = "memberIds";
        } else {
            key = "form";
        }

        (mapped[key] ??= []).push(...clean);
    }

    return mapped;
}
