export type WorldConnectionPhase =
    | "idle"
    | "requesting_token"
    | "connecting"
    | "connected"
    | "disconnected"
    | "error";

export type MediaConnectionPhase =
    | "idle"
    | "requesting_token"
    | "connecting"
    | "connected"
    | "reconnecting"
    | "disconnected"
    | "error";

export type OfficeConnectionPhase =
    | "loading"
    | "requesting_world_token"
    | "connecting_world"
    | "world_connected"
    | "requesting_media_token"
    | "connecting_livekit"
    | "livekit_connected"
    | "reconnecting"
    | "guest_waiting_admission"
    | "guest_admitted"
    | "connection_error"
    | "session_expired"
    | "left";

export interface WorldPresenceParticipant {
    id: string;
    name: string;
    roomId?: string | null;
    micMuted?: boolean;
}

export interface MediaParticipantSnapshot {
    identity: string;
    name: string;
    isLocal: boolean;
    isSpeaking: boolean;
    micEnabled: boolean;
    cameraEnabled: boolean;
    screenSharing: boolean;
    cameraTrack: MediaStreamTrack | null;
    screenTrack: MediaStreamTrack | null;
    audioTrack: MediaStreamTrack | null;
}

export interface MediaRoomSnapshot {
    phase: MediaConnectionPhase;
    participants: MediaParticipantSnapshot[];
    localMicEnabled: boolean;
    localCameraEnabled: boolean;
    localScreenShareEnabled: boolean;
    canScreenShare: boolean;
    host: boolean;
    /** LiveKit room id/name returned by the media token. */
    roomId: string | null;
    roomName: string | null;
    /** UI meeting room id used to request the token (`null` = open area). */
    meetingRoomId: string | null;
}
