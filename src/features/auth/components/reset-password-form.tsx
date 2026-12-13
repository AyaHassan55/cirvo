
"use client";

import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";

import { Link } from "@/i18n/navigation";

import { Button } from "@/components/ui/button";
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSlot,
} from "@/components/ui/input-otp";

import { AuthFormField } from "./auth-form-field";
import { PasswordInput } from "./password-input";

import {
    resetPasswordSchema,
    type ResetPasswordFormValues,
} from "../schemas/reset-password.schema";

const RESEND_DELAY = 24;

export function ResetPasswordForm() {
    const [countdown, setCountdown] = useState(RESEND_DELAY);
    const [isResending, setIsResending] = useState(false);

    const {
        control,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<ResetPasswordFormValues>({
        resolver: zodResolver(resetPasswordSchema),
        defaultValues: {
            otp: "",
            newPassword: "",
        },
    });

    // Countdown timer
    useEffect(() => {
        if (countdown <= 0) return;

        const timer = window.setTimeout(() => {
            setCountdown((current) => current - 1);
        }, 1000);

        return () => window.clearTimeout(timer);
    }, [countdown]);

    // Resend OTP
    const handleResendCode = async () => {
        if (countdown > 0 || isResending) return;

        try {
            setIsResending(true);

            // TODO: Call resend OTP API here.

            setCountdown(RESEND_DELAY);
        } catch (error) {
            console.error("Failed to resend code:", error);
        } finally {
            setIsResending(false);
        }
    };

    // Verify OTP and reset password
    const onSubmit = async (values: ResetPasswordFormValues) => {
        try {
            // TODO:
            // 1. Verify OTP.
            // 2. Reset password using the backend API.

            console.log("Reset password values:", values);
        } catch (error) {
            console.error("Failed to reset password:", error);
        }
    };

    const isLoading = isSubmitting || isResending;

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            className="w-full space-y-5"
        >

            {/* OTP */}
            <div className="space-y-2">
                <Controller
                    name="otp"
                    control={control}
                    render={({ field }) => (
                        <InputOTP
                            maxLength={4}
                            value={field.value}
                            onChange={field.onChange}
                            disabled={isLoading}
                            containerClassName="justify-center"
                        >
                            <InputOTPGroup className="gap-3">
                                {[0, 1, 2, 3].map((index) => (
                                    <InputOTPSlot
                                        key={index}
                                        index={index}
                                        className="size-11 rounded-lg border border-input text-base font-semibold data-[active=true]:border-primary data-[active=true]:ring-2 data-[active=true]:ring-primary/20"
                                    />
                                ))}
                            </InputOTPGroup>
                        </InputOTP>
                    )}
                />

                {errors.otp && (
                    <p role="alert" className="text-xs text-destructive">
                        {errors.otp.message}
                    </p>
                )}
            </div>

            {/* New password */}
            <AuthFormField
                id="newPassword"
                label="New password"
                error={errors.newPassword?.message}
            >
                <Controller
                    name="newPassword"
                    control={control}
                    render={({ field }) => (
                        <PasswordInput
                            id="newPassword"
                            name={field.name}
                            value={field.value}
                            onChange={field.onChange}
                            onBlur={field.onBlur}
                            placeholder="At least 8 characters"
                            disabled={isLoading}
                            invalid={!!errors.newPassword}
                        />
                    )}
                />
            </AuthFormField>

            {/* Verify button */}
            <Button
                type="submit"
                variant="gradient"
                size="xl"
                className="w-full"
                disabled={isLoading}
            >
                {isSubmitting ? (
                    <>
                        <LoaderCircle className="size-4 animate-spin" />
                        Verifying...
                    </>
                ) : (
                    "Verify"
                )}
            </Button>

            {/* Resend code */}
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <span>Didn&apos;t get it?</span>

                {countdown > 0 ? (
                    <span>
                        Resend in{" "}
                        <span className="font-medium tabular-nums">
                            {countdown}s
                        </span>
                    </span>
                ) : (
                    <button
                        type="button"
                        onClick={handleResendCode}
                        disabled={isResending || isSubmitting}
                        className="font-medium text-primary transition-colors hover:underline disabled:opacity-50"
                    >
                        {isResending ? "Sending..." : "Resend code"}
                    </button>
                )}
            </div>
        </form>
    );
}
