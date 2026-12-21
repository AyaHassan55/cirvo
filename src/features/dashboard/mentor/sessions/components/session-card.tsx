
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { cn } from "@/lib/utils";

import { SessionStatusBadge } from "./session-status-badge";
import type { MentorSession } from "../types/sessions.types";

interface SessionCardProps {
    session: MentorSession;
}

const ACCENT_STYLES = {
    purple: "bg-violet-500",
    pink: "bg-pink-500",
    yellow: "bg-amber-500",
};

const DATE_LOCALES = {
    ar: "ar-EG",
    en: "en-US",
};

export function SessionCard({ session }: SessionCardProps) {
    const locale = useLocale();
    const t = useTranslations("dashboardMentor.session");

    const date = new Date(`${session.date}T12:00:00`);

    const formattedDate = new Intl.DateTimeFormat(
        DATE_LOCALES[locale as keyof typeof DATE_LOCALES] ?? "en-US",
        {
            weekday: "short",
            day: "numeric",
        },
    ).format(date);

    const attendanceLabel =
        session.attendedCount > 0
            ? t("attendance.attended", {
                  attended: session.attendedCount,
                  expected: session.expectedCount,
              })
            : t("attendance.expected", {
                  count: session.expectedCount,
              });

    const actionLabels = {
        recording: t("actions.recording"),
        join: t("actions.join"),
        details: t("actions.details"),
    };

    const actionContent = (
        <span
            className={cn(
                "inline-flex h-9 shrink-0 items-center justify-center rounded-lg border px-3 text-xs font-medium transition-colors",
                session.action === "join"
                    ? "border-transparent bg-gradient-to-r from-violet-500 to-sky-500 text-white hover:opacity-90"
                    : "border-input bg-background text-foreground hover:bg-accent",
            )}
        >
            {actionLabels[session.action]}
        </span>
    );

    return (
        <article className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/30 sm:grid-cols-[56px_minmax(0,1fr)_auto] sm:items-center sm:gap-4 lg:grid-cols-[56px_minmax(0,1fr)_auto_auto] lg:gap-6">
            {/* Session Date */}
            <time
                dateTime={session.date}
                className="text-xs text-muted-foreground"
            >
                {formattedDate}
            </time>

            {/* Session Information */}
            <div className="flex min-w-0 items-center gap-3">
                <span
                    className={cn(
                        "h-9 w-[3px] shrink-0 rounded-full",
                        ACCENT_STYLES[session.accent],
                    )}
                />

                <div className="min-w-0 space-y-1">
                    <h3 className="truncate text-sm font-medium text-foreground">
                        {session.title}
                    </h3>

                    <p className="truncate text-xs text-muted-foreground">
                        {session.startTime} – {session.endTime}
                        {" · "}
                        {session.location}
                    </p>
                </div>
            </div>

            {/* Attendance */}
            <p className="text-xs text-muted-foreground sm:col-start-2 lg:col-auto">
                {attendanceLabel}
            </p>

            {/* Status and Action */}
            <div className="flex items-center justify-between gap-3 sm:col-span-2 sm:justify-end lg:col-auto">
                <SessionStatusBadge status={session.status} />

                {session.href ? (
                    <Link
                        href={session.href}
                        aria-label={`${actionLabels[session.action]} - ${session.title}`}
                    >
                        {actionContent}
                    </Link>
                ) : (
                    <span aria-disabled="true">
                        {actionContent}
                    </span>
                )}
            </div>
        </article>
    );
}
