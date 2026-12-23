"use client";

import { useMemo, useRef, useState } from "react";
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
import {
    AppSelect,
    type AppSelectOption,
} from "@/features/dashboard/shared/components/app-select";

import { useCreateScheduleException } from "../hooks/use-create-schedule-exception";
import { scheduleExceptionFormSchema } from "../schemas/schedule.schema";
import type {
    CreateScheduleExceptionInput,
    ScheduleExceptionFormValues,
} from "../types";
import { ScheduleRequestError } from "../utils/schedules";

interface CreateScheduleExceptionDialogProps {
    organizationId: string;
    memberOptions: AppSelectOption[];
    membersLoading: boolean;
    membersError: boolean;
    onClose: () => void;
}

function getLocalDate(): string {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${now.getFullYear()}-${month}-${day}`;
}

function mapExceptionField(
    field: string,
): keyof ScheduleExceptionFormValues | null {
    switch (field.split(".")[0]) {
        case "kind":
            return "kind";
        case "membership_id":
        case "membershipId":
            return "membershipId";
        case "starts_on":
        case "startsOn":
            return "startsOn";
        case "ends_on":
        case "endsOn":
            return "endsOn";
        case "reason":
            return "reason";
        default:
            return null;
    }
}

export function CreateScheduleExceptionDialog({
    organizationId,
    memberOptions,
    membersLoading,
    membersError,
    onClose,
}: CreateScheduleExceptionDialogProps) {
    const t = useTranslations("dashboard.schedules");
    const [formError, setFormError] = useState<string | null>(null);
    const submitting = useRef(false);
    const schema = useMemo(
        () =>
            scheduleExceptionFormSchema({
                dateInvalid: t("exceptions.validation.dateInvalid"),
                endDateOrder: t("exceptions.validation.endDateOrder"),
                memberRequired: t("exceptions.validation.memberRequired"),
                reasonMax: t("exceptions.validation.reasonMax"),
            }),
        [t],
    );
    const {
        control,
        register,
        handleSubmit,
        setError,
        setValue,
        formState: { errors },
    } = useForm<ScheduleExceptionFormValues>({
        resolver: zodResolver(schema),
        defaultValues: {
            kind: "holiday",
            membershipId: "",
            startsOn: getLocalDate(),
            endsOn: getLocalDate(),
            reason: "",
        },
    });
    const kind = useWatch({ control, name: "kind" });
    const { createScheduleException, isPending } =
        useCreateScheduleException(organizationId);
    const exceptionKindOptions = [
        { value: "holiday", label: t("exceptions.kinds.holiday") },
        { value: "leave", label: t("exceptions.kinds.leave") },
        { value: "absence", label: t("exceptions.kinds.absence") },
    ];
    const options = [
        {
            value: "none",
            label: t("assignment.selectMember"),
        },
        ...memberOptions.filter((option) => option.value !== "all"),
    ];

    const onSubmit = handleSubmit(async (values) => {
        if (submitting.current) return;
        submitting.current = true;
        setFormError(null);
        const input: CreateScheduleExceptionInput = {
            kind: values.kind,
            startsOn: values.startsOn,
            endsOn: values.endsOn,
            ...(values.kind !== "holiday"
                ? { membershipId: values.membershipId }
                : {}),
            ...(values.reason.trim()
                ? { reason: values.reason.trim() }
                : {}),
        };

        try {
            await createScheduleException(input);
            onClose();
        } catch (error) {
            if (error instanceof ScheduleRequestError && error.errors) {
                for (const [field, messages] of Object.entries(error.errors)) {
                    const formField = mapExceptionField(field);
                    const message = messages.find(Boolean);
                    if (formField && message) {
                        setError(formField, {
                            type: "server",
                            message,
                        });
                    }
                }
            }
            setFormError(t("feedback.exceptionCreateFailed"));
        } finally {
            submitting.current = false;
        }
    });

    return (
        <Dialog open onOpenChange={(open) => !open && !isPending && onClose()}>
            <DialogContent
                size="md"
                className="gap-0"
                showCloseButton={!isPending}
            >
                <form
                    onSubmit={onSubmit}
                    noValidate
                    className="flex min-h-0 flex-1 flex-col"
                >
                    <DialogHeader>
                        <DialogTitle>{t("exceptions.createTitle")}</DialogTitle>
                        <DialogDescription>
                            {t("exceptions.createDescription")}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogBody className="grid gap-4">
                        <div className="grid gap-2">
                            <label className="text-sm font-semibold">
                                {t("exceptions.kindLabel")}
                            </label>
                            <Controller
                                control={control}
                                name="kind"
                                render={({ field }) => (
                                    <AppSelect
                                        value={field.value}
                                        onValueChange={(value) => {
                                            if (
                                                value === "holiday" ||
                                                value === "leave" ||
                                                value === "absence"
                                            ) {
                                                field.onChange(value);
                                                if (value === "holiday") {
                                                    setValue("membershipId", "", {
                                                        shouldValidate: true,
                                                    });
                                                }
                                            }
                                        }}
                                        options={exceptionKindOptions}
                                        ariaLabel={t("exceptions.kindLabel")}
                                        disabled={isPending}
                                        triggerClassName="w-full"
                                    />
                                )}
                            />
                        </div>

                        {kind !== "holiday" ? (
                            <div className="grid gap-2">
                                <label className="text-sm font-semibold">
                                    {t("exceptions.member")}
                                </label>
                                <Controller
                                    control={control}
                                    name="membershipId"
                                    render={({ field }) => (
                                        <AppSelect
                                            value={field.value || "none"}
                                            onValueChange={(value) =>
                                                field.onChange(
                                                    value === "none"
                                                        ? ""
                                                        : value,
                                                )
                                            }
                                            options={options}
                                            ariaLabel={t("exceptions.member")}
                                            disabled={
                                                isPending ||
                                                membersLoading ||
                                                membersError
                                            }
                                            triggerClassName="w-full"
                                        />
                                    )}
                                />
                                {errors.membershipId ? (
                                    <p
                                        role="alert"
                                        className="text-sm text-destructive"
                                    >
                                        {errors.membershipId.message}
                                    </p>
                                ) : null}
                                {membersError ? (
                                    <p
                                        role="alert"
                                        className="text-sm text-destructive"
                                    >
                                        {t("feedback.assignmentsFailed")}
                                    </p>
                                ) : null}
                            </div>
                        ) : null}

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-2">
                                <label
                                    htmlFor="exception-starts-on"
                                    className="text-sm font-semibold"
                                >
                                    {t("exceptions.from")}
                                </label>
                                <Input
                                    id="exception-starts-on"
                                    type="date"
                                    disabled={isPending}
                                    aria-invalid={Boolean(errors.startsOn)}
                                    {...register("startsOn")}
                                />
                                {errors.startsOn ? (
                                    <p
                                        role="alert"
                                        className="text-sm text-destructive"
                                    >
                                        {errors.startsOn.message}
                                    </p>
                                ) : null}
                            </div>
                            <div className="grid gap-2">
                                <label
                                    htmlFor="exception-ends-on"
                                    className="text-sm font-semibold"
                                >
                                    {t("exceptions.to")}
                                </label>
                                <Input
                                    id="exception-ends-on"
                                    type="date"
                                    disabled={isPending}
                                    aria-invalid={Boolean(errors.endsOn)}
                                    {...register("endsOn")}
                                />
                                {errors.endsOn ? (
                                    <p
                                        role="alert"
                                        className="text-sm text-destructive"
                                    >
                                        {errors.endsOn.message}
                                    </p>
                                ) : null}
                            </div>
                        </div>

                        <div className="grid gap-2">
                            <label
                                htmlFor="exception-reason"
                                className="text-sm font-semibold"
                            >
                                {t("exceptions.reason")}
                            </label>
                            <Textarea
                                id="exception-reason"
                                maxLength={500}
                                disabled={isPending}
                                aria-invalid={Boolean(errors.reason)}
                                {...register("reason")}
                            />
                            {errors.reason ? (
                                <p
                                    role="alert"
                                    className="text-sm text-destructive"
                                >
                                    {errors.reason.message}
                                </p>
                            ) : null}
                        </div>
                        {formError ? (
                            <p role="alert" className="text-sm text-destructive">
                                {formError}
                            </p>
                        ) : null}
                    </DialogBody>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            disabled={isPending}
                            onClick={onClose}
                        >
                            {t("dialog.cancel")}
                        </Button>
                        <Button
                            type="submit"
                            variant="gradient"
                            isLoading={isPending}
                        >
                            {t("exceptions.create")}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
