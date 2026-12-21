import { getLocale, getTranslations } from "next-intl/server";

import { cn } from "@/lib/utils";

import type { AttendanceCalendarMonth } from "../types";
import {
    ATTENDANCE_LEGEND,
    ATTENDANCE_STATUS_STYLES,
} from "../utils/attendance-status";
import {
    formatDayLabel,
    formatMonthTitle,
    getCalendarCellCount,
    WEEKDAY_KEYS,
} from "../utils/calendar";

interface AttendanceCalendarProps {
    month: AttendanceCalendarMonth;
}

const EMPTY_CELL = "min-h-10 rounded-8 bg-[#F2F2F3] dark:bg-muted";

export async function AttendanceCalendar({ month }: AttendanceCalendarProps) {
    const [t, locale] = await Promise.all([
        getTranslations("dashboardMyAttendance"),
        getLocale(),
    ]);

    const monthTitle = formatMonthTitle(month.year, month.month, locale);
    const totalCells = getCalendarCellCount(month);
    const trailingBlanks = Math.max(
        0,
        totalCells - month.leadingBlanks - month.days.length,
    );

    return (
        <section className="flex min-w-0 flex-col gap-4 rounded-16 border border-gray-200 bg-card p-4 sm:p-5">
            <h2 className="text-16 font-semibold leading-5.5 text-gray-950">
                {monthTitle}
            </h2>

            <div
                role="group"
                aria-label={monthTitle}
                className="flex flex-col gap-2"
            >
                <div
                    aria-hidden
                    className="grid grid-cols-7 gap-1 sm:gap-1.5"
                >
                    {WEEKDAY_KEYS.map((key) => (
                        <span
                            key={key}
                            className="text-center text-12 leading-4 text-gray-400"
                        >
                            {t(`calendar.weekdays.${key}`)}
                        </span>
                    ))}
                </div>

                <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
                    {Array.from(
                        { length: month.leadingBlanks },
                        (_, index) => (
                            <span
                                key={`leading-${index}`}
                                aria-hidden
                                className={EMPTY_CELL}
                            />
                        ),
                    )}

                    {month.days.map((day) => {
                        const styles = ATTENDANCE_STATUS_STYLES[day.status];

                        return (
                            <div
                                key={day.date}
                                className={cn(
                                    "flex min-h-10 flex-col items-center justify-center gap-1 rounded-8 px-1 py-1 text-12 leading-4 text-gray-950",
                                    styles.cell,
                                    day.isToday &&
                                        "border-2 border-[#2F8BFF] bg-[#F5FAFF] dark:bg-[#142A3A]",
                                )}
                            >
                                <span aria-hidden>{day.day}</span>

                                {day.status !== "none" && (
                                    <span
                                        aria-hidden
                                        className={cn(
                                            "size-1.5 rounded-full",
                                            styles.dot,
                                        )}
                                    />
                                )}

                                <span className="sr-only">
                                    {formatDayLabel(day.date, locale)}
                                    {day.status !== "none"
                                        ? `, ${t(`statuses.${day.status}`)}`
                                        : ""}
                                </span>
                            </div>
                        );
                    })}

                    {Array.from({ length: trailingBlanks }, (_, index) => (
                        <span
                            key={`trailing-${index}`}
                            aria-hidden
                            className={EMPTY_CELL}
                        />
                    ))}
                </div>
            </div>

            <ul className="flex flex-wrap items-center gap-x-4 gap-y-2">
                {ATTENDANCE_LEGEND.map((status) => (
                    <li
                        key={status}
                        className="flex items-center gap-1.5 text-12 leading-4 text-gray-400"
                    >
                        <span
                            aria-hidden
                            className={cn(
                                "size-1.5 rounded-full",
                                ATTENDANCE_STATUS_STYLES[status].dot,
                            )}
                        />
                        {t(`statuses.${status}`)}
                    </li>
                ))}
            </ul>
        </section>
    );
}
