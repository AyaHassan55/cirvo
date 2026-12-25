import { z } from "zod";

import type {
    ScheduleExceptionFilters,
    ScheduleFilters,
    ScheduleKind,
    ScheduledSessionFilters,
} from "../types";

export const SCHEDULE_NAME_MAX_LENGTH = 120;
export const SCHEDULE_SEARCH_MAX_LENGTH = 100;
export const SCHEDULE_REASON_MAX_LENGTH = 500;

const TIME_PATTERN = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isCalendarDate(value: string): boolean {
    if (!DATE_PATTERN.test(value)) return false;
    const date = new Date(`${value}T00:00:00.000Z`);
    return (
        !Number.isNaN(date.valueOf()) &&
        date.toISOString().slice(0, 10) === value
    );
}

function isTimezone(value: string): boolean {
    try {
        new Intl.DateTimeFormat("en", { timeZone: value });
        return true;
    } catch {
        return false;
    }
}

const dateSchema = z.string().refine(isCalendarDate);
const timeSchema = z.string().regex(TIME_PATTERN);
const daysSchema = z.array(z.number().int().min(1).max(7));
const nullableTimezoneSchema = z
    .string()
    .nullable()
    .refine((value) => value === null || isTimezone(value));

export const scheduleFiltersSchema = z.object({
    membershipId: z.string().trim().min(1).optional(),
    teamId: z.string().trim().min(1).optional(),
    search: z.string().trim().max(SCHEDULE_SEARCH_MAX_LENGTH).optional(),
    page: z.number().int().min(1),
});

export const scheduleExceptionFiltersSchema = z
    .object({
        from: dateSchema.optional(),
        to: dateSchema.optional(),
        membershipId: z.string().trim().min(1).optional(),
        page: z.number().int().min(1),
    })
    .superRefine((filters, context) => {
        if (filters.from && filters.to && filters.from > filters.to) {
            context.addIssue({
                code: "custom",
                path: ["to"],
                message: "End date must be on or after the start date.",
            });
        }
    });

export const scheduledSessionFiltersSchema = z
    .object({
        from: dateSchema,
        to: dateSchema,
        membershipId: z.string().trim().min(1).optional(),
        teamId: z.string().trim().min(1).optional(),
        state: z.enum(["scheduled", "excused", "cancelled"]).optional(),
    })
    .superRefine((filters, context) => {
        if (filters.from > filters.to) {
            context.addIssue({
                code: "custom",
                path: ["to"],
                message: "End date must be on or after the start date.",
            });
        }
    });

export function normalizeScheduleExceptionFilters(
    filters: ScheduleExceptionFilters,
): ScheduleExceptionFilters {
    const membershipId = filters.membershipId?.trim();
    return {
        ...(filters.from ? { from: filters.from } : {}),
        ...(filters.to ? { to: filters.to } : {}),
        ...(membershipId ? { membershipId } : {}),
        page: filters.page,
    };
}

export function normalizeScheduledSessionFilters(
    filters: ScheduledSessionFilters,
): ScheduledSessionFilters {
    const membershipId = filters.membershipId?.trim();
    const teamId = filters.teamId?.trim();
    return {
        from: filters.from,
        to: filters.to,
        ...(membershipId ? { membershipId } : {}),
        ...(teamId ? { teamId } : {}),
        ...(filters.state ? { state: filters.state } : {}),
    };
}

export const createScheduleExceptionPayloadSchema = z
    .object({
        kind: z.enum(["holiday", "leave", "absence"]),
        membershipId: z.string().trim().min(1).nullable().optional(),
        startsOn: dateSchema,
        endsOn: dateSchema,
        reason: z.string().trim().max(500).nullable().optional(),
    })
    .superRefine((input, context) => {
        if (input.endsOn < input.startsOn) {
            context.addIssue({
                code: "custom",
                path: ["endsOn"],
                message: "End date is before start date.",
            });
        }
        if (
            input.kind !== "holiday" &&
            (typeof input.membershipId !== "string" ||
                input.membershipId.length === 0)
        ) {
            context.addIssue({
                code: "custom",
                path: ["membershipId"],
                message: "Select a member for leave or absence.",
            });
        }
        if (
            input.kind === "holiday" &&
            typeof input.membershipId === "string"
        ) {
            context.addIssue({
                code: "custom",
                path: ["membershipId"],
                message: "A holiday cannot be assigned to a member.",
            });
        }
    });

