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
  AttendanceCleanupSummary,
  AttendanceDashboardSummary,
  AttendanceRecordFilters,
  AttendanceRecordListResult,
  AttendanceRecordResource,
  AttendanceRole,
  AttendanceStatus,
  CorrectionRequestAttendanceSummary,
  CorrectionRequestItem,
  CorrectionRequestListResult,
  CorrectionRequestParty,
  DismissCorrectionRequestInput,
} from "../types";

function normalizeAttendanceStatus(value: string): AttendanceStatus | null {
    const normalized = value.trim().toLowerCase().replace(/[\s-]+/g, "_");
    switch (normalized) {
        case "on_time":
        case "ontime":
            return "ontime";
        case "late":
            return "late";
        case "pending":
        case "pending_review":
            return "pending";
        case "excused":
            return "excused";
        case "absent":
            return "absent";
        case "partial":
            return "partial";
        default:
            return null;
    }
}

function normalizeAttendanceRole(value: string | null): AttendanceRole | null {
    if (!value) return null;
    const normalized = value.trim().toLowerCase();
    if (normalized === "mentor") return "mentor";
    if (normalized === "student") return "student";
    return null;
}

function parseAttendanceRecord(
    value: unknown,
    status: number,
): AttendanceRecordResource {
    const record = assertApiRecord(value, "attendance", status);
    const session = isRecord(record.scheduled_session)
        ? record.scheduled_session
        : isRecord(record.session)
          ? record.session
          : record;
    const membership = isRecord(session.membership)
        ? session.membership
        : isRecord(record.membership)
          ? record.membership
          : null;
    const user = membership && isRecord(membership.user) ? membership.user : null;
    const team = isRecord(session.team)
        ? session.team
        : isRecord(record.team)
          ? record.team
          : null;

    const id = readApiId(record.id) ?? readApiId(session.id);
    const rawStatus =
        readApiString(record.status) ??
        readApiString(record.calculated_status);
    if (!id || !rawStatus) {
        throw invalidFeatureResponse("attendance", status);
    }

    const attendanceStatus = normalizeAttendanceStatus(rawStatus);
    if (!attendanceStatus) {
        throw invalidFeatureResponse("attendance", status);
    }

    const startsAt =
        readApiString(session.starts_at) ?? readApiString(record.starts_at);
    const localDate =
        readApiString(session.local_date) ??
        readApiString(record.local_date) ??
        (startsAt ? startsAt.slice(0, 10) : null);
    if (!localDate) {
        throw invalidFeatureResponse("attendance", status);
    }

    const rawRole =
        readApiString(membership?.role) ??
        readApiString(session.role) ??
        readApiString(record.role);

    return {
        id,
        status: attendanceStatus,
        rawStatus,
        membershipId: readApiId(membership?.id),
        memberId: readApiId(user?.id),
        memberName:
            readApiString(user?.name) ??
            readApiString(record.member_name) ??
            readApiString(record.user_name) ??
            "",
        memberRole: normalizeAttendanceRole(rawRole),
        memberPhone:
            readApiString(user?.phone) ??
            readApiString(record.member_phone) ??
            readApiString(record.phone) ??
            null,
        teamName:
            readApiString(team?.name) ??
            readApiString(record.team_name) ??
            readApiString(session.team_name) ??
            null,
        scheduleName:
            readApiString(session.schedule_name) ??
            readApiString(record.schedule_name) ??
            (isRecord(session.schedule)
                ? readApiString(session.schedule.name)
                : null),
        localDate,
        startsAt,
        endsAt: readApiString(session.ends_at) ?? readApiString(record.ends_at),
        timezone:
            readApiString(session.timezone) ?? readApiString(record.timezone),
        firstJoinAt:
            readApiString(record.first_join_at) ??
            readApiString(record.firstJoinAt),
        lastLeaveAt:
            readApiString(record.last_leave_at) ??
            readApiString(record.lastLeaveAt),
        countedLateSeconds:
            readApiNumber(record.counted_late_seconds) ??
            readApiNumber(record.countedLateSeconds) ??
            0,
        connectedSeconds:
            readApiNumber(record.connected_seconds) ??
            readApiNumber(record.connectedSeconds) ??
            0,
        disconnectedSeconds:
            readApiNumber(record.disconnected_seconds) ??
            readApiNumber(record.disconnectedSeconds) ??
            0,
        disconnectCount:
            readApiNumber(record.disconnect_count) ??
            readApiNumber(record.disconnectCount) ??
            0,
        earlyLeaveSeconds:
            readApiNumber(record.early_leave_seconds) ??
            readApiNumber(record.earlyLeaveSeconds) ??
            0,
        finalizedAt:
            readApiString(record.finalized_at) ??
            readApiString(record.finalizedAt),
        corrected: readApiBoolean(record.corrected) ?? false,
    };
}

