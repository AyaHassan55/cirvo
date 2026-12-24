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
    type: string;
    room: string;
    expiresAt: string;
    participantCap: number;
    hostApproval: boolean;
    microphone: boolean;
    camera: boolean;
    screenShare: boolean;
    chat: boolean;
}
