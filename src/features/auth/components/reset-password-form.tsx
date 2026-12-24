"use client";

import { useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";
import { useTranslations } from "next-intl";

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
  createResetPasswordSchema,
  type ResetPasswordFormValues,
} from "../schemas/reset-password.schema";
import { AuthFormField } from "./auth-form-field";
import { PasswordInput } from "./password-input";
import { authInputClass, authOtpSlotClass } from "./auth-styles";

export function ResetPasswordForm() {
  const t = useTranslations("auth.resetPassword");
  const validation = useTranslations("auth.validation");
  const resetPasswordSchema = useMemo(
    () =>
      createResetPasswordSchema({
        otpLength: validation("otpLengthError"),
        otpInvalid: validation("otpInvalid"),
        passwordMinLength: validation("passwordMinLength"),
      }),
    [validation],
  );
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
    <form onSubmit={handleSubmit(onSubmit)} className="w-full space-y-6">
      {!context && (
        <p role="alert" className="text-sm text-destructive">
          {t("contextMissing")}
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
              aria-label={t("otpVerification")}
            >
              <InputOTPGroup className="gap-3">
                {[0, 1, 2, 3].map((index) => (
                  <InputOTPSlot
                    key={index}
                    index={index}
                    className={authOtpSlotClass}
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
        label={t("newPassword")}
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
              placeholder={t("newPasswordPlaceholder")}
              disabled={!context || isPending}
              invalid={!!errors.newPassword}
              className={authInputClass}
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
        className="h-11 w-full rounded-lg text-sm font-medium"
        disabled={!context || isPending}
      >
        {isPending ? (
          <>
            <LoaderCircle className="size-4 animate-spin" />
            {t("verifying")}
          </>
        ) : (
          t("resetPassword")
        )}
      </Button>
    </form>
  );
}