export async function getOrganizationAttendanceRecords(
    organizationId: string,
    filters: AttendanceRecordFilters = {},
): Promise<AttendanceRecordListResult> {
    const query = new URLSearchParams();
    appendQueryParam(query, "from", filters.from);
    appendQueryParam(query, "to", filters.to);
    if (filters.status && filters.status !== "all") {
        query.set("status", filters.status === "ontime" ? "on_time" : filters.status);
    }
    if (filters.role && filters.role !== "all") {
        query.set("role", filters.role);
    }
    const suffix = query.toString() ? `?${query.toString()}` : "";
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/attendance${suffix}`,
        { method: "GET", cache: "no-store" },
    );
    const payload: unknown = await response.json().catch(() => null);
    const items = readApiListArray(payload, "attendance", response.status);
    return {
        items: items.map((item) => parseAttendanceRecord(item, response.status)),
    };
}

export async function getOrganizationAttendanceDashboard(
    organizationId: string,
    filters: { from?: string; to?: string } = {},
): Promise<AttendanceDashboardSummary> {
    const query = new URLSearchParams();
    appendQueryParam(query, "from", filters.from);
    appendQueryParam(query, "to", filters.to);
    const suffix = query.toString() ? `?${query.toString()}` : "";
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/attendance/dashboard${suffix}`,
        { method: "GET", cache: "no-store" },
    );
    const payload: unknown = await response.json().catch(() => null);
    const root = assertApiRecord(
        unwrapApiData(payload),
        "attendance dashboard",
        response.status,
    );
    if (!isRecord(root.totals)) {
        throw invalidFeatureResponse("attendance dashboard", response.status);
    }
    const totals = root.totals;
    const readTotal = (key: string, fallback = 0): number => {
        const camelKey = key.replace(
            /_([a-z])/g,
            (_, letter: string) => letter.toUpperCase(),
        );
        return (
            readApiNumber(totals[key]) ??
            readApiNumber(totals[camelKey]) ??
            fallback
        );
    };

    const pendingReview =
        readApiNumber(totals.pending_review) ??
        readApiNumber(totals.pendingReview) ??
        readApiNumber(totals.pending) ??
        0;

    const daysRaw = Array.isArray(root.days) ? root.days : [];
    const teamsRaw = Array.isArray(root.teams) ? root.teams : [];

    return {
        from: readApiString(root.from),
        to: readApiString(root.to),
        totals: {
            onTime: readTotal("on_time"),
            late: readTotal("late"),
            absent: readTotal("absent"),
            partial: readTotal("partial"),
            excused: readTotal("excused"),
            pendingReview,
            pending: pendingReview,
            expected: readTotal("expected"),
            punctualityRate:
                readApiNumber(root.punctuality_rate) ??
                readApiNumber(root.punctualityRate) ??
                readApiNumber((totals as Record<string, unknown>).punctuality_rate) ??
                readApiNumber((totals as Record<string, unknown>).punctualityRate),
            attendanceRate:
                readApiNumber(root.attendance_rate) ??
                readApiNumber(root.attendanceRate) ??
                readApiNumber((totals as Record<string, unknown>).attendance_rate) ??
                readApiNumber((totals as Record<string, unknown>).attendanceRate),
            avgCountedLateSeconds:
                readApiNumber(root.avg_counted_late_seconds) ??
                readApiNumber(root.avgCountedLateSeconds) ??
                readApiNumber((totals as Record<string, unknown>).avg_counted_late_seconds) ??
                readApiNumber((totals as Record<string, unknown>).avgCountedLateSeconds),
        },
        days: daysRaw.flatMap((item) => {
            if (!isRecord(item)) return [];
            const date = readApiString(item.date);
            if (!date) return [];
            return [
                {
                    date,
                    onTime: readApiNumber(item.on_time) ?? readApiNumber(item.onTime) ?? 0,
                    late: readApiNumber(item.late) ?? 0,
                    absent: readApiNumber(item.absent) ?? 0,
                    punctualityRate:
                        readApiNumber(item.punctuality_rate) ??
                        readApiNumber(item.punctualityRate),
                },
            ];
        }),
        teams: teamsRaw.flatMap((item) => {
            if (!isRecord(item)) return [];
            const id = readApiId(item.id);
            const name = readApiString(item.name);
            if (!id || !name) return [];
            return [
                {
                    id,
                    name,
                    punctualityRate:
                        readApiNumber(item.punctuality_rate) ??
                        readApiNumber(item.punctualityRate),
                },
            ];
        }),
    };
}

