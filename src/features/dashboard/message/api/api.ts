import "server-only";

import {
    appendQueryParam,
    assertApiRecord,
    fetchAuth,
    invalidFeatureResponse,
    isRecord,
    parseMemberAvatar,
    readApiId,
    readApiListArray,
    readApiNumber,
    readApiString,
    unwrapApiData,
} from "@/lib/auth/api-client";

import type {
    Conversation,
    ConversationKind,
    ConversationListResult,
    ConversationMessage,
    ConversationMessagesQuery,
    ConversationMessagesResult,
    ConversationParticipant,
    CreateConversationPayload,
    CreateConversationResult,
    RoomConversationResult,
    SendMessagePayload,
} from "../types";

const CONVERSATION_KINDS: readonly ConversationKind[] = [
    "general",
    "mentors",
    "team",
    "room",
    "direct",
];

function isConversationKind(value: string): value is ConversationKind {
    return (CONVERSATION_KINDS as readonly string[]).includes(value);
}

function parseConversationParticipant(
    value: unknown,
): ConversationParticipant | null {
    if (!isRecord(value)) {
        return null;
    }

    const id = readApiId(value.id);
    if (!id) {
        return null;
    }

    return {
        id,
        name: readApiString(value.name) ?? "",
        role: readApiString(value.role),
        avatar: parseMemberAvatar(value.avatar),
    };
}

function parseConversationMessage(
    value: unknown,
    status: number,
): ConversationMessage {
    if (!isRecord(value)) {
        // The documented messages response only shows `data: ["string"]`.
        // Do not fabricate message fields; surface the contract mismatch.
        throw invalidFeatureResponse("conversation messages", status);
    }

    const record = assertApiRecord(value, "conversation message", status);
    const id = readApiId(record.id);
    const body = readApiString(record.body);
    if (!id || body === null) {
        throw invalidFeatureResponse("conversation messages", status);
    }

    return {
        id,
        body,
        sender: parseConversationParticipant(record.sender),
        createdAt:
            readApiString(record.created_at) ?? readApiString(record.createdAt),
    };
}

function parseConversation(value: unknown, status: number): Conversation {
    const record = assertApiRecord(value, "conversation", status);
    const id = readApiId(record.id);
    const rawKind = readApiString(record.kind)?.trim().toLowerCase() ?? null;

    if (!id || !rawKind || !isConversationKind(rawKind)) {
        throw invalidFeatureResponse("conversations", status);
    }

    const other = parseConversationParticipant(record.other);
    const rawLastMessage =
        record.last_message ?? record.lastMessage ?? null;
    const lastMessage =
        rawLastMessage === null || rawLastMessage === undefined
            ? null
            : parseConversationMessage(rawLastMessage, status);
    const unreadCount =
        readApiNumber(record.unread_count) ??
        readApiNumber(record.unreadCount) ??
        0;

    return {
        id,
        kind: rawKind,
        name: readApiString(record.name) ?? other?.name ?? "",
        teamId: readApiId(record.team_id) ?? readApiId(record.teamId),
        roomId: readApiId(record.room_id) ?? readApiId(record.roomId),
        other,
        lastMessage,
        unreadCount: Math.max(0, Math.trunc(unreadCount)),
        lastMessageAt:
            readApiString(record.last_message_at) ??
            readApiString(record.lastMessageAt),
    };
}

export async function getOrganizationConversations(
    organizationId: string,
): Promise<ConversationListResult> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/conversations`,
        { method: "GET", cache: "no-store" },
    );
    const payload: unknown = await response.json().catch(() => null);
    const items = readApiListArray(payload, "conversations", response.status);

    return {
        items: items.map((item) => parseConversation(item, response.status)),
    };
}

export async function createOrganizationConversation(
    organizationId: string,
    input: CreateConversationPayload,
): Promise<CreateConversationResult> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/conversations`,
        {
            method: "POST",
            cache: "no-store",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ membership_id: input.membershipId }),
        },
    );

    if (response.status === 204) {
        return { id: null };
    }

    const payload: unknown = await response.json().catch(() => null);
    const data = unwrapApiData(payload);

    return { id: isRecord(data) ? readApiId(data.id) : null };
}

export async function getOrganizationConversationMessages(
    organizationId: string,
    conversationId: string,
    query: ConversationMessagesQuery = {},
): Promise<ConversationMessagesResult> {
    const search = new URLSearchParams();
    appendQueryParam(search, "after", query.after);
    appendQueryParam(search, "before", query.before);
    const suffix = search.toString() ? `?${search.toString()}` : "";

    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/conversations/${encodeURIComponent(conversationId)}/messages${suffix}`,
        { method: "GET", cache: "no-store" },
    );
    const payload: unknown = await response.json().catch(() => null);
    const items = readApiListArray(
        payload,
        "conversation messages",
        response.status,
    );

    const seenIds = new Set<string>();
    const messages: ConversationMessage[] = [];
    for (const item of items) {
        const message = parseConversationMessage(item, response.status);
        if (seenIds.has(message.id)) continue;
        seenIds.add(message.id);
        messages.push(message);
    }

    return { items: messages };
}

export async function sendOrganizationConversationMessage(
    organizationId: string,
    input: SendMessagePayload,
): Promise<ConversationMessage> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/conversations/${encodeURIComponent(input.conversationId)}/messages`,
        {
            method: "POST",
            cache: "no-store",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ body: input.body }),
        },
    );
    const payload: unknown = await response.json().catch(() => null);
    const data = unwrapApiData(payload);

    return parseConversationMessage(data, response.status);
}

export async function getOrganizationRoomConversation(
    organizationId: string,
    workspaceId: string,
    roomId: string,
): Promise<RoomConversationResult> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/workspaces/${encodeURIComponent(workspaceId)}/rooms/${encodeURIComponent(roomId)}/conversation`,
        { method: "GET", cache: "no-store" },
    );
    const payload: unknown = await response.json().catch(() => null);
    const data = unwrapApiData(payload);

    if (data === null || data === undefined) {
        return { conversation: null };
    }

    if (isRecord(data) && Object.keys(data).length === 0) {
        return { conversation: null };
    }

    return { conversation: parseConversation(data, response.status) };
}
