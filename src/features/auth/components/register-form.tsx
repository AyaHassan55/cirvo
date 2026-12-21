"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PhoneInput } from "@/features/auth/components/phone-input";
import { PasswordInput } from "@/features/auth/components/password-input";
import { useRegister } from "@/features/auth/hooks/use-register";
import { studentCountOptions } from "@/features/auth/constants/auth-options";
import {
    createSignUpSchema,
    type SignUpFormValues,
} from "@/features/auth/schemas/sign-up.schema";
import { AuthFormField } from "./auth-form-field";
import {
    authCountryButtonClass,
    authInputClass,
} from "./auth-styles";
import { toast } from "sonner";

export function RegisterForm() {
    const t = useTranslations("auth.register");
    const validation = useTranslations("auth.validation");
    const feedback = useTranslations("auth.feedback");
    const router = useRouter();
    const signUpSchema = useMemo(
        () =>
            createSignUpSchema({
                companyNameRequired: validation("companyNameRequired"),
                fullNameRequired: validation("fullNameRequired"),
                countryRequired: validation("countryRequired"),
                phoneRequired: validation("phoneRequired"),
                phoneInvalid: validation("phoneInvalid"),
                passwordMinLength: validation("passwordMinLength"),
                confirmPasswordRequired: validation("confirmPasswordRequired"),
                studentCountRequired: validation("studentCountRequired"),
                termsRequired: validation("termsRequired"),
                passwordsDontMatch: validation("passwordsDontMatch"),
            }),
        [validation],
    );

    const {
        register,
        control,
        handleSubmit,
        setValue,
        watch,
        formState: { errors, isSubmitting },
    } = useForm<SignUpFormValues>({
        resolver: zodResolver(signUpSchema),
        defaultValues: {
            companyName: "",
            fullName: "",
            countryCode: "EG",
            phone: "",
            password: "",
            confirmPassword: "",
            studentCount: "",
            acceptTerms: false,
        },
    });

    const {
        mutateAsync: registerCompany,
        isPending,
        isError,
        error,
    } = useRegister();

    const onSubmit = async (values: SignUpFormValues) => {
        try {
            await registerCompany(values);
            toast.success(feedback("registrationSuccess"));
            router.push("/login");
        } catch {
            // The mutation error is rendered below.
        }
    };

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            className="mt-8 space-y-5"
        >
            <AuthFormField
                id="companyName"
                label={t("companyName")}
                error={errors.companyName?.message}
            >
                <Input
                    id="companyName"
                    placeholder={t("companyNamePlaceholder")}
                    className={authInputClass}
                    {...register("companyName")}
                    aria-invalid={!!errors.companyName}
                    disabled={isSubmitting}
                />
            </AuthFormField>

            <AuthFormField
                id="fullName"
                label={t("fullName")}
                error={errors.fullName?.message}
            >
                <Input
                    id="fullName"
                    placeholder={t("fullNamePlaceholder")}
                    className={authInputClass}
                    {...register("fullName")}
                    aria-invalid={!!errors.fullName}
                    disabled={isSubmitting}
                />
            </AuthFormField>

            <AuthFormField
                id="phone"
                label={t("phoneNumber")}
                error={errors.phone?.message || errors.countryCode?.message}
            >
                <Controller
                    name="phone"
                    control={control}
                    render={({ field }) => (
                        <PhoneInput
                            name={field.name}
                            value={field.value}
                            onChange={field.onChange}
                            onBlur={field.onBlur}
                            countryCode={watch("countryCode")}
                            onCountryCodeChange={(value) =>
                                setValue("countryCode", value, {
                                    shouldValidate: true,
                                    shouldDirty: true,
                                })
                            }
                            disabled={isSubmitting}
                            invalid={!!errors.phone || !!errors.countryCode}
                            inputClassName={authInputClass}
                            countryButtonClassName={authCountryButtonClass}
                        />
                    )}
                />
            </AuthFormField>

            <AuthFormField
                id="password"
                label={t("password")}
                error={errors.password?.message}
            >
                <Controller
                    name="password"
                    control={control}
                    render={({ field }) => (
                        <PasswordInput
                            id="password"
                            name={field.name}
                            value={field.value}
                            onChange={field.onChange}
                            onBlur={field.onBlur}
                            placeholder={t("passwordPlaceholder")}
                            disabled={isSubmitting}
                            invalid={!!errors.password}
                            className={authInputClass}
                        />
                    )}
                />
            </AuthFormField>

            <AuthFormField
                id="confirmPassword"
                label={t("confirmPassword")}
                error={errors.confirmPassword?.message}
            >
                <Controller
                    name="confirmPassword"
                    control={control}
                    render={({ field }) => (
                        <PasswordInput
                            id="confirmPassword"
                            name={field.name}
                            value={field.value}
                            onChange={field.onChange}
                            onBlur={field.onBlur}
                            placeholder={t("confirmPasswordPlaceholder")}
                            disabled={isSubmitting}
                            invalid={!!errors.confirmPassword}
                            className={authInputClass}
                        />
                    )}
                />
            </AuthFormField>

            <AuthFormField
                id="studentCount"
                label={t("studentCount")}
                error={errors.studentCount?.message}
            >
                <select
                    id="studentCount"
                    {...register("studentCount")}
                    aria-invalid={!!errors.studentCount}
                    disabled={isSubmitting}
                    className={authInputClass}
                >
                    <option value="" disabled>
                        {t("studentCountPlaceholder")}
                    </option>
                    {studentCountOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.value === "100+"
                                ? t("studentCountMoreThan100")
                                : option.label}
                        </option>
                    ))}
                </select>
            </AuthFormField>

            <div className="space-y-1">
                <label className="flex cursor-pointer items-start gap-2 text-xs text-[#75767A] dark:text-[#9AA2B4]">
                    <input
                        type="checkbox"
                        {...register("acceptTerms")}
                        aria-invalid={!!errors.acceptTerms}
                        disabled={isSubmitting}
                        className="mt-0.5 size-3.5 accent-primary"
                    />
                    <span>
                        {t("termsPrefix")}{" "}
                        <Link href="/terms" className="font-medium text-primary hover:underline">
                            {t("terms")}
                        </Link>{" "}{t("termsJoiner")}{" "}
                        <Link
                            href="/privacy"
                            className="font-medium text-primary hover:underline"
                        >
                            {t("privacyPolicy")}
                        </Link>
                    </span>
                </label>

                {errors.acceptTerms && (
                    <p role="alert" className="text-xs text-destructive">
                        {errors.acceptTerms.message}
                    </p>
                )}
            </div>

            <Button
                type="submit"
                variant="gradient"
                size="xl"
                className="h-11 w-full rounded-lg text-sm font-medium"
                disabled={isSubmitting || isPending}
            >
                {isPending ? t("creatingRequest") : t("submit")}
            </Button>

            {isError && (
                <p className="mt-2 text-sm text-destructive">
                    {error || feedback("registrationFailed")}
                </p>
            )}

        </form>
    );
}