export function scheduleExceptionFormSchema(messages: {
    dateInvalid: string;
    endDateOrder: string;
    memberRequired: string;
    reasonMax: string;
}) {
    const formDateSchema = z
        .string()
        .refine(isCalendarDate, messages.dateInvalid);

    return z
        .object({
            kind: z.enum(["holiday", "leave", "absence"]),
            membershipId: z.string(),
            startsOn: formDateSchema,
            endsOn: formDateSchema,
            reason: z.string().max(500, messages.reasonMax),
        })
        .superRefine((input, context) => {
            if (input.endsOn < input.startsOn) {
                context.addIssue({
                    code: "custom",
                    path: ["endsOn"],
                    message: messages.endDateOrder,
                });
            }
            if (input.kind !== "holiday" && !input.membershipId.trim()) {
                context.addIssue({
                    code: "custom",
                    path: ["membershipId"],
                    message: messages.memberRequired,
                });
            }
        });
}

export const createSchedulePayloadSchema = z
    .object({
        kind: z.enum(["weekly", "one_off"]),
        membershipId: z.string().trim().min(1).optional(),
        teamId: z.string().trim().min(1).optional(),
        name: z.string().trim().min(1).max(SCHEDULE_NAME_MAX_LENGTH),
        days: daysSchema.optional(),
        startsOn: dateSchema,
        endsOn: dateSchema.nullable().optional(),
        startTime: timeSchema,
        endTime: timeSchema,
        timezone: nullableTimezoneSchema.optional(),
        graceMinutes: z.number().int().min(0).max(240).optional(),
        minAttendanceMinutes: z
            .number()
            .int()
            .min(1)
            .max(1440)
            .nullable()
            .optional(),
        breakMinutes: z.number().int().min(0).max(480).optional(),
        roomId: z.string().trim().min(1).nullable().optional(),
    })
    .superRefine((input, context) => {
        if (input.membershipId && input.teamId) {
            context.addIssue({
                code: "custom",
                path: ["teamId"],
                message: "Invalid assignment.",
            });
        }
        if (
            input.kind === "weekly" &&
            (!input.days || input.days.length === 0)
        ) {
            context.addIssue({
                code: "custom",
                path: ["days"],
                message: "Select at least one weekday.",
            });
        }
        if (input.endsOn && input.endsOn < input.startsOn) {
            context.addIssue({
                code: "custom",
                path: ["endsOn"],
                message: "End date is before start date.",
            });
        }
        if (input.endTime <= input.startTime) {
            context.addIssue({
                code: "custom",
                path: ["endTime"],
                message: "End time is before start time.",
            });
        }
    });

export const updateSchedulePayloadSchema = z
    .object({
        name: z
            .string()
            .trim()
            .min(1)
            .max(SCHEDULE_NAME_MAX_LENGTH)
            .optional(),
        days: daysSchema.optional(),
        startsOn: dateSchema.optional(),
        endsOn: dateSchema.nullable().optional(),
        startTime: timeSchema.optional(),
        endTime: timeSchema.optional(),
        timezone: nullableTimezoneSchema.optional(),
        graceMinutes: z.number().int().min(0).max(240).optional(),
        minAttendanceMinutes: z
            .number()
            .int()
            .min(1)
            .max(1440)
            .nullable()
            .optional(),
        breakMinutes: z.number().int().min(0).max(480).optional(),
        roomId: z.string().trim().min(1).nullable().optional(),
        reason: z.string().max(SCHEDULE_REASON_MAX_LENGTH).nullable().optional(),
    })
    .superRefine((input, context) => {
        if (
            input.startTime &&
            input.endTime &&
            input.endTime <= input.startTime
        ) {
            context.addIssue({
                code: "custom",
                path: ["endTime"],
                message: "End time is before start time.",
            });
        }
        if (
            input.startsOn &&
            input.endsOn &&
            input.endsOn < input.startsOn
        ) {
            context.addIssue({
                code: "custom",
                path: ["endsOn"],
                message: "End date is before start date.",
            });
        }
    });

