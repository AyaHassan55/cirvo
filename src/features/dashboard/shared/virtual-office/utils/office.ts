import type {
    OfficeActionError,
    OfficeActionResult,
} from "../types/office-api.types";

export class OfficeRequestError extends Error {
    readonly officeError: OfficeActionError;

    constructor(error: OfficeActionError) {
        super(error.message);
        this.name = "OfficeRequestError";
        this.officeError = error;
    }
}

export function unwrapOfficeResult<T>(result: OfficeActionResult<T>): T {
    if (!result.success) {
        throw new OfficeRequestError(result.error);
    }
    return result.data;
}

export function toOfficeError(error: unknown): OfficeActionError {
    if (error instanceof OfficeRequestError) {
        return error.officeError;
    }
    return {
        code: "SERVER_ERROR",
        message: "Unexpected office error.",
    };
}

const SCREEN_SHARE_SOURCES = [
    "screen_share",
    "screen-share",
    "screenshare",
    "screen",
    "screensharevideo",
];

const MICROPHONE_SOURCES = [
    "microphone",
    "mic",
    "audio",
    "voice",
    "microphoneaudio",
];

const CAMERA_SOURCES = ["camera", "video", "webcam", "cameravideo"];

function matchesSource(
    sources: readonly string[],
    allowed: readonly string[],
): boolean {
    if (sources.includes("*") || sources.includes("all")) {
        return true;
    }
    return sources.some((source) => allowed.includes(source));
}

export function canUseMicrophone(sources: readonly string[]): boolean {
    return matchesSource(sources, MICROPHONE_SOURCES);
}

export function canUseCamera(sources: readonly string[]): boolean {
    return matchesSource(sources, CAMERA_SOURCES);
}

export function canUseScreenShare(sources: readonly string[]): boolean {
    return matchesSource(sources, SCREEN_SHARE_SOURCES);
}

export function getInitials(name: string): string {
    const parts = name
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2);
    if (parts.length === 0) {
        return "?";
    }
    return parts.map((part) => part[0]?.toUpperCase() ?? "").join("");
}

const AVATAR_COLORS = [
    "bg-violet-500",
    "bg-amber-600",
    "bg-rose-600",
    "bg-teal-600",
    "bg-emerald-600",
    "bg-blue-600",
    "bg-cyan-600",
    "bg-indigo-600",
];

export function getAvatarColor(seed: string): string {
    let hash = 0;
    for (let index = 0; index < seed.length; index += 1) {
        hash = (hash * 31 + seed.charCodeAt(index)) >>> 0;
    }
    return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

const PLACE_NAME_KEYS = [
    "name",
    "label",
    "title",
    "room_name",
    "roomName",
    "workspace_name",
    "workspaceName",
] as const;

const PLACE_STRING_KEYS = [
    ...PLACE_NAME_KEYS,
    "room",
    "workspace",
    "place",
    "location",
] as const;

function firstString(
    record: Record<string, unknown>,
    keys: readonly string[],
): string | null {
    for (const key of keys) {
        const value = record[key];
        if (typeof value === "string" && value.trim().length > 0) {
            return value.trim();
        }
    }
    return null;
}

/**
 * `place` is documented only as `object | null`; its internal fields are not
 * confirmed yet. Read only string display labels that are actually present
 * and fall back to the localized generic office label otherwise.
 */
export function getPresencePlaceLabel(
    place: Record<string, unknown> | null,
    fallback: string,
): string {
    if (!place) {
        return fallback;
    }

    const nestedRoom =
        typeof place.room === "object" && place.room !== null
            ? (place.room as Record<string, unknown>)
            : null;
    const nestedWorkspace =
        typeof place.workspace === "object" && place.workspace !== null
            ? (place.workspace as Record<string, unknown>)
            : null;

    const roomLabel =
        (nestedRoom ? firstString(nestedRoom, PLACE_NAME_KEYS) : null) ??
        (typeof place.room === "string" && place.room.trim().length > 0
            ? place.room.trim()
            : null) ??
        firstString(place, ["room_name", "roomName"]);
    const workspaceLabel =
        (nestedWorkspace
            ? firstString(nestedWorkspace, PLACE_NAME_KEYS)
            : null) ??
        (typeof place.workspace === "string" &&
        place.workspace.trim().length > 0
            ? place.workspace.trim()
            : null) ??
        firstString(place, ["workspace_name", "workspaceName"]);

    if (roomLabel && workspaceLabel) {
        return `${workspaceLabel} · ${roomLabel}`;
    }

    return roomLabel ?? workspaceLabel ?? firstString(place, PLACE_STRING_KEYS) ?? fallback;
}
