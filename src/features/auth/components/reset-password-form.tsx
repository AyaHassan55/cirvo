"use client";

import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { useResetPassword } from "@/features/auth/hooks/use-password-reset";
import {
  readPasswordResetContext,
  type PasswordResetContext,
} from "@/features/auth/utils/password-reset-context";

import {
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from "../schemas/reset-password.schema";
import { AuthFormField } from "./auth-form-field";
import { PasswordInput } from "./password-input";

export function ResetPasswordForm() {
  const [context, setContext] = useState<PasswordResetContext | null>(null);
  const {
    resetPassword,
    isPending,
    error: requestError,
  } = useResetPassword();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      otp: "",
      newPassword: "",
    },
  });

  useEffect(() => {
    setContext(readPasswordResetContext());
  }, []);

  const onSubmit = async (values: ResetPasswordFormValues) => {
    await resetPassword({
      code: values.otp,
      password: values.newPassword,
      passwordConfirmation: values.newPassword,
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="w-full space-y-5">
      {!context && (
        <p role="alert" className="text-sm text-destructive">
          Request a password reset code before submitting this form.
        </p>
      )}

      <div className="space-y-2">
        <Controller
          name="otp"
          control={control}
          render={({ field }) => (
            <InputOTP
              maxLength={4}
              value={field.value}
              onChange={field.onChange}
              disabled={!context || isPending}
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
              disabled={!context || isPending}
              invalid={!!errors.newPassword}
            />
          )}
        />
      </AuthFormField>

      {requestError && (
        <p role="alert" className="text-sm text-destructive">
          {requestError}
        </p>
      )}

      <Button
        type="submit"
        variant="gradient"
        size="xl"
        className="w-full"
        disabled={!context || isPending}
      >
        {isPending ? (
          <>
            <LoaderCircle className="size-4 animate-spin" />
            Verifying...
          </>
        ) : (
          "Reset password"
        )}
      </Button>
    </form>
  );
}
