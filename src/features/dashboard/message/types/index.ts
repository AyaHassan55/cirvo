import type { MemberAvatar } from "@/features/dashboard/members/types";

export type ConversationKind =
    | "general"
    | "mentors"
    | "team"
    | "room"
    | "direct";

export interface ConversationParticipant {
    id: string;
    name: string;
    role: string | null;
    avatar: MemberAvatar | null;
}

export interface ConversationMessage {
    id: string;
    body: string;
    sender: ConversationParticipant | null;
    createdAt: string | null;
}

export interface Conversation {
    id: string;
    kind: ConversationKind;
    name: string;
    teamId: string | null;
    roomId: string | null;
    other: ConversationParticipant | null;
    lastMessage: ConversationMessage | null;
    unreadCount: number;
    lastMessageAt: string | null;
}

export interface ConversationListResult {
    items: Conversation[];
}

export interface ConversationMessagesResult {
    items: ConversationMessage[];
}

export interface ConversationMessagesQuery {
    before?: number;
    after?: number;
}

export interface CreateConversationPayload {
    membershipId: string;
}

export interface CreateConversationResult {
    /** Actual id when the backend returns one; the documented response is `{}`. */
    id: string | null;
}

export interface CreateConversationVariables {
    membershipId: string;
    memberUserId: string;
}

export interface CreateConversationOutcome {
    conversationId: string | null;
}

export interface SendMessagePayload {
    conversationId: string;
    body: string;
}

export interface RoomConversationQuery {
    workspaceId: string;
    roomId: string;
}

export interface RoomConversationResult {
    conversation: Conversation | null;
}

export type MessagesFeedbackKey =
    | "loadFailed"
    | "messagesLoadFailed"
    | "membersLoadFailed"
    | "sendFailed"
    | "createFailed"
    | "conversationReady"
    | "createdSelectFromList"
    | "validation"
    | "messageTooLong"
    | "unauthorized"
    | "forbidden"
    | "rateLimited"
    | "networkError"
    | "noOrganization"
    | "notFound"
    | "retry"
    | "retrying";
