"use client";

import { useLocale, useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

import {
    GRID_SLOTS,
    GRID_START_HOUR,
    SLOT_MINUTES,
    SLOT_PX,
    WEEK_DAY_INDICES,
    formatDayLabel,
    formatHourLabel,
    formatTimeRange,
} from "../data/schedules-data";
import type {
    ScheduleEvent,
    ScheduleEventColor,
    ScheduleHoliday,
} from "../types";

/** Event fills — Figma hexes resolved to the shared design tokens. */
const EVENT_COLOR_CLASSES: Record<ScheduleEventColor, string> = {
    violet: "bg-dashboard-avatar-violet",
    blue: "bg-dashboard-chart-blue",
    teal: "bg-secondary-500",
    office: "bg-dashboard-schedule-office",
    extra: "bg-dashboard-schedule-extra",
};

const GRID_START_MINUTES = GRID_START_HOUR * 60;
const GRID_END_MINUTES = GRID_START_MINUTES + GRID_SLOTS * SLOT_MINUTES;

/** Minutes-from-midnight → px from the top of the hour-row area. */
function offsetPx(minutes: number): number {
    return ((minutes - GRID_START_MINUTES) / SLOT_MINUTES) * SLOT_PX;
}

function eventTop(start: number): number {
    return offsetPx(start) + 2;
}

function eventHeight(start: number, end: number): number {
    return offsetPx(end) - offsetPx(start) - 4;
}

const HOURS = Array.from({ length: GRID_SLOTS }, (_, index) => GRID_START_HOUR + index);

interface WeekGridProps {
    events: ScheduleEvent[];
    holidays: ScheduleHoliday[];
    /** Day index (0 = Sat) highlighted as today. */
    todayIndex?: number;
    /** Week start used by the day headers. Defaults to the design week. */
    weekStart?: Date;
    /** Hide the grace-period line under each event. */
    showGrace?: boolean;
    onSelectSchedule?: (scheduleId: string) => void;
}

/**
 * Weekly schedule grid (Figma "Week grid"): a 63px time gutter plus seven day
 * columns of 48px hour rows, with absolutely positioned recurring sessions and
 * full-column holiday blocks. Scrolls horizontally on narrow screens instead
 * of overflowing the page.
 */
export function WeekGrid({
    events,
    holidays,
    todayIndex,
    weekStart,
    showGrace = true,
    onSelectSchedule,
}: WeekGridProps) {
    const t = useTranslations("dashboard");
    const locale = useLocale();

    return (
        <div className="overflow-x-auto">
            <div className="relative min-w-[760px] rounded-[14px] bg-card pr-1">
                {/* Day header strip */}
                <div className="grid grid-cols-[63px_repeat(7,minmax(0,1fr))]">
                    <div aria-hidden />
                    {WEEK_DAY_INDICES.map((day) => (
                        <div
                            key={day}
                            className={cn(
                                "flex h-11 items-center justify-center border-s border-gray-200 text-14 leading-5 font-medium whitespace-nowrap text-gray-950",
                                day === todayIndex &&
                                    "bg-[#F7F9FE] text-[#2F8BFF] dark:bg-[#1A2233] dark:text-[#4D9BFF]",
                            )}
                        >
                            {formatDayLabel(day, locale, weekStart)}
                        </div>
                    ))}
                </div>

                {/* Hour rows */}
                <div className="relative grid h-[624px] grid-cols-[63px_repeat(7,minmax(0,1fr))]">
                    {/* Horizontal hour lines */}
                    <div aria-hidden className="pointer-events-none absolute inset-0">
                        {HOURS.map((hour, index) => (
                            <div
                                key={hour}
                                className="absolute inset-x-0 h-px bg-gray-200"
                                style={{ top: index * SLOT_PX }}
                            />
                        ))}
                    </div>

                    {/* Time gutter */}
                    <div className="relative">
                        {HOURS.map((hour, index) => (
                            <span
                                key={hour}
                                className="absolute end-[5px] text-12 leading-4 text-gray-400"
                                style={{ top: index * SLOT_PX + 4 }}
                            >
                                {formatHourLabel(hour, locale)}
                            </span>
                        ))}
                    </div>

                    {/* Day columns */}
                    {WEEK_DAY_INDICES.map((day) => (
                        <div
                            key={day}
                            className={cn(
                                "relative border-s border-gray-200",
                                day === todayIndex &&
                                    "bg-[#F7F9FE] dark:bg-[#1A2233]",
                            )}
                        >
                            {events
                                .filter(
                                    (event) =>
                                        event.end > GRID_START_MINUTES &&
                                        event.start < GRID_END_MINUTES,
                                )
                                .filter((event) => event.day === day)
                                .map((event) => (
                                    <button
                                        type="button"
                                        key={event.id}
                                        onClick={() =>
                                            onSelectSchedule?.(event.scheduleId)
                                        }
                                        aria-label={`${event.title}, ${formatTimeRange(event.start, event.end, locale)}`}
                                        className={`absolute flex flex-col gap-0.5 overflow-hidden rounded-[9px] px-2 py-1.5 text-start text-white ${EVENT_COLOR_CLASSES[event.color]}`}
                                        style={{
                                            top: eventTop(
                                                Math.max(event.start, GRID_START_MINUTES),
                                            ),
                                            height: eventHeight(
                                                Math.max(event.start, GRID_START_MINUTES),
                                                Math.min(event.end, GRID_END_MINUTES),
                                            ),
                                            insetInlineStart: 5,
                                            insetInlineEnd: 4,
                                        }}
                                    >
                                        <span className="text-12 leading-4 font-medium">
                                            {event.title}
                                        </span>
                                        <span className="text-12 leading-4 opacity-85">
                                            {formatTimeRange(event.start, event.end, locale)}
                                        </span>
                                        {showGrace && (
                                            <span className="text-12 leading-4 opacity-75">
                                                {t("schedules.grid.grace", {
                                                    minutes: event.graceMinutes,
                                                })}
                                            </span>
                                        )}
                                    </button>
                                ))}

                            {holidays
                                .filter((holiday) => holiday.day === day)
                                .map((holiday) => (
                                    <div
                                        key={holiday.id}
                                        className="absolute z-10 -end-px flex items-center justify-center bg-dashboard-schedule-holiday text-14 leading-5 font-medium text-gray-400"
                                        style={{
                                            top: offsetPx(holiday.start),
                                            height: offsetPx(holiday.end) - offsetPx(holiday.start),
                                            insetInlineStart: 0,
                                        }}
                                    >
                                        {t("schedules.grid.holiday")}
                                    </div>
                                ))}
                        </div>
                    ))}
                </div>

                {/* Card outline — painted over the grid, like the Figma stroke */}
                <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 rounded-[14px] border border-gray-200"
                />
            </div>
        </div>
    );
}