export interface ScheduleFormValues {
    kind: ScheduleKind;
    assignmentType: "none" | "member" | "team";
    assignmentId: string;
    name: string;
    days: number[];
    startsOn: string;
    endsOn: string;
    startTime: string;
    endTime: string;
    timezone: string;
    graceMinutes: number;
    minAttendanceMinutes: number | null;
    breakMinutes: number;
    reason: string;
}

export interface ScheduleFormMessages {
    nameRequired: string;
    nameMax: string;
    dateInvalid: string;
    timeInvalid: string;
    timezoneInvalid: string;
    daysRequired: string;
    assignmentRequired: string;
    endDateOrder: string;
    timeOrder: string;
    graceInvalid: string;
    attendanceInvalid: string;
    breakInvalid: string;
    reasonMax: string;
}

export function scheduleFormSchema(
    messages: ScheduleFormMessages,
) {
    return z
        .object({
            kind: z.enum(["weekly", "one_off"]),
            assignmentType: z.enum(["none", "member", "team"]),
            assignmentId: z.string(),
            name: z
                .string()
                .trim()
                .min(1, messages.nameRequired)
                .max(SCHEDULE_NAME_MAX_LENGTH, messages.nameMax),
            days: daysSchema,
            startsOn: z
                .string()
                .refine(isCalendarDate, messages.dateInvalid),
            endsOn: z.string(),
            startTime: z.string().regex(TIME_PATTERN, messages.timeInvalid),
            endTime: z.string().regex(TIME_PATTERN, messages.timeInvalid),
            timezone: z
                .string()
                .refine(
                    (value) => value === "" || isTimezone(value),
                    messages.timezoneInvalid,
                ),
            graceMinutes: z
                .number()
                .int(messages.graceInvalid)
                .min(0, messages.graceInvalid)
                .max(240, messages.graceInvalid),
            minAttendanceMinutes: z
                .number()
                .int(messages.attendanceInvalid)
                .min(1, messages.attendanceInvalid)
                .max(1440, messages.attendanceInvalid)
                .nullable(),
            breakMinutes: z
                .number()
                .int(messages.breakInvalid)
                .min(0, messages.breakInvalid)
                .max(480, messages.breakInvalid),
            reason: z.string().max(SCHEDULE_REASON_MAX_LENGTH, messages.reasonMax),
        })
        .superRefine((values, context) => {
            if (values.kind === "weekly" && values.days.length === 0) {
                context.addIssue({
                    code: "custom",
                    path: ["days"],
                    message: messages.daysRequired,
                });
            }
            if (
                values.assignmentType !== "none" &&
                values.assignmentId.trim().length === 0
            ) {
                context.addIssue({
                    code: "custom",
                    path: ["assignmentId"],
                    message: messages.assignmentRequired,
                });
            }
            if (values.endsOn && values.endsOn < values.startsOn) {
                context.addIssue({
                    code: "custom",
                    path: ["endsOn"],
                    message: messages.endDateOrder,
                });
            }
            if (values.endTime <= values.startTime) {
                context.addIssue({
                    code: "custom",
                    path: ["endTime"],
                    message: messages.timeOrder,
                });
            }
        });
}

export function normalizeScheduleFilters(
    filters: ScheduleFilters,
): ScheduleFilters {
    const search = filters.search?.trim();
    const membershipId = filters.membershipId?.trim();
    const teamId = filters.teamId?.trim();
    return {
        ...(membershipId ? { membershipId } : {}),
        ...(teamId ? { teamId } : {}),
        ...(search ? { search } : {}),
        page: Math.max(1, Math.trunc(filters.page)),
    };
}

export function getScheduleWeekday(value: string): number | null {
    if (!isCalendarDate(value)) return null;
    const day = new Date(`${value}T00:00:00.000Z`).getUTCDay();
    return day === 0 ? 7 : day;
}

export function toScheduleGridDay(weekday: number): number {
    return (weekday + 1) % 7;
}
