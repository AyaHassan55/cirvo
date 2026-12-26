import "server-only";

import {
  appendQueryParam,
  assertApiRecord,
  fetchAuth,
  invalidFeatureResponse,
  isRecord,
  readApiBoolean,
  readApiId,
  readApiListArray,
  readApiNumber,
  readApiString,
  unwrapApiData,
} from "@/lib/auth/api-client";

import type {
  ReportDeliveryFilters,
  ReportDeliveryListResult,
  ReportDeliveryRecord,
  ReportRecipient,
  ReportRecipientInput,
  ReportSettings,
  ReportSettingsInput,
  ReportWeekday,
} from "../types";

function parseReportWeekday(
    value: unknown,
    status: number,
): ReportWeekday {
    const parsed = readApiNumber(value);
    if (
        parsed === null ||
        !Number.isInteger(parsed) ||
        parsed < 1 ||
        parsed > 7
    ) {
        throw invalidFeatureResponse("report settings", status);
    }
    return parsed as ReportWeekday;
}

function parseReportSendTime(value: unknown, status: number): string {
    const text = readApiString(value);
    if (!text || !/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(text)) {
        throw invalidFeatureResponse("report settings", status);
    }
    return text.slice(0, 5);
}

function parseReportSettings(
    payload: unknown,
    status: number,
): ReportSettings {
    const root = assertApiRecord(
        unwrapApiData(payload),
        "report settings",
        status,
    );
    const sendTime = parseReportSendTime(
        root.send_time ?? root.sendTime,
        status,
    );
    const weeklyDay = parseReportWeekday(
        root.weekly_day ?? root.weeklyDay,
        status,
    );
    return { sendTime, weeklyDay };
}

export async function getOrganizationReportSettings(
    organizationId: string,
): Promise<ReportSettings> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/report-settings`,
        { method: "GET", cache: "no-store" },
    );
    const payload: unknown = await response.json().catch(() => null);
    return parseReportSettings(payload, response.status);
}

export async function updateOrganizationReportSettings(
    organizationId: string,
    input: ReportSettingsInput,
): Promise<ReportSettings> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/report-settings`,
        {
            method: "PUT",
            cache: "no-store",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                send_time: input.sendTime,
                weekly_day: input.weeklyDay,
            }),
        },
    );
    if (response.status === 204) {
        return input;
    }
    const payload: unknown = await response.json().catch(() => null);
    if (payload === null) {
        throw invalidFeatureResponse("report settings", response.status);
    }
    return parseReportSettings(payload, response.status);
}

function parseReportRecipient(
    value: unknown,
    status: number,
): ReportRecipient {
    const record = assertApiRecord(value, "report recipient", status);
    const id = readApiId(record.id);
    const email = readApiString(record.email);
    const dailySummary = readApiBoolean(
        record.daily_summary ?? record.dailySummary,
    );
    const weeklySummary = readApiBoolean(
        record.weekly_summary ?? record.weeklySummary,
    );
    const alerts = readApiBoolean(record.alerts);
    if (
        !id ||
        !email ||
        dailySummary === null ||
        weeklySummary === null ||
        alerts === null
    ) {
        throw invalidFeatureResponse("report recipient", status);
    }
    return {
        id,
        email,
        dailySummary,
        weeklySummary,
        alerts,
    };
}

export async function getOrganizationReportRecipients(
    organizationId: string,
): Promise<ReportRecipient[]> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/report-recipients`,
        { method: "GET", cache: "no-store" },
    );
    const payload: unknown = await response.json().catch(() => null);
    const items = readApiListArray(payload, "report recipients", response.status);
    return items.map((item) => parseReportRecipient(item, response.status));
}

export async function createOrganizationReportRecipient(
    organizationId: string,
    input: ReportRecipientInput,
): Promise<ReportRecipient> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/report-recipients`,
        {
            method: "POST",
            cache: "no-store",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email: input.email,
                daily_summary: input.dailySummary,
                weekly_summary: input.weeklySummary,
                alerts: input.alerts,
            }),
        },
    );
    const payload: unknown = await response.json().catch(() => null);
    return parseReportRecipient(
        unwrapApiData(payload),
        response.status,
    );
}

export async function updateOrganizationReportRecipient(
    organizationId: string,
    recipientId: string,
    input: ReportRecipientInput,
): Promise<ReportRecipient> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/report-recipients/${encodeURIComponent(recipientId)}`,
        {
            method: "PUT",
            cache: "no-store",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email: input.email,
                daily_summary: input.dailySummary,
                weekly_summary: input.weeklySummary,
                alerts: input.alerts,
            }),
        },
    );
    const payload: unknown = await response.json().catch(() => null);
    return parseReportRecipient(
        unwrapApiData(payload),
        response.status,
    );
}

export async function deleteOrganizationReportRecipient(
    organizationId: string,
    recipientId: string,
): Promise<void> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/report-recipients/${encodeURIComponent(recipientId)}`,
        { method: "DELETE", cache: "no-store" },
    );
    if (response.status !== 204) {
        throw invalidFeatureResponse("report recipient deletion", response.status);
    }
}

function parseReportDeliveryRecord(
    value: unknown,
    status: number,
): ReportDeliveryRecord {
    if (typeof value === "string") {
        // The documented GET response is ambiguous (`string[]`). Keep raw
        // strings displayable instead of fabricating structured fields.
        return {
            id: null,
            kind: null,
            status: null,
            recipientEmail: null,
            createdAt: null,
            scheduledFor: null,
            sentAt: null,
            error: null,
            raw: value,
        };
    }
    const record = assertApiRecord(value, "report delivery", status);
    const recipient = isRecord(record.recipient) ? record.recipient : null;
    return {
        id: readApiId(record.id),
        kind:
            readApiString(record.kind) ??
            readApiString(record.report_kind),
        status: readApiString(record.status),
        recipientEmail:
            readApiString(record.recipient_email) ??
            readApiString(record.email) ??
            (recipient ? readApiString(recipient.email) : null),
        createdAt:
            readApiString(record.created_at) ??
            readApiString(record.createdAt),
        scheduledFor:
            readApiString(record.scheduled_for) ??
            readApiString(record.scheduledFor),
        sentAt:
            readApiString(record.sent_at) ??
            readApiString(record.delivered_at),
        error:
            readApiString(record.error) ??
            readApiString(record.error_message),
        raw: record,
    };
}

export async function getOrganizationReportDeliveries(
    organizationId: string,
    filters: ReportDeliveryFilters = {},
): Promise<ReportDeliveryListResult> {
    const query = new URLSearchParams();
    appendQueryParam(query, "kind", filters.kind);
    appendQueryParam(query, "status", filters.status);
    const suffix = query.toString() ? `?${query.toString()}` : "";
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/report-deliveries${suffix}`,
        { method: "GET", cache: "no-store" },
    );
    const payload: unknown = await response.json().catch(() => null);
    const items = readApiListArray(payload, "report deliveries", response.status);
    return {
        items: items.map((item) =>
            parseReportDeliveryRecord(item, response.status),
        ),
    };
}
