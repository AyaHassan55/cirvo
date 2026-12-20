"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown, Clock, Minus, Plus } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

import {
    AUDIENCE_TEAM_KEYS,
    DEFAULT_DAYS,
    TIMEZONES,
    formatWeekdayShort,
    fromTimeInputValue,
} from "../data/schedules-data";

const GRACE_MIN = 0;
const GRACE_MAX = 180;
const GRACE_STEP = 5;

interface NewScheduleForm {
    members: string;
    start: string;
    end: string;
    grace: number;
    timezone: string;
    days: boolean[];
}

type NewScheduleErrors = Partial<Record<"members" | "time" | "days" | "grace", string>>;

const INITIAL_FORM: NewScheduleForm = {
    members: "",
    start: "18:00",
    end: "22:00",
    grace: 10,
    timezone: "Africa/Cairo",
    days: [...DEFAULT_DAYS],
};

interface NewScheduleDialogProps {
    onClose: () => void;
}

interface TimeFieldProps {
    id: string;
    label: string;
    value: string;
    error?: string;
    onChange: (value: string) => void;
}

function TimeField({ id, label, value, error, onChange }: TimeFieldProps) {
    return (
        <div className="flex w-full flex-col gap-2 sm:w-[283px]">
            <label
                htmlFor={id}
                className="text-14 leading-5 text-dashboard-schedule-field-text"
            >
                {label}
            </label>
            <div className="relative">
                <input
                    id={id}
                    type="time"
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    className="h-10.5 w-full rounded-8 border border-gray-200 bg-card px-3 pe-11 text-14 text-dashboard-schedule-field-text outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 [&::-webkit-time-picker-indicator]:hidden"
                />
                <Clock
                    aria-hidden
                    className="pointer-events-none absolute end-3 top-1/2 size-6 -translate-y-1/2 text-gray-950"
                />
            </div>
            {error && (
                <p role="alert" className="text-12 leading-4 text-error-500">
                    {error}
                </p>
            )}
        </div>
    );
}

/**
 * "New schedule" dialog (Figma 360:19966): weekly recurrence with start/end
 * time, grace-period stepper, timezone and weekday checkboxes. Follows the
 * shared dialog pattern of `csv-export-dialog` (overlay, focus handling, Esc,
 * scroll lock, focus restore).
 */
