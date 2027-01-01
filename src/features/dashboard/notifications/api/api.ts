import "server-only";

import {
    fetchAuth,
    invalidFeatureResponse,
    isRecord,
    readApiId,
    readApiListArray,
    readApiNumber,
    readApiString,
} from "@/lib/auth/api-client";

import type {
    DashboardNotification,
    MarkNotificationsReadPayload,
    NotificationsResult,
} from "../types";

function parseNotification(
    value: unknown,
    status: number,
): DashboardNotification {
    if (!isRecord(value)) {
        throw invalidFeatureResponse("notifications", status);
    }

    const id = readApiId(value.id);
    const type = readApiString(value.type);
    if (!id || !type) {
        throw invalidFeatureResponse("notifications", status);
    }

    return {
        id,
        type,
        data: isRecord(value.data) ? value.data : {},
        readAt: readApiString(value.read_at) ?? readApiString(value.readAt),
        createdAt:
            readApiString(value.created_at) ?? readApiString(value.createdAt),
        subjectId: readApiId(value.subject_id) ?? readApiId(value.subjectId),
    };
}

export async function getOrganizationNotifications(
    organizationId: string,
): Promise<NotificationsResult> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/notifications`,
        { method: "GET", cache: "no-store" },
    );
    const payload: unknown = await response.json().catch(() => null);

    if (!isRecord(payload)) {
        throw invalidFeatureResponse("notifications", response.status);
    }

    const rawItems = readApiListArray(
        payload,
        "notifications",
        response.status,
    );
    const meta = isRecord(payload.meta) ? payload.meta : {};
    const unreadCount = Math.max(
        0,
        Math.trunc(readApiNumber(meta.unread) ?? 0),
    );

    const seenIds = new Set<string>();
    const items: DashboardNotification[] = [];
    for (const rawItem of rawItems) {
        const notification = parseNotification(rawItem, response.status);
        if (seenIds.has(notification.id)) continue;
        seenIds.add(notification.id);
        items.push(notification);
    }

    return { items, unreadCount };
}

export async function markOrganizationNotificationsRead(
    organizationId: string,
    input: MarkNotificationsReadPayload = {},
): Promise<void> {
    const ids = Array.from(
        new Set(
            (input.ids ?? [])
                .map((id) => id.trim())
                .filter((id) => id.length > 0),
        ),
    );

    // Contract: `{ ids: [...] }` marks specific notifications, `{}` marks all.
    const body = ids.length > 0 ? { ids } : {};

    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/notifications/read`,
        {
            method: "POST",
            cache: "no-store",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        },
    );

    // The endpoint may return 204 No Content or a JSON acknowledgement.
    if (response.status === 204) return;
}
