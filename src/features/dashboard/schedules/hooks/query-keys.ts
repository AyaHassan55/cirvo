import type { ScheduleFilters } from "../types";
import { normalizeScheduleQuery } from "../utils/schedules";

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
} as const;
