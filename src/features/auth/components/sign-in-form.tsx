
"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { signInSchema, type SignInFormValues } from "../schemas/sign-in.schema";
import { AuthFormField } from "./auth-form-field";
import { PhoneInput } from "./phone-input";
import { PasswordInput } from "./password-input";

export function SignInForm() {
    const {
        control,
        handleSubmit, setValue,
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

    const onSubmit = async (values: SignInFormValues) => {

        console.log("Sign in values:", values);
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="w-full! space-y-5">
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
                            disabled={isSubmitting}
                            countryCode={watch("countryCode")}
                            onCountryCodeChange={(value) =>
                                setValue("countryCode", value, {
                                    shouldValidate: true,
                                    shouldDirty: true,
                                })
                            }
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
                            disabled={isSubmitting}
                            invalid={!!errors.password}
                        />
                    )}
                />
            </AuthFormField>

            <div className="flex justify-end">
                <Link
                    href="/forgot-password"
                    className="text-xs font-medium text-primary hover:underline"
                >
                    Forgot password?
                </Link>
            </div>

            <Button
                type="submit"
                variant="gradient"
                size="xl"
                className="w-full"
                isLoading={isSubmitting}
                loadingText="Signing in..."
            >
                sign in
            </Button>

            <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-border" />
                <span className="text-xs text-muted-foreground">or</span>
                <div className="h-px flex-1 bg-border" />
            </div>


            <Link
                href="/sign-up"
                className="flex h-12 w-full items-center justify-center rounded-lg border border-gray-300 bg-transparent px-4 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted"
            >
                Register your company
            </Link>

            <p className="px-5 text-center text-xs leading-5 text-muted-foreground">
                Students don't register. Sign in with the account your company
                created for you.
            </p>
        </form>
    );
}
