"use client";

import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    Controller,
    useForm,
    useWatch,
    type UseFormRegisterReturn,
} from "react-hook-form";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogBody,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useMembers } from "@/features/dashboard/members/hooks/use-members";
import { useMemberTeams } from "@/features/dashboard/members/hooks/use-member-teams";
import { AppSelect } from "@/features/dashboard/shared/components/app-select";

import { useCreateSchedule } from "../hooks/use-create-schedule";
import {
    scheduleFormSchema,
    type ScheduleFormValues,
} from "../schemas/schedule.schema";
import type { CreateScheduleInput } from "../types";
import {
    mapScheduleFieldToFormField,
    ScheduleRequestError,
} from "../utils/schedules";

const FIELD_CLASS =
    "h-11 rounded-lg border-gray-300 bg-card font-inter text-14 text-gray-950";
const WEEKDAYS = [1, 2, 3, 4, 5, 6, 7] as const;

interface NewScheduleDialogProps {
    organizationId: string;
    organizationTimezone: string | null;
    onClose: () => void;
}

function getLocalDate(): string {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${now.getFullYear()}-${month}-${day}`;
}

export function NewScheduleDialog({
    organizationId,
    organizationTimezone,
    onClose,
}: NewScheduleDialogProps) {
    const t = useTranslations("dashboard.schedules");
    const tErrors = useTranslations("dashboard.schedules.validation");
    const [formError, setFormError] = useState<string | null>(null);
    const schema = useMemo(
        () =>
            scheduleFormSchema({
                nameRequired: tErrors("nameRequired"),
                nameMax: tErrors("nameMax"),
                dateInvalid: tErrors("dateInvalid"),
                timeInvalid: tErrors("timeInvalid"),
                timezoneInvalid: tErrors("timezoneInvalid"),
                daysRequired: tErrors("daysRequired"),
                assignmentRequired: tErrors("assignmentRequired"),
                endDateOrder: tErrors("endDateOrder"),
                timeOrder: tErrors("timeOrder"),
                graceInvalid: tErrors("graceInvalid"),
                attendanceInvalid: tErrors("attendanceInvalid"),
                breakInvalid: tErrors("breakInvalid"),
                reasonMax: tErrors("reasonMax"),
            }),
        [tErrors],
    );
    const {
        control,
        register,
        handleSubmit,
        setError,
        setValue,
        formState: { errors },
    } = useForm<ScheduleFormValues>({
        resolver: zodResolver(schema),
        defaultValues: {
            kind: "weekly",
            assignmentType: "none",
            assignmentId: "",
            name: "",
            days: [],
            startsOn: getLocalDate(),
            endsOn: "",
            startTime: "18:00",
            endTime: "22:00",
            timezone: organizationTimezone ?? "",
            graceMinutes: 10,
            minAttendanceMinutes: null,
            breakMinutes: 0,
            reason: "",
        },
    });
    const kind = useWatch({ control, name: "kind" });
    const selectedDays = useWatch({ control, name: "days" });
    const assignmentType = useWatch({ control, name: "assignmentType" });
    const membersQuery = useMembers({ page: 1 });
    const teamsQuery = useMemberTeams();
    const { createSchedule, isPending } = useCreateSchedule(organizationId);

    const memberOptions = [
        { value: "none", label: t("assignment.unassigned") },
        ...(membersQuery.data?.items ?? []).map((member) => ({
            value: member.id,
            label: member.user.name || member.user.phone || member.id,
        })),
    ];
    const teamOptions = [
        { value: "none", label: t("assignment.unassigned") },
        ...(teamsQuery.data ?? []).map((team) => ({
            value: team.id,
            label: team.name,
        })),
    ];

    const toggleDay = (day: number) => {
        const nextDays = selectedDays.includes(day)
            ? selectedDays.filter((current) => current !== day)
            : [...selectedDays, day].sort((a, b) => a - b);
        setValue("days", nextDays, { shouldDirty: true, shouldValidate: true });
    };

    const onSubmit = handleSubmit(async (values) => {
        setFormError(null);
        const input: CreateScheduleInput = {
            kind: values.kind,
            name: values.name.trim(),
            startsOn: values.startsOn,
            endsOn: values.endsOn || null,
            startTime: values.startTime,
            endTime: values.endTime,
            timezone: values.timezone || null,
            graceMinutes: values.graceMinutes,
            minAttendanceMinutes: values.minAttendanceMinutes,
            breakMinutes: values.breakMinutes,
            ...(values.kind === "weekly" ? { days: values.days } : {}),
            ...(values.assignmentType === "member"
                ? { membershipId: values.assignmentId }
                : {}),
            ...(values.assignmentType === "team"
                ? { teamId: values.assignmentId }
                : {}),
        };
        try {
            await createSchedule(input);
            onClose();
        } catch (error) {
            if (error instanceof ScheduleRequestError && error.errors) {
                for (const [field, messages] of Object.entries(error.errors)) {
                    const formField = mapScheduleFieldToFormField(field);
                    const message = messages.find(Boolean);
                    if (formField && message) {
                        setError(formField, { type: "server", message });
                    }
                }
            }
            setFormError(t("feedback.createFailed"));
        }
    });

    const kindOptions = [
        { value: "weekly", label: t("kind.weekly") },
        { value: "one_off", label: t("kind.oneOff") },
    ];
    const assignmentOptions = [
        { value: "none", label: t("assignment.none") },
        { value: "member", label: t("assignment.member") },
        { value: "team", label: t("assignment.team") },
    ];

    return (
        <Dialog open onOpenChange={(open) => !open && !isPending && onClose()}>
            <DialogContent
                size="lg"
                className="gap-0"
                showCloseButton={!isPending}
            >
                <form
                    onSubmit={onSubmit}
                    noValidate
                    className="flex min-h-0 flex-1 flex-col"
                >
                    <DialogHeader>
                        <DialogTitle>
                            {t("dialog.title")}
                        </DialogTitle>
                        <DialogDescription>
                            {t("dialog.subtitle")}
                        </DialogDescription>
                    </DialogHeader>

                    <DialogBody className="grid gap-6">
                    <section className="grid gap-4">
                    <h3 className="text-sm font-semibold text-foreground">
                        {t("sections.basic")}
                    </h3>
                    <div className="grid gap-2">
                        <label htmlFor="schedule-name" className="text-14 font-semibold">
                            {t("fields.name")}
                        </label>
                        <Input
                            id="schedule-name"
                            maxLength={120}
                            disabled={isPending}
                            className={FIELD_CLASS}
                            aria-invalid={Boolean(errors.name)}
                            {...register("name")}
                        />
                        {errors.name ? (
                            <p role="alert" className="text-12 text-error-500">
                                {errors.name.message}
                            </p>
                        ) : null}
                    </div>

                    <div className="grid gap-2 sm:max-w-sm">
                        <label className="text-14 font-semibold">{t("fields.kind")}</label>
                        <Controller
                            control={control}
                            name="kind"
                            render={({ field }) => (
                                <AppSelect
                                    value={field.value}
                                    onValueChange={(value) =>
                                        field.onChange(
                                            value === "one_off"
                                                ? "one_off"
                                                : "weekly",
                                        )
                                    }
                                    ariaLabel={t("fields.kind")}
                                    options={kindOptions}
                                    disabled={isPending}
                                />
                            )}
                        />
                    </div>
                    </section>

                    <section className="grid gap-4">
                    <h3 className="text-sm font-semibold text-foreground">
                        {t("sections.assignment")}
                    </h3>
                    <div className="grid gap-2 sm:max-w-sm">
                        <label className="text-14 font-semibold">
                            {t("fields.assignment")}
                        </label>
                        <Controller
                            control={control}
                            name="assignmentType"
                            render={({ field }) => (
                                <AppSelect
                                    value={field.value}
                                    onValueChange={(value) => {
                                        field.onChange(
                                            value === "member" || value === "team"
                                                ? value
                                                : "none",
                                        );
                                        setValue("assignmentId", "", {
                                            shouldDirty: true,
                                            shouldValidate: true,
                                        });
                                    }}
                                    ariaLabel={t("fields.assignment")}
                                    options={assignmentOptions}
                                    disabled={isPending}
                                />
                            )}
                        />
                    </div>
                    {assignmentType !== "none" ? (
                        <div className="grid gap-2">
                            <label className="text-14 font-semibold">
                                {assignmentType === "member"
                                    ? t("assignment.selectMember")
                                    : t("assignment.selectTeam")}
                            </label>
                            <Controller
                                control={control}
                                name="assignmentId"
                                render={({ field }) => (
                                    <AppSelect
                                        value={field.value || "none"}
                                        onValueChange={(value) =>
                                            field.onChange(
                                                value === "none" ? "" : value,
                                            )
                                        }
                                        ariaLabel={
                                            assignmentType === "member"
                                                ? t("assignment.selectMember")
                                                : t("assignment.selectTeam")
                                        }
                                        options={
                                            assignmentType === "member"
                                                ? memberOptions
                                                : teamOptions
                                        }
                                        disabled={
                                            isPending ||
                                            (assignmentType === "member"
                                                ? membersQuery.isPending ||
                                                  membersQuery.isError
                                                : teamsQuery.isPending ||
                                                  teamsQuery.isError)
                                        }
                                    />
                                )}
                            />
                            {errors.assignmentId ? (
                                <p role="alert" className="text-12 text-error-500">
                                    {errors.assignmentId.message}
                                </p>
                            ) : null}
                            {(membersQuery.isError && assignmentType === "member") ||
                            (teamsQuery.isError && assignmentType === "team") ? (
                                <p role="alert" className="text-12 text-error-500">
                                    {t("feedback.assignmentsFailed")}
                                </p>
                            ) : null}
                        </div>
                    ) : null}
                    </section>

                    <section className="grid gap-4">
                    <h3 className="text-sm font-semibold text-foreground">
                        {t("sections.timing")}
                    </h3>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Field
                            id="schedule-starts-on"
                            label={t("fields.startsOn")}
                            type="date"
                            disabled={isPending}
                            error={errors.startsOn?.message}
                            register={register("startsOn")}
                        />
                        <Field
                            id="schedule-ends-on"
                            label={t("fields.endsOn")}
                            type="date"
                            disabled={isPending}
                            error={errors.endsOn?.message}
                            register={register("endsOn")}
                        />
                        <Field
                            id="schedule-start-time"
                            label={t("fields.startTime")}
                            type="time"
                            disabled={isPending}
                            error={errors.startTime?.message}
                            register={register("startTime")}
                        />
                        <Field
                            id="schedule-end-time"
                            label={t("fields.endTime")}
                            type="time"
                            disabled={isPending}
                            error={errors.endTime?.message}
                            register={register("endTime")}
                        />
                    </div>

                    {kind === "weekly" ? (
                        <fieldset className="grid gap-2">
                            <legend className="text-14 font-semibold">{t("fields.days")}</legend>
                            <div className="flex flex-wrap gap-3">
                                {WEEKDAYS.map((day) => (
                                    <label
                                        key={day}
                                        className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-14"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={selectedDays.includes(day)}
                                            disabled={isPending}
                                            onChange={() => toggleDay(day)}
                                        />
                                        {t(`days.${day}`)}
                                    </label>
                                ))}
                            </div>
                            {errors.days ? (
                                <p role="alert" className="text-12 text-error-500">
                                    {errors.days.message}
                                </p>
                            ) : null}
                        </fieldset>
                    ) : null}

                    <Field
                        id="schedule-timezone"
                        label={t("fields.timezone")}
                        disabled={isPending}
                        error={errors.timezone?.message}
                        register={register("timezone")}
                        placeholder="Africa/Cairo"
                    />
                    </section>

                    <section className="grid gap-4">
                    <h3 className="text-sm font-semibold text-foreground">
                        {t("sections.attendance")}
                    </h3>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <NumberField
                            id="schedule-grace"
                            label={t("fields.graceMinutes")}
                            min={0}
                            max={240}
                            disabled={isPending}
                            error={errors.graceMinutes?.message}
                            register={register("graceMinutes", {
                                valueAsNumber: true,
                            })}
                        />
                        <Controller
                            name="minAttendanceMinutes"
                            control={control}
                            render={({ field }) => (
                                <div className="grid gap-2">
                                    <label htmlFor="schedule-min-attendance" className="text-14 font-semibold">
                                        {t("fields.minAttendance")}
                                    </label>
                                    <Input
                                        id="schedule-min-attendance"
                                        type="number"
                                        min={1}
                                        max={1440}
                                        value={field.value ?? ""}
                                        disabled={isPending}
                                        className={FIELD_CLASS}
                                        onChange={(event) =>
                                            field.onChange(
                                                event.target.value === ""
                                                    ? null
                                                    : Number(event.target.value),
                                            )
                                        }
                                    />
                                    {errors.minAttendanceMinutes ? (
                                        <p role="alert" className="text-12 text-error-500">
                                            {errors.minAttendanceMinutes.message}
                                        </p>
                                    ) : null}
                                </div>
                            )}
                        />
                        <NumberField
                            id="schedule-break-minutes"
                            label={t("fields.breakMinutes")}
                            min={0}
                            max={480}
                            disabled={isPending}
                            error={errors.breakMinutes?.message}
                            register={register("breakMinutes", {
                                valueAsNumber: true,
                            })}
                        />
                    </div>
                    </section>

                    {formError ? (
                        <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-14 text-destructive">
                            {formError}
                        </p>
                    ) : null}

                    </DialogBody>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            disabled={isPending}
                        >
                            {t("dialog.cancel")}
                        </Button>
                        <Button
                            type="submit"
                            variant="gradient"
                            isLoading={isPending}
                        >
                            {t("dialog.create")}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

interface FieldProps {
    id: string;
    label: string;
    type?: string;
    disabled: boolean;
    error?: string;
    placeholder?: string;
    register: UseFormRegisterReturn;
}

function Field({
    id,
    label,
    type = "text",
    disabled,
    error,
    placeholder,
    register,
}: FieldProps) {
    return (
        <div className="grid gap-2">
            <label htmlFor={id} className="text-14 font-semibold">
                {label}
            </label>
            <Input
                id={id}
                type={type}
                disabled={disabled}
                placeholder={placeholder}
                className={FIELD_CLASS}
                aria-invalid={Boolean(error)}
                {...register}
            />
            {error ? (
                <p role="alert" className="text-12 text-error-500">
                    {error}
                </p>
            ) : null}
        </div>
    );
}

interface NumberFieldProps {
    id: string;
    label: string;
    min: number;
    max: number;
    disabled: boolean;
    error?: string;
    register: UseFormRegisterReturn;
}

function NumberField({
    id,
    label,
    min,
    max,
    disabled,
    error,
    register,
}: NumberFieldProps) {
    return (
        <div className="grid gap-2">
            <label htmlFor={id} className="text-14 font-semibold">
                {label}
            </label>
            <Input
                id={id}
                type="number"
                min={min}
                max={max}
                disabled={disabled}
                className={FIELD_CLASS}
                aria-invalid={Boolean(error)}
                {...register}
            />
            {error ? (
                <p role="alert" className="text-12 text-error-500">
                    {error}
                </p>
            ) : null}
        </div>
    );
}