export async function getOrganizationAttendanceExport(
    organizationId: string,
    filters: { from?: string; to?: string } = {},
): Promise<string> {
    const query = new URLSearchParams();
    appendQueryParam(query, "from", filters.from);
    appendQueryParam(query, "to", filters.to);
    const suffix = query.toString() ? `?${query.toString()}` : "";
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/attendance/export${suffix}`,
        { method: "GET", cache: "no-store" },
    );
    return response.text();
}

function parseCorrectionRequestParty(
    value: unknown,
): CorrectionRequestParty | null {
    if (!isRecord(value)) return null;
    const id = readApiId(value.id);
    const name = readApiString(value.name);
    if (!id || !name) return null;
    return { id, name };
}

function parseCorrectionRequestAttendance(
    value: unknown,
): CorrectionRequestAttendanceSummary | null {
    if (!isRecord(value)) return null;
    const membership = isRecord(value.membership) ? value.membership : null;
    const user = membership && isRecord(membership.user) ? membership.user : null;
    const id = readApiId(value.id);
    if (!id) return null;

    return {
        id,
        scheduleName:
            readApiString(value.schedule_name) ??
            readApiString(value.scheduleName),
        localDate: readApiString(value.local_date) ?? readApiString(value.localDate),
        startsAt: readApiString(value.starts_at) ?? readApiString(value.startsAt),
        endsAt: readApiString(value.ends_at) ?? readApiString(value.endsAt),
        timezone: readApiString(value.timezone),
        status: readApiString(value.status),
        memberId: readApiId(user?.id),
        memberName: readApiString(user?.name),
        memberRole: readApiString(membership?.role),
    };
}

function parseCorrectionRequestItem(
    value: unknown,
    status: number,
): CorrectionRequestItem {
    const record = assertApiRecord(value, "correction request", status);
    const id = readApiId(record.id);
    const requestStatus = readApiString(record.status);
    if (!id || !requestStatus) {
        throw invalidFeatureResponse("correction request", status);
    }

    const attendanceValue = isRecord(record.attendance)
        ? record.attendance
        : isRecord(record.attendance_session)
          ? record.attendance_session
          : null;

    return {
        id,
        kind: readApiString(record.kind),
        status: requestStatus,
        reason: readApiString(record.reason) ?? "",
        requestedBy: parseCorrectionRequestParty(record.requested_by),
        attendance: parseCorrectionRequestAttendance(attendanceValue),
        createdAt: readApiString(record.created_at) ?? readApiString(record.createdAt),
        resolvedAt:
            readApiString(record.resolved_at) ?? readApiString(record.resolvedAt),
    };
}

export async function getOrganizationCorrectionRequests(
    organizationId: string,
    filters: { status?: string; attendanceSessionId?: string } = {},
): Promise<CorrectionRequestListResult> {
    const query = new URLSearchParams();
    appendQueryParam(query, "status", filters.status);
    appendQueryParam(
        query,
        "attendance_session_id",
        filters.attendanceSessionId,
    );
    const suffix = query.toString() ? `?${query.toString()}` : "";
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/correction-requests${suffix}`,
        { method: "GET", cache: "no-store" },
    );
    const payload: unknown = await response.json().catch(() => null);
    const items = readApiListArray(payload, "correction requests", response.status);
    return {
        items: items.map((item) =>
            parseCorrectionRequestItem(item, response.status),
        ),
    };
}

export async function dismissOrganizationCorrectionRequest(
    organizationId: string,
    correctionRequestId: string,
    input: Pick<DismissCorrectionRequestInput, "reason">,
): Promise<CorrectionRequestItem | null> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/correction-requests/${encodeURIComponent(correctionRequestId)}/dismiss`,
        {
            method: "POST",
            cache: "no-store",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ reason: input.reason?.trim() || null }),
        },
    );
    if (response.status === 204) {
        return null;
    }
    const payload: unknown = await response.json().catch(() => null);
    if (payload === null) {
        throw invalidFeatureResponse("correction request dismissal", response.status);
    }
    return parseCorrectionRequestItem(
        unwrapApiData(payload),
        response.status,
    );
}

export async function deleteOrganizationAttendanceHistory(
    organizationId: string,
): Promise<AttendanceCleanupSummary> {
    const { response } = await fetchAuth(
        `/orgs/${encodeURIComponent(organizationId)}/attendance/history`,
        { method: "DELETE", cache: "no-store" },
    );
    const payload: unknown = await response.json().catch(() => null);
    const root = assertApiRecord(
        unwrapApiData(payload),
        "attendance cleanup",
        response.status,
    );
    const sessions = readApiNumber(root.sessions);
    const presence = readApiNumber(root.presence);
    const events = readApiNumber(root.events);
    const before = readApiString(root.before);
    if (
        sessions === null ||
        presence === null ||
        events === null ||
        before === null
    ) {
        throw invalidFeatureResponse("attendance cleanup", response.status);
    }
    return { sessions, presence, events, before };
}
