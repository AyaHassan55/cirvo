"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { PhoneInput } from "@/features/auth/components/phone-input";
import { PasswordInput } from "@/features/auth/components/password-input";
import { useLogin } from "@/features/auth/hooks/use-login";
import {
    createSignInSchema,
    type SignInFormInput,
    type SignInFormValues,
} from "@/features/auth/schemas/sign-in.schema";
import { AuthFormField } from "./auth-form-field";
import {
    authCountryButtonClass,
    authInputClass,
    authLinkClass,
} from "./auth-styles";

export function LoginForm() {
    const t = useTranslations("auth.login");
    const feedback = useTranslations("auth.feedback");
    const validation = useTranslations("auth.validation");
    const signInSchema = useMemo(
        () =>
            createSignInSchema({
                countryRequired: validation("countryRequired"),
                phoneRequired: validation("phoneRequired"),
                phoneInvalid: validation("phoneInvalid"),
                passwordRequired: validation("passwordRequired"),
                passwordMinLength: validation("passwordMinLength"),
            }),
        [validation],
    );

    const {
        control,
        handleSubmit,
        setValue,
        watch,
        formState: { errors, isSubmitting },
    } = useForm<SignInFormInput, unknown, SignInFormValues>({
        resolver: zodResolver(signInSchema),
        defaultValues: {
            countryCode: "EG",
            phone: "",
            password: "",
        },
    });

    const {
        isPending,
        isError,
        error,
        login,
    } = useLogin();

    const onSubmit = async (values: SignInFormValues) => {
        await login(values);
    };

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            className="mt-8 space-y-6"
        >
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
                            placeholder={t("phonePlaceholder")}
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
                            hideStartIcon
                            hideEndIcon
                            className={authInputClass}
                        />
                    )}
                />
            </AuthFormField>

            {isSubmitting && (
                <p className="text-sm text-[#75767A] dark:text-[#9AA2B4]">
                    {t("signingIn")}
                </p>
            )}

            <div className="flex justify-end">
                <Link href="/forgot-password" className={authLinkClass}>
                    {t("forgotPassword")}
                </Link>
            </div>

            <Button
                type="submit"
                variant="gradient"
                size="xl"
                className="h-11 w-full rounded-lg text-sm font-medium"
                disabled={isSubmitting || isPending}
            >
                {isPending ? t("signingIn") : t("signIn")}
            </Button>

            {isError && (
                <p className="text-sm text-destructive">
                    {error || feedback("loginFailed")}
                </p>
            )}
        </form>
    );
}
