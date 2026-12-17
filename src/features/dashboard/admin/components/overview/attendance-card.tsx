"use client";

import { useState } from "react";
import { Calendar, Phone } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { formatIsoDate } from "@/features/dashboard/shared/config/dates";
import type { AttendanceData, MemberContact } from "../../data/overview-data";

interface AttendanceCardProps {
    data: AttendanceData;
}

interface MemberListProps {
    title: string;
    headerBg: string;
    members: MemberContact[];
}

function MemberList({ title, headerBg, members }: MemberListProps) {
    const t = useTranslations("dashboard");

    return (
        <div className="flex flex-col gap-0.5 overflow-hidden rounded-lg border border-gray-200 bg-card p-3">
            <div
                className="flex items-center justify-between rounded-[4px] px-3 py-2"
                style={{ backgroundColor: headerBg }}
            >
                <span className="text-16 font-semibold leading-5.5 text-sidebar-foreground">
                    {title}
                </span>
                <span className="text-12 font-semibold leading-4 text-sidebar-foreground">
                    {t("attendance.mobile")}
                </span>
            </div>

            {members.length > 0 ? (
                members.map((member) => (
                    <div
                        key={member.phone}
                        className="flex items-center justify-between gap-3 px-1 py-2"
                    >
                        <div className="flex min-w-0 items-center gap-2">
                            <span
                                aria-hidden
                                className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-dashboard-on-color text-13 font-bold"
                                style={{
                                    backgroundColor: member.avatarBg,
                                    color: member.avatarText,
                                }}
                            >
                                {member.initials}
                            </span>
                            <span className="truncate text-14 font-medium leading-5 text-sidebar-foreground">
                                {member.name}
                            </span>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                            <Phone
                                aria-hidden
                                className="h-4 w-4 text-dashboard-icon-black"
                                strokeWidth={1.75}
                            />
                            <a
                                href={`tel:${member.phone.replace(/\s/g, "")}`}
                                className="text-14 font-medium leading-5 text-primary-600 hover:underline"
                            >
                                {member.phone}
                            </a>
                        </div>
                    </div>
                ))
            ) : (
                <p className="px-1 py-5 text-center text-14 leading-5 text-gray-400">
                    {t("attendance.empty")}
                </p>
            )}
        </div>
    );
}

/**
 * "Attendance by date" card. Today / Yesterday / native date picker actually
 * switch the selected date and re-render the late/absent lists from the typed
 * mock data (unknown dates show the empty state).
 */
export function AttendanceCard({ data }: AttendanceCardProps) {
    const t = useTranslations("dashboard");
    const locale = useLocale();
    const [selectedDate, setSelectedDate] = useState(data.today);

    const day = data.days[selectedDate];

    const presetClass = (isSelected: boolean) =>
        [
            "flex h-8 items-center justify-center rounded-lg px-4 font-manrope text-18 font-medium leading-7 transition-colors",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary-500",
            isSelected
                ? "bg-primary-100 text-primary-600"
                : "text-sidebar-foreground hover:bg-dashboard-hover",
        ].join(" ");

    return (
        <section className="flex flex-col gap-4 rounded-2xl border border-gray-200 bg-card p-6 font-inter">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex flex-col gap-1">
                    <h2 className="text-20 font-bold leading-6 text-sidebar-foreground">
                        {t("attendance.title")}
                    </h2>
                    <p className="text-14 leading-5 text-sidebar-foreground">
                        {formatIsoDate(selectedDate, locale)}
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1 rounded-lg bg-gray-50 p-1">
                        <button
                            type="button"
                            aria-pressed={selectedDate === data.today}
                            onClick={() => setSelectedDate(data.today)}
                            className={presetClass(selectedDate === data.today)}
                        >
                            {t("attendance.today")}
                        </button>
                        <button
                            type="button"
                            aria-pressed={selectedDate === data.yesterday}
                            onClick={() => setSelectedDate(data.yesterday)}
                            className={presetClass(selectedDate === data.yesterday)}
                        >
                            {t("attendance.yesterday")}
                        </button>
                    </div>

                    <label className="flex h-12 cursor-pointer items-center gap-2 rounded-lg border border-secondary-500 px-4 font-manrope text-18 font-medium leading-7 text-secondary-500 transition-colors hover:bg-dashboard-secondary-hover focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-secondary-500">
                        <Calendar aria-hidden className="h-6 w-6" strokeWidth={1.75} />
                        {t("attendance.pickDate")}
                        <input
                            type="date"
                            aria-label={t("attendance.pickDate")}
                            value={selectedDate}
                            onChange={(event) => {
                                if (event.target.value) setSelectedDate(event.target.value);
                            }}
                            className="sr-only"
                        />
                    </label>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                <MemberList
                    title={t("attendance.late")}
                    headerBg="var(--warning-50)"
                    members={day?.late ?? []}
                />
                <MemberList
                    title={t("attendance.absent")}
                    headerBg="var(--error-50)"
                    members={day?.absent ?? []}
                />
            </div>

            <p className="text-12 leading-4 text-sidebar-foreground">
                {t("attendance.sampleNote")}
            </p>
        </section>
    );
}
