export interface OfficeParticipant {
    id: string;
    name: string;
    initials: string;
    location: string;
    avatarColor: string;
    isOnline: boolean;
    isLocal?: boolean;
    isSpeaking?: boolean;
    micMuted?: boolean;
    cameraOn?: boolean;
    role?: string | null;
    presenceStatus?: string | null;
}

export interface AccessLinkSettings {
    type: AccessLinkType;
    room: string;
    expiresAt: string;
    participantCap: number;
    hostApproval: boolean;
    microphone: boolean;
    camera: boolean;
    screenShare: boolean;
    chat: boolean;
}

export type AccessLinkType = "private" | "guest" | "invite" | "passwordless";
