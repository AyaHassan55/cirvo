import type { WorldPresenceParticipant } from "../types/office-connection.types";

/**
 * Tolerant world message adapter.
 *
 * The backend world protocol/framing is not documented in the repository yet.
 * All assumptions about world message names/shapes are isolated here so the
 * adapter can be replaced once the server contract is confirmed.
 */
export type WorldProtocolEvent =
    | {
          type: "presence_snapshot";
          participants: WorldPresenceParticipant[];
      }
    | {
          type: "participant_joined" | "participant_updated";
          participant: WorldPresenceParticipant;
      }
    | {
          type: "participant_left";
          id: string;
      }
    | {
          type: "self_room";
          roomId: string | null;
      };

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeEventName(value: unknown): string {
    if (typeof value !== "string") {
        return "";
    }
    return value
        .trim()
        .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
        .replace(/[^a-zA-Z0-9]+/g, "_")
        .toLowerCase();
}

function readString(
    record: Record<string, unknown>,
    keys: readonly string[],
): string | null {
    for (const key of keys) {
        const value = record[key];
        if (typeof value === "string" && value.trim().length > 0) {
            return value.trim();
        }
        if (typeof value === "number" && Number.isFinite(value)) {
            return String(value);
        }
    }
    return null;
}

function readRecord(
    record: Record<string, unknown>,
    keys: readonly string[],
): Record<string, unknown> | null {
    for (const key of keys) {
        const value = record[key];
        if (isRecord(value)) {
            return value;
        }
    }
    return null;
}

function parseParticipant(
    value: unknown,
): WorldPresenceParticipant | null {
    if (!isRecord(value)) {
        return null;
    }
    const user = readRecord(value, ["user", "profile"]);
    const id =
        readString(value, [
            "id",
            "identity",
            "participant_id",
            "participantId",
            "user_id",
            "userId",
        ]) ?? (user ? readString(user, ["id"]) : null);
    if (!id) {
        return null;
    }
    const name =
        readString(value, [
            "name",
            "display_name",
            "displayName",
            "full_name",
            "username",
        ]) ??
        (user
            ? readString(user, ["name", "display_name", "displayName"])
            : null) ??
        id;
    const rawRoom = value.room_id ?? value.roomId ?? value.room;
    let roomId: string | null | undefined;
    if (typeof rawRoom === "string") {
        roomId = rawRoom.length > 0 ? rawRoom : null;
    } else if (rawRoom === null) {
        roomId = null;
    } else if (isRecord(rawRoom)) {
        roomId = readString(rawRoom, ["id", "name"]);
    }
    const mutedValue = value.mic_muted ?? value.micMuted ?? value.muted;
    return {
        id,
        name,
        ...(roomId !== undefined ? { roomId } : {}),
        ...(typeof mutedValue === "boolean" ? { micMuted: mutedValue } : {}),
    };
}

function parseParticipants(
    value: unknown,
): WorldPresenceParticipant[] | null {
    if (!Array.isArray(value)) {
        return null;
    }
    const participants: WorldPresenceParticipant[] = [];
    for (const item of value) {
        const parsed = parseParticipant(item);
        if (parsed) {
            participants.push(parsed);
        }
    }
    return participants;
}

export function parseWorldMessage(raw: string): WorldProtocolEvent | null {
    let decoded: unknown;
    try {
        decoded = JSON.parse(raw);
    } catch {
        return null;
    }
    if (!isRecord(decoded)) {
        return null;
    }

    const eventName = normalizeEventName(
        decoded.type ?? decoded.event ?? decoded.kind ?? decoded.action,
    );
    const payload =
        readRecord(decoded, ["data", "payload", "body"]) ?? decoded;

    if (
        eventName.includes("presence") ||
        eventName.includes("participants") ||
        eventName.includes("snapshot") ||
        eventName.includes("room_state") ||
        eventName.includes("room_state_sync")
    ) {
        const participants = parseParticipants(
            payload.participants ?? decoded.participants,
        );
        if (participants) {
            return { type: "presence_snapshot", participants };
        }
    }

    if (
        eventName.includes("join") ||
        eventName.includes("connected") ||
        eventName.includes("updated") ||
        eventName.includes("moved")
    ) {
        const participantSource =
            payload.participant ?? payload.member ?? payload.user ?? payload;
        const participant = parseParticipant(participantSource);
        if (participant) {
            return {
                type: eventName.includes("updated") || eventName.includes("moved")
                    ? "participant_updated"
                    : "participant_joined",
                participant,
            };
        }
    }

    if (
        eventName.includes("left") ||
        eventName.includes("leave") ||
        eventName.includes("disconnect") ||
        eventName.includes("removed")
    ) {
        const participantRecord = isRecord(payload.participant)
            ? payload.participant
            : payload;
        const id = readString(participantRecord, [
            "id",
            "identity",
            "participant_id",
            "participantId",
            "user_id",
            "userId",
        ]);
        if (id) {
            return { type: "participant_left", id };
        }
    }

    if (eventName.includes("self") || eventName.includes("room")) {
        const rawRoom = payload.room_id ?? payload.roomId ?? payload.room;
        if (rawRoom === null) {
            return { type: "self_room", roomId: null };
        }
        if (typeof rawRoom === "string") {
            return {
                type: "self_room",
                roomId: rawRoom.length > 0 ? rawRoom : null,
            };
        }
        if (isRecord(rawRoom)) {
            return {
                type: "self_room",
                roomId: readString(rawRoom, ["id", "name"]),
            };
        }
    }

    return null;
}
