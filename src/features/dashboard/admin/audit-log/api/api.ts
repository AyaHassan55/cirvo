import "server-only";

import {
  appendQueryParam,
  fetchAuth,
  invalidFeatureResponse,
  isRecord,
  readApiId,
  readApiListArray,
  readApiString,
} from "@/lib/auth/api-client";

import type { AuditLogEntry, AuditLogFilters, AuditLogListResult } from "../types/audit-log.types";

function parseAuditLogEntry(value: unknown, status: number): AuditLogEntry {
  if (typeof value === "string") {
    return {
      id: null,
      action: null,
      targetType: null,
      targetId: null,
      actorUserId: null,
      createdAt: null,
      raw: value,
    };
  }
  if (!isRecord(value)) {
    throw invalidFeatureResponse("audit logs", status);
  }
  return {
    id: readApiId(value.id),
    action: readApiString(value.action),
    targetType: readApiString(value.target_type) ?? readApiString(value.targetType),
    targetId: readApiString(value.target_id) ?? readApiString(value.targetId),
    actorUserId: readApiString(value.actor_user_id) ?? readApiString(value.actorUserId),
    createdAt: readApiString(value.created_at) ?? readApiString(value.createdAt),
    raw: value,
  };
}

export async function getOrganizationAuditLogs(
  organizationId: string,
  filters: AuditLogFilters = {},
): Promise<AuditLogListResult> {
  const query = new URLSearchParams();
  appendQueryParam(query, "action", filters.action);
  appendQueryParam(query, "target_type", filters.targetType);
  appendQueryParam(query, "target_id", filters.targetId);
  appendQueryParam(query, "actor_user_id", filters.actorUserId);
  appendQueryParam(query, "from", filters.from);
  appendQueryParam(query, "to", filters.to);
  const suffix = query.toString() ? `?${query.toString()}` : "";
  const { response } = await fetchAuth(
    `/orgs/${encodeURIComponent(organizationId)}/audit-logs${suffix}`,
    { method: "GET", cache: "no-store" },
  );
  const payload: unknown = await response.json().catch(() => null);
  const items = readApiListArray(payload, "audit logs", response.status);
  return {
    items: items.map((item) => parseAuditLogEntry(item, response.status)),
  };
}