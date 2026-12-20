
"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import { AuthFormField } from "./auth-form-field";
import { PhoneInput } from "./phone-input";
import { PasswordInput } from "./password-input";

import { signUpSchema, type SignUpFormValues } from "../schemas/sign-up.schema";
import { studentCountOptions } from "../constants/auth-options";

export function SignUpForm() {
    const {
        register,
        control,
        handleSubmit,
        watch,
        setValue,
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

    const onSubmit = async (values: SignUpFormValues) => {
        // TODO: Connect the registration API.
        console.log("Sign up values:", values);
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="w-full space-y-4">
            <AuthFormField
                id="companyName"
                label="Company name"
                error={errors.companyName?.message}
            >
                <Input
                    id="companyName"
                    placeholder="Enter company name"
                    {...register("companyName")}
                    aria-invalid={!!errors.companyName}
                    disabled={isSubmitting}
                    className="h-10"
                />
            </AuthFormField>

            <AuthFormField
                id="fullName"
                label="Your full name"
                error={errors.fullName?.message}
            >
                <Input
                    id="fullName"
                    placeholder="Enter your full name"
                    {...register("fullName")}
                    aria-invalid={!!errors.fullName}
                    disabled={isSubmitting}
                    className="h-10"
                />
            </AuthFormField>

            <AuthFormField
                id="phone"
                label="Phone number"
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
                label="Password"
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
                label="Confirm Password"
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
                label="Number of students"
                error={errors.studentCount?.message}
            >
                <select
                    id="studentCount"
                    {...register("studentCount")}
                    disabled={isSubmitting}
                    aria-invalid={!!errors.studentCount}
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
                        disabled={isSubmitting}
                        className="mt-0.5 size-3.5 accent-primary"
                    />

                    <span>
                        I agree to the{" "}
                        <a href="/terms" className="font-medium text-primary hover:underline">
                            Terms
                        </a>{" "}
                        and{" "}
                        <a
                            href="/privacy"
                            className="font-medium text-primary hover:underline"
                        >
                            Privacy Policy
                        </a>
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
                disabled={isSubmitting}
            >
                {isSubmitting ? "Sending request..." : "Send request"}
            </Button>
        </form>
    );
}
