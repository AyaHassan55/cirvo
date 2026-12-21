"use client";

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
import { signUpSchema, type SignUpFormValues } from "@/features/auth/schemas/sign-up.schema";
import { AuthFormField } from "./auth-form-field";
import { toast } from "sonner";

interface RegisterFormProps {
    translations?: {
        companyName: string;
        fullName: string;
        submit: string;
    };
}

export function RegisterForm({ translations }: RegisterFormProps = {}) {
    const t = useTranslations("auth.register");
    const router = useRouter();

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
            const result = await registerCompany(values);
            toast.success(result.message);
            router.push("/login");
        } catch {
            // The mutation error is rendered below.
        }
    };

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            className="mt-6 space-y-5"
        >
            <AuthFormField
                id="companyName"
                label={t("companyName")}
                error={errors.companyName?.message}
            >
                <Input
                    id="companyName"
                    placeholder="Enter company name"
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
                    placeholder="Enter your full name"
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
                            placeholder="At least 8 characters"
                            disabled={isSubmitting}
                            invalid={!!errors.password}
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
                            placeholder="Confirm your password"
                            disabled={isSubmitting}
                            invalid={!!errors.confirmPassword}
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
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 disabled:opacity-50"
                >
                    <option value="" disabled>
                        Select number of students
                    </option>
                    {studentCountOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </select>
            </AuthFormField>

            <div className="space-y-1">
                <label className="flex cursor-pointer items-start gap-2 text-xs text-muted-foreground">
                    <input
                        type="checkbox"
                        {...register("acceptTerms")}
                        aria-invalid={!!errors.acceptTerms}
                        disabled={isSubmitting}
                        className="mt-0.5 size-3.5 accent-primary"
                    />
                    <span>
                        I agree to the{" "}
                        <Link href="/terms" className="font-medium text-primary hover:underline">
                            Terms
                        </Link>{" "}and{" "}
                        <Link
                            href="/privacy"
                            className="font-medium text-primary hover:underline"
                        >
                            Privacy Policy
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
                className="w-full"
                disabled={isSubmitting || isPending}
            >
                {isPending ? "Creating request..." : translations?.submit || t("submit")}
            </Button>

            {isError && (
                <p className="mt-2 text-sm text-destructive">
                    {error || "Registration failed. Please try again."}
                </p>
            )}

            <div className="mt-4 text-center">
                <Link
                    href="/login"
                    className="text-sm font-medium text-primary hover:underline"
                >
                    {t("backToSignIn")}
                </Link>
            </div>
        </form>
    );
}