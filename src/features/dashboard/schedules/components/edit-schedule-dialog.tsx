"use client";

import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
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
import { Textarea } from "@/components/ui/textarea";
import type { UseFormRegisterReturn } from "react-hook-form";

import {
    SCHEDULE_REASON_MAX_LENGTH,
    scheduleFormSchema,
    type ScheduleFormValues,
} from "../schemas/schedule.schema";
import type { ScheduleResource, UpdateScheduleInput } from "../types";
import { useUpdateSchedule } from "../hooks/use-update-schedule";
import {
    mapScheduleFieldToFormField,
    ScheduleRequestError,
} from "../utils/schedules";

const FIELD_CLASS =
    "h-11 rounded-lg border-gray-300 bg-card font-inter text-14 text-gray-950";
const WEEKDAYS = [1, 2, 3, 4, 5, 6, 7] as const;

interface EditScheduleDialogProps {
    organizationId: string;
    schedule: ScheduleResource;
    onClose: () => void;
}

export function EditScheduleDialog({
    organizationId,
    schedule,
    onClose,
}: EditScheduleDialogProps) {
    const t = useTranslations("dashboard.schedules");
    const tErrors = useTranslations("dashboard.schedules.validation");
    const [formError, setFormError] = useState<string | null>(null);
    const [confirmationOpen, setConfirmationOpen] = useState(false);
    const [updateInput, setUpdateInput] = useState<UpdateScheduleInput | null>(null);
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
            kind: schedule.kind,
            assignmentType: "none",
            assignmentId: "",
            name: schedule.name,
            days: [...schedule.days],
            startsOn: schedule.startsOn,
            endsOn: schedule.endsOn ?? "",
            startTime: schedule.startTime,
            endTime: schedule.endTime,
            timezone: schedule.timezone ?? "",
            graceMinutes: schedule.graceMinutes,
            minAttendanceMinutes: schedule.minAttendanceMinutes,
            breakMinutes: schedule.breakMinutes,
            reason: "",
        },
    });
    const selectedDays = useWatch({ control, name: "days" });
    const reason = useWatch({ control, name: "reason" });
    const { updateSchedule, isPending } = useUpdateSchedule(
        organizationId,
        schedule.id,
    );

    const submit = handleSubmit((values) => {
        setFormError(null);
        const changes: UpdateScheduleInput = {};
        if (values.name.trim() !== schedule.name) changes.name = values.name.trim();
        if (
            schedule.kind === "weekly" &&
            values.days.slice().sort((a, b) => a - b).join(",") !==
                schedule.days.slice().sort((a, b) => a - b).join(",")
        ) {
            changes.days = values.days.slice().sort((a, b) => a - b);
        }
        if (values.startsOn !== schedule.startsOn) {
            changes.startsOn = values.startsOn;
        }
        const newEndsOn = values.endsOn || null;
        if (newEndsOn !== schedule.endsOn) changes.endsOn = newEndsOn;
        if (values.startTime !== schedule.startTime) {
            changes.startTime = values.startTime;
        }
        if (values.endTime !== schedule.endTime) {
            changes.endTime = values.endTime;
        }
        const newTimezone = values.timezone || null;
        if (newTimezone !== schedule.timezone) {
            changes.timezone = newTimezone;
        }
        if (values.graceMinutes !== schedule.graceMinutes) {
            changes.graceMinutes = values.graceMinutes;
        }
        if (values.minAttendanceMinutes !== schedule.minAttendanceMinutes) {
            changes.minAttendanceMinutes = values.minAttendanceMinutes;
        }
        if (values.breakMinutes !== schedule.breakMinutes) {
            changes.breakMinutes = values.breakMinutes;
        }
        if (Object.keys(changes).length === 0) {
            setFormError(t("edit.noChanges"));
            return;
        }
        const normalizedReason = values.reason.trim();
        if (normalizedReason) changes.reason = normalizedReason;
        setUpdateInput(changes);
        setConfirmationOpen(true);
    });

    const confirmUpdate = async () => {
        if (!updateInput) return;
        setFormError(null);
        try {
            await updateSchedule(updateInput);
            setConfirmationOpen(false);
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
            setFormError(t("feedback.updateFailed"));
        }
    };

    const toggleDay = (day: number) => {
        const days = selectedDays.includes(day)
            ? selectedDays.filter((current) => current !== day)
            : [...selectedDays, day].sort((a, b) => a - b);
        setValue("days", days, { shouldDirty: true, shouldValidate: true });
    };

    return (
        <>
            <Dialog open onOpenChange={(open) => !open && !isPending && onClose()}>
                <DialogContent
                    size="lg"
                    className="gap-0"
                    showCloseButton={!isPending}
                >
                    <form
                        onSubmit={submit}
                        noValidate
                        className="flex min-h-0 flex-1 flex-col"
                    >
                        <DialogHeader>
                            <DialogTitle>
                                {t("edit.title")}
                            </DialogTitle>
                            <DialogDescription>
                                {t("edit.subtitle")}
                            </DialogDescription>
                        </DialogHeader>

                        <DialogBody className="grid gap-6">
                        <section className="grid gap-4">
                        <h3 className="text-sm font-semibold text-foreground">
                            {t("sections.basic")}
                        </h3>
                        <div className="grid gap-2">
                            <label htmlFor="edit-schedule-name" className="text-14 font-semibold">
                                {t("fields.name")}
                            </label>
                            <Input
                                id="edit-schedule-name"
                                maxLength={120}
                                disabled={isPending}
                                className={FIELD_CLASS}
                                aria-invalid={Boolean(errors.name)}
                                {...register("name")}
                            />
                            {errors.name ? (
                                <FieldError>{errors.name.message}</FieldError>
                            ) : null}
                        </div>

                        <div className="grid gap-2 sm:max-w-sm">
                            <label className="text-14 font-semibold">{t("fields.kind")}</label>
                            <Input
                                value={
                                    schedule.kind === "weekly"
                                        ? t("kind.weekly")
                                        : t("kind.oneOff")
                                }
                                readOnly
                                className={FIELD_CLASS}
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
                            <Input
                                value={
                                    schedule.membership?.user.name ??
                                    schedule.team?.name ??
                                    t("assignment.unassigned")
                                }
                                readOnly
                                className={FIELD_CLASS}
                            />
                        </div>
                        </section>
                        <section className="grid gap-4">
                        <h3 className="text-sm font-semibold text-foreground">
                            {t("sections.timing")}
                        </h3>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <EditField
                                id="edit-starts-on"
                                label={t("fields.startsOn")}
                                type="date"
                                disabled={isPending}
                                error={errors.startsOn?.message}
                                register={register("startsOn")}
                            />
                            <EditField
                                id="edit-ends-on"
                                label={t("fields.endsOn")}
                                type="date"
                                disabled={isPending}
                                error={errors.endsOn?.message}
                                register={register("endsOn")}
                            />
                            <EditField
                                id="edit-start-time"
                                label={t("fields.startTime")}
                                type="time"
                                disabled={isPending}
                                error={errors.startTime?.message}
                                register={register("startTime")}
                            />
                            <EditField
                                id="edit-end-time"
                                label={t("fields.endTime")}
                                type="time"
                                disabled={isPending}
                                error={errors.endTime?.message}
                                register={register("endTime")}
                            />
                        </div>

                        {schedule.kind === "weekly" ? (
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
                                    <FieldError>{errors.days.message}</FieldError>
                                ) : null}
                            </fieldset>
                        ) : null}

                        <EditField
                            id="edit-timezone"
                            label={t("fields.timezone")}
                            disabled={isPending}
                            error={errors.timezone?.message}
                            placeholder="Africa/Cairo"
                            register={register("timezone")}
                        />
                        </section>

                        <section className="grid gap-4">
                        <h3 className="text-sm font-semibold text-foreground">
                            {t("sections.attendance")}
                        </h3>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <EditNumberField
                                id="edit-grace"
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
                                        <label htmlFor="edit-min-attendance" className="text-14 font-semibold">
                                            {t("fields.minAttendance")}
                                        </label>
                                        <Input
                                            id="edit-min-attendance"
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
                                            <FieldError>
                                                {errors.minAttendanceMinutes.message}
                                            </FieldError>
                                        ) : null}
                                    </div>
                                )}
                            />
                            <EditNumberField
                                id="edit-break-minutes"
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

                        <div className="grid gap-2">
                            <label htmlFor="edit-schedule-reason" className="text-14 font-semibold">
                                {t("edit.reason")}
                            </label>
                            <Textarea
                                id="edit-schedule-reason"
                                value={reason}
                                maxLength={SCHEDULE_REASON_MAX_LENGTH}
                                onChange={(event) =>
                                    setValue("reason", event.target.value, {
                                        shouldDirty: true,
                                    })
                                }
                                disabled={isPending}
                                className="min-h-24"
                            />
                            <p className="text-end text-12 text-gray-400">
                                {reason.length}/{SCHEDULE_REASON_MAX_LENGTH}
                            </p>
                            {errors.reason ? (
                                <FieldError>{errors.reason.message}</FieldError>
                            ) : null}
                        </div>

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
                                {t("edit.save")}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog
                open={confirmationOpen}
                onOpenChange={(open) =>
                    !isPending && setConfirmationOpen(open)
                }
            >
                <DialogContent
                    size="sm"
                    className="gap-0"
                    showCloseButton={!isPending}
                >
                    <DialogHeader>
                        <DialogTitle>{t("edit.confirmTitle")}</DialogTitle>
                        <DialogDescription>
                            {t("edit.futureRegeneration")}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setConfirmationOpen(false)}
                            disabled={isPending}
                        >
                            {t("dialog.cancel")}
                        </Button>
                        <Button
                            type="button"
                            variant="gradient"
                            onClick={() => void confirmUpdate()}
                            isLoading={isPending}
                        >
                            {t("edit.confirm")}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

function EditField({
    id,
    label,
    type = "text",
    disabled,
    error,
    placeholder,
    register,
}: {
    id: string;
    label: string;
    type?: string;
    disabled: boolean;
    error?: string;
    placeholder?: string;
    register: UseFormRegisterReturn;
}) {
    return (
        <div className="grid gap-2">
            <label htmlFor={id} className="text-14 font-semibold">
                {label}
            </label>
            <Input
                id={id}
                type={type}
                placeholder={placeholder}
                disabled={disabled}
                className={FIELD_CLASS}
                aria-invalid={Boolean(error)}
                {...register}
            />
            {error ? <FieldError>{error}</FieldError> : null}
        </div>
    );
}

function EditNumberField({
    id,
    label,
    min,
    max,
    disabled,
    error,
    register,
}: {
    id: string;
    label: string;
    min: number;
    max: number;
    disabled: boolean;
    error?: string;
    register: UseFormRegisterReturn;
}) {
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
            {error ? <FieldError>{error}</FieldError> : null}
        </div>
    );
}

function FieldError({ children }: { children: string | undefined }) {
    return (
        <p role="alert" className="text-12 text-error-500">
            {children}
        </p>
    );
}
