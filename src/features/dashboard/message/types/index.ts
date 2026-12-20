
export type ConversationType = "channel" | "direct";

export interface Conversation {
    id: string;
    type: ConversationType;
    name: string;
    nameKey?: string;
    initials?: string;
    avatarClassName?: string;
}

export interface ChatMessage {
    id: string;
    sender: string;
    initials: string;
    time: string;
    textKey?: string;
    text?: string;
    isOwn: boolean;
    avatarClassName?: string;
}
