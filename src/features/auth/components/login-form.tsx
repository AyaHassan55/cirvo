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
    type SignInFormValues,
} from "@/features/auth/schemas/sign-in.schema";
import { AuthFormField } from "./auth-form-field";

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
    } = useForm<SignInFormValues>({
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
        try {
            await login(values);
        } catch (err) {
            // Login hook handles its own error state
        }
    };

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            className="mt-6 space-y-5"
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
                            disabled={isSubmitting}
                            invalid={!!errors.phone || !!errors.countryCode}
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
                        />
                    )}
                />
            </AuthFormField>

            {isSubmitting && (
                <p className="mt-2 text-sm text-muted-foreground">
                    {t("signingIn")}
                </p>
            )}

            <Button
                type="submit"
                variant="gradient"
                size="xl"
                className="w-full"
                disabled={isSubmitting || isPending}
            >
                {isPending ? t("signingIn") : t("signIn")}
            </Button>

            <div className="flex justify-end">
                <Link
                    href="/forgot-password"
                    className="text-xs font-medium text-primary hover:underline"
                >
                    {t("forgotPassword")}
                </Link>
            </div>

            {isError && (
                <p className="mt-2 text-sm text-destructive">
                    {error || feedback("loginFailed")}
                </p>
            )}
        </form>
    );
}