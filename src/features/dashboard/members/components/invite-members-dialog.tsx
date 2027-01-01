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
import { PhoneInput } from "@/features/auth/components/phone-input";
import { formatPhoneForBackend } from "@/features/auth/utils/phone";

import { useCreateMember } from "../hooks/use-create-member";
import {
    createMemberFormSchema,
    toCreateMemberInput,
    type CreateMemberFormInput,
    type CreateMemberFormOutput,
} from "../schemas/member.schema";
import { MEMBER_ROLES, type MemberRole } from "../types";
import {
    getMembersErrorMessage,
    mapBackendFieldToFormField,
    MembersRequestError,
} from "../utils/members";
import { AppSelect } from "../../shared/components/app-select";

interface InviteMembersDialogProps {
    onClose: () => void;
}

const FIELD_CLASS =
    "h-11 rounded-[12px] border-gray-400 bg-card px-3.5 font-inter text-14 leading-5 font-semibold text-gray-950";

/**
 * Create-member dialog matching the existing Figma modal style. Uses the real
 * POST /orgs/{organization}/members flow with client-side validation and maps
 * backend field validation errors back onto the form fields.
 */
export function InviteMembersDialog({ onClose }: InviteMembersDialogProps) {
    const t = useTranslations("dashboard.members.dialog");
    const tValidation = useTranslations("dashboard.members.dialog.errors");
    const tRoles = useTranslations("dashboard.members.roles");
    const tFeedback = useTranslations("dashboard.members.feedback");

    const { createMember, isPending } = useCreateMember();
    const [formError, setFormError] = useState<string | null>(null);

    const schema = useMemo(
        () =>
            createMemberFormSchema({
                nameRequired: tValidation("nameRequired"),
                nameMax: tValidation("nameMax"),
                phoneRequired: tValidation("phoneRequired"),
                phoneInvalid: tValidation("phoneInvalid"),
                countryInvalid: tValidation("countryInvalid"),
                roleRequired: tValidation("roleRequired"),
            }),
        [tValidation],
    );

    const {
        control,
        register,
        handleSubmit,
        setError,
        setValue,
        formState: { errors },
    } = useForm<CreateMemberFormInput, unknown, CreateMemberFormOutput>({
        resolver: zodResolver(schema),
        defaultValues: {
            name: "",
            phone: "",
            countryCode: "EG",
            role: "student",
        },
        mode: "onSubmit",
    });

    const countryCode = useWatch({ control, name: "countryCode" });

    const roleOptions = useMemo(
        () =>
            MEMBER_ROLES.map((role) => ({
                value: role,
                label: tRoles(role),
            })),
        [tRoles],
    );

    const onSubmit = handleSubmit(async (values) => {
        setFormError(null);

        const createMemberFormFields = [
            "name",
            "phone",
            "countryCode",
            "role",
        ] as const;
        type CreateMemberFormField = (typeof createMemberFormFields)[number];
        const isCreateMemberFormField = (
            field: string | null,
        ): field is CreateMemberFormField =>
            field !== null &&
            (createMemberFormFields as readonly string[]).includes(field);

        let internationalPhone: string;
        try {
            internationalPhone = formatPhoneForBackend(
                values.phone,
                values.countryCode,
            );
        } catch {
            setError("phone", {
                type: "server",
                message: tValidation("phoneInvalid"),
            });
            return;
        }

        const payload = toCreateMemberInput({
            ...values,
            phone: internationalPhone,
        });

        try {
            await createMember(payload);
            onClose();
        } catch (error) {
            if (error instanceof MembersRequestError) {
                let mappedFieldError = false;

                if (error.code === "VALIDATION" && error.errors) {
                    for (const [field, messages] of Object.entries(
                        error.errors,
                    )) {
                        const formField = mapBackendFieldToFormField(field);
                        const message = messages.find(Boolean);

                        if (
                            isCreateMemberFormField(formField) &&
                            message
                        ) {
                            setError(formField, {
                                type: "server",
                                message,
                            });
                            mappedFieldError = true;
                        }
                    }
                }

                if (!mappedFieldError) {
                    setFormError(
                        getMembersErrorMessage(
                            error,
                            tFeedback,
                            "createFailed",
                        ),
                    );
                }
            } else {
                setFormError(tFeedback("createFailed"));
            }
        }
    });

    return (
        <Dialog
            open
            onOpenChange={(open) => {
                if (!open && !isPending) onClose();
            }}
        >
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
                        <DialogTitle>
                            {t("title")}
                        </DialogTitle>
                        <DialogDescription>
                            {t("subtitle")}
                        </DialogDescription>
                    </DialogHeader>

                    <DialogBody className="grid gap-5">
                    <div className="flex w-full flex-col gap-2">
                        <label
                            htmlFor="member-name"
                            className="font-pjs text-14 leading-5 font-semibold text-gray-950"
                        >
                            {t("nameLabel")}
                        </label>
                        <Input
                            id="member-name"
                            autoComplete="name"
                            placeholder={t("namePlaceholder")}
                            disabled={isPending}
                            aria-invalid={Boolean(errors.name)}
                            aria-describedby={
                                errors.name ? "member-name-error" : undefined
                            }
                            className={FIELD_CLASS}
                            {...register("name")}
                        />
                        {errors.name ? (
                            <p
                                id="member-name-error"
                                role="alert"
                                className="text-12 leading-4 text-error-500"
                            >
                                {errors.name.message}
                            </p>
                        ) : null}
                    </div>

                    <div className="flex w-full flex-col gap-2">
                        <label
                            htmlFor="member-phone"
                            className="font-pjs text-14 leading-5 font-semibold text-gray-950"
                        >
                            {t("phoneLabel")}
                        </label>
                        <Controller
                            name="phone"
                            control={control}
                            render={({ field }) => (
                                <PhoneInput
                                    id="member-phone"
                                    name={field.name}
                                    value={field.value}
                                    onChange={field.onChange}
                                    onBlur={field.onBlur}
                                    countryCode={countryCode}
                                    onCountryCodeChange={(value) =>
                                        setValue("countryCode", value, {
                                            shouldValidate: true,
                                            shouldDirty: true,
                                        })
                                    }
                                    disabled={isPending}
                                    invalid={
                                        Boolean(errors.phone) ||
                                        Boolean(errors.countryCode)
                                    }
                                    inputClassName={FIELD_CLASS}
                                    countryButtonClassName="h-11 rounded-[12px] border-gray-400 bg-card font-inter text-14 leading-5 font-semibold text-gray-950"
                                />
                            )}
                        />
                        {errors.phone || errors.countryCode ? (
                            <p
                                id="member-phone-error"
                                role="alert"
                                className="text-12 leading-4 text-error-500"
                            >
                                {errors.phone?.message ??
                                    errors.countryCode?.message}
                            </p>
                        ) : null}
                    </div>

                    <div className="flex w-full flex-col gap-2">
                        <label
                            htmlFor="member-role"
                            className="font-pjs text-14 leading-5 font-semibold text-gray-950"
                        >
                            {t("roleLabel")}
                        </label>
                        <Controller
                            name="role"
                            control={control}
                            render={({ field }) => (
                                <AppSelect
                                    id="member-role"
                                    value={field.value}
                                    onValueChange={(value) =>
                                        field.onChange(value as MemberRole)
                                    }
                                    ariaLabel={t("roleLabel")}
                                    ariaDescribedBy={
                                        errors.role
                                            ? "member-role-error"
                                            : undefined
                                    }
                                    placeholder={t("rolePlaceholder")}
                                    options={roleOptions}
                                    invalid={Boolean(errors.role)}
                                    disabled={isPending}
                                    triggerClassName="h-11! w-full justify-between rounded-[12px] border-gray-400 bg-card px-3.5 font-inter text-14 leading-5 font-semibold text-gray-950"
                                />
                            )}
                        />
                        {errors.role ? (
                            <p
                                id="member-role-error"
                                role="alert"
                                className="text-12 leading-4 text-error-500"
                            >
                                {errors.role.message}
                            </p>
                        ) : null}
                    </div>

                    {formError ? (
                        <p
                            role="alert"
                            className="rounded-[10px] border border-destructive/30 bg-destructive/10 px-3.5 py-3 font-inter text-14 leading-5 text-destructive"
                        >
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
                            className="h-10 min-w-20.25 rounded-8 border-gray-300 px-4 font-pjs text-14 leading-none font-semibold text-gray-400 hover:bg-gray-50"
                        >
                            {t("close")}
                        </Button>
                        <Button
                            type="submit"
                            variant="gradient"
                            isLoading={isPending}
                            loadingText={t("submitting")}
                            className="h-10 min-w-40 rounded-8 px-4 font-pjs text-14 text-white leading-none font-semibold"
                        >
                            {t("submit")}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