export function NewScheduleDialog({ onClose }: NewScheduleDialogProps) {
    const t = useTranslations("dashboard");
    const locale = useLocale();
    const titleId = useId();
    const subtitleId = useId();
    const membersId = useId();
    const startId = useId();
    const endId = useId();
    const timezoneId = useId();
    const graceLabelId = useId();
    const dialogRef = useRef<HTMLDivElement>(null);
    const openerRef = useRef<HTMLElement | null>(null);
    const onCloseRef = useRef(onClose);
    const [form, setForm] = useState<NewScheduleForm>(INITIAL_FORM);
    const [errors, setErrors] = useState<NewScheduleErrors>({});

    useEffect(() => {
        onCloseRef.current = onClose;
    }, [onClose]);

    useEffect(() => {
        openerRef.current =
            document.activeElement instanceof HTMLElement
                ? document.activeElement
                : null;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        dialogRef.current?.focus();

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") onCloseRef.current();
        };
        document.addEventListener("keydown", onKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener("keydown", onKeyDown);
            openerRef.current?.focus();
        };
    }, []);

    const validate = (): NewScheduleErrors => {
        const next: NewScheduleErrors = {};
        const start = fromTimeInputValue(form.start);
        const end = fromTimeInputValue(form.end);

        if (!form.members) {
            next.members = t("schedules.dialog.errors.members");
        }
        if (Number.isNaN(start) || Number.isNaN(end)) {
            next.time = t("schedules.dialog.errors.timeRequired");
        } else if (end <= start) {
            next.time = t("schedules.dialog.errors.timeOrder");
        }
        if (!form.days.some(Boolean)) {
            next.days = t("schedules.dialog.errors.days");
        }
        if (
            !Number.isInteger(form.grace) ||
            form.grace < GRACE_MIN ||
            form.grace > GRACE_MAX
        ) {
            next.grace = t("schedules.dialog.errors.grace");
        }

        return next;
    };

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const next = validate();
        setErrors(next);

        if (Object.keys(next).length > 0) return;

        toast.success(t("schedules.dialog.created"));
        onClose();
    };

    const stepGrace = (delta: number) => {
        setForm((curr) => ({
            ...curr,
            grace: Math.min(GRACE_MAX, Math.max(GRACE_MIN, curr.grace + delta)),
        }));
    };

    const toggleDay = (index: number) => {
        setForm((curr) => ({
            ...curr,
            days: curr.days.map((checked, dayIndex) =>
                dayIndex === index ? !checked : checked,
            ),
        }));
    };

    return (
        <div
            className="fixed inset-0 z-50 flex justify-center overflow-y-auto bg-gray-50/75 p-4"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                aria-describedby={subtitleId}
                tabIndex={-1}
                className="my-auto flex min-h-[579px] w-full max-w-[640px] flex-col justify-center rounded-24 bg-card p-6 outline-none"
            >
                <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="flex w-full flex-col items-end gap-6"
                >
                    {/* Header */}
                    <div className="flex w-full flex-col gap-3">
                        <h2
                            id={titleId}
                            className="font-inter text-24 leading-7.5 font-bold text-gray-950"
                        >
                            {t("schedules.dialog.title")}
                        </h2>
                        <p
                            id={subtitleId}
                            className="font-inter text-16 leading-5.5 text-gray-400"
                        >
                            {t("schedules.dialog.subtitle")}
                        </p>
                    </div>

                    {/* Members or team */}
                    <div className="w-full">
                        <div className="relative">
                            <select
                                id={membersId}
                                aria-label={t("schedules.dialog.membersLabel")}
                                aria-invalid={Boolean(errors.members)}
                                value={form.members}
                                onChange={(event) =>
                                    setForm((curr) => ({
                                        ...curr,
                                        members: event.target.value,
                                    }))
                                }
                                className="h-10 w-full appearance-none rounded-8 border border-dashboard-schedule-field-border/50 bg-card px-3 pe-9 text-14 text-dashboard-schedule-field-text outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
                            >
                                <option value="">
                                    {t("schedules.dialog.membersLabel")}
                                </option>
                                {AUDIENCE_TEAM_KEYS.map((key) => (
                                    <option key={key} value={key}>
                                        {t(`filter.${key}`)}
                                    </option>
                                ))}
                            </select>
                            <ChevronDown
                                aria-hidden
                                className="pointer-events-none absolute end-3 top-1/2 size-2.5 -translate-y-1/2 text-dashboard-schedule-field-text"
                            />
                        </div>
                        {errors.members && (
                            <p role="alert" className="mt-1 text-12 leading-4 text-error-500">
                                {errors.members}
                            </p>
                        )}
                    </div>

                    {/* Start · End */}
                    <div className="flex w-full flex-col gap-5 sm:max-w-[587px] sm:flex-row sm:justify-end sm:gap-[21px]">
                        <TimeField
                            id={startId}
                            label={t("schedules.dialog.startLabel")}
                            value={form.start}
                            error={errors.time}
                            onChange={(value) =>
                                setForm((curr) => ({ ...curr, start: value }))
                            }
                        />
                        <TimeField
                            id={endId}
                            label={t("schedules.dialog.endLabel")}
                            value={form.end}
                            onChange={(value) =>
                                setForm((curr) => ({ ...curr, end: value }))
                            }
                        />
                    </div>

                    {/* Grace period · Timezone */}
                    <div className="flex w-full flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                        <div className="flex w-full flex-col gap-3 sm:w-[282px]">
                            <span
                                id={graceLabelId}
                                className="text-14 leading-4 text-dashboard-schedule-field-text"
                            >
                                {t("schedules.dialog.graceLabel")}
                            </span>
                            <div
                                role="group"
                                aria-labelledby={graceLabelId}
                                className="flex h-10 w-full items-center gap-[9px] bg-dashboard-schedule-stepper px-2.5"
                            >
                                <button
                                    type="button"
                                    aria-label={t("schedules.dialog.graceDecrease")}
                                    onClick={() => stepGrace(-GRACE_STEP)}
                                    disabled={form.grace <= GRACE_MIN}
                                    className="grid size-5 place-items-center rounded-sm text-white transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:opacity-50"
                                >
                                    <Minus aria-hidden className="size-5" />
                                </button>
                                <span className="min-w-12.5 text-center text-14 leading-5 font-medium tracking-[0.03em] text-white tabular-nums">
                                    {form.grace}
                                </span>
                                <button
                                    type="button"
                                    aria-label={t("schedules.dialog.graceIncrease")}
                                    onClick={() => stepGrace(GRACE_STEP)}
                                    disabled={form.grace >= GRACE_MAX}
                                    className="grid size-5 place-items-center rounded-sm text-white transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:opacity-50"
                                >
                                    <Plus aria-hidden className="size-5" />
                                </button>
                            </div>
                            {errors.grace && (
                                <p role="alert" className="text-12 leading-4 text-error-500">
                                    {errors.grace}
                                </p>
                            )}
                        </div>

                        <div className="relative w-full sm:w-[286px]">
                            <select
                                id={timezoneId}
                                aria-label={t("schedules.dialog.timezoneLabel")}
                                value={form.timezone}
                                onChange={(event) =>
                                    setForm((curr) => ({
                                        ...curr,
                                        timezone: event.target.value,
                                    }))
                                }
                                className="h-10 w-full appearance-none rounded-8 border border-dashboard-schedule-field-border/50 bg-card px-3 pe-9 text-14 text-dashboard-schedule-field-text outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
                            >
                                {TIMEZONES.map((timezone) => (
                                    <option key={timezone} value={timezone}>
                                        {timezone}
                                    </option>
                                ))}
                            </select>
                            <ChevronDown
                                aria-hidden
                                className="pointer-events-none absolute end-3 top-1/2 size-2.5 -translate-y-1/2 text-dashboard-schedule-field-text"
                            />
                        </div>
                    </div>

                    {/* Weekdays */}
                    <div className="flex w-full flex-col gap-2 sm:max-w-[587px]">
                        <div className="flex flex-wrap gap-4">
                            {DEFAULT_DAYS.map((_, day) => {
                                const checked = form.days[day];

                                return (
                                    <label
                                        key={day}
                                        className="flex cursor-pointer items-center gap-2"
                                    >
                                        <input
                                            type="checkbox"
                                            className="peer sr-only"
                                            checked={checked}
                                            onChange={() => toggleDay(day)}
                                        />
                                        <span
                                            className={`grid size-6 shrink-0 place-items-center rounded-8 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary-500 ${
                                                checked
                                                    ? "bg-dashboard-schedule-check"
                                                    : "border-2 border-dashboard-schedule-check-border bg-card"
                                            }`}
                                        >
                                            {checked && (
                                                <Check
                                                    aria-hidden
                                                    className="size-5 text-dashboard-schedule-check-mark"
                                                />
                                            )}
                                        </span>
                                        <span className="text-16 leading-6 font-medium text-dashboard-schedule-day-text">
                                            {formatWeekdayShort(day, locale)}
                                        </span>
                                    </label>
                                );
                            })}
                        </div>
                        {errors.days && (
                            <p role="alert" className="text-12 leading-4 text-error-500">
                                {errors.days}
                            </p>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="flex w-full max-w-[292px] flex-wrap items-center justify-end gap-6">
                        <button
                            type="button"
                            onClick={onClose}
                            className="h-10 w-[91px] rounded-8 border border-gray-300 font-pjs text-14 leading-none font-semibold text-gray-400 transition-colors hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
                        >
                            {t("schedules.dialog.cancel")}
                        </button>
                        <Button
                            type="submit"
                            variant="gradient"
                            className="h-10 w-[177px] rounded-8 font-pjs font-semibold"
                        >
                            {t("schedules.dialog.create")}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
