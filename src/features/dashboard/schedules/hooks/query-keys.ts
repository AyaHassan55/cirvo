import type {
    ScheduleExceptionFilters,
    ScheduleFilters,
    ScheduledSessionFilters,
} from "../types";
import {
    normalizeScheduleExceptionFilters,
    normalizeScheduledSessionFilters,
} from "../schemas/schedule.schema";
import {
    normalizeScheduleQuery,
} from "../utils/schedules";

export const scheduleKeys = {
    all: ["schedules"] as const,
    lists: (organizationId: string) =>
        [...scheduleKeys.all, "list", organizationId] as const,
    list: (organizationId: string, filters: ScheduleFilters) =>
        [
            ...scheduleKeys.lists(organizationId),
            normalizeScheduleQuery(filters),
        ] as const,
    details: (organizationId: string) =>
        [...scheduleKeys.all, "detail", organizationId] as const,
    detail: (organizationId: string, scheduleId: string) =>
        [...scheduleKeys.details(organizationId), scheduleId] as const,
    create: (organizationId: string) =>
        [...scheduleKeys.all, "create", organizationId] as const,
    update: (organizationId: string, scheduleId: string) =>
        [...scheduleKeys.all, "update", organizationId, scheduleId] as const,
    end: (organizationId: string, scheduleId: string) =>
        [...scheduleKeys.all, "end", organizationId, scheduleId] as const,
    scheduledSessions: (organizationId: string) =>
        [...scheduleKeys.all, "scheduled-sessions", organizationId] as const,
    scheduledSessionList: (
        organizationId: string,
        filters: ScheduledSessionFilters,
    ) =>
        [
            ...scheduleKeys.scheduledSessions(organizationId),
            "list",
            normalizeScheduledSessionFilters(filters),
        ] as const,
    scheduledSessionDetails: (organizationId: string) =>
        [...scheduleKeys.scheduledSessions(organizationId), "detail"] as const,
    scheduledSessionDetail: (organizationId: string, sessionId: string) =>
        [
            ...scheduleKeys.scheduledSessionDetails(organizationId),
            sessionId,
        ] as const,
    exceptionLists: (organizationId: string) =>
        [...scheduleKeys.all, "exceptions", organizationId] as const,
    exceptionList: (
        organizationId: string,
        filters: ScheduleExceptionFilters,
    ) =>
        [
            ...scheduleKeys.exceptionLists(organizationId),
            normalizeScheduleExceptionFilters(filters),
        ] as const,
} as const;
