"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import { PhoneInput } from "@/features/auth/components/phone-input";
import { AuthFormField } from "@/features/auth/components/auth-form-field";
import {
  authCountryButtonClass,
  authInputClass,
} from "@/features/auth/components/auth-styles";
import { useSendPasswordResetCode } from "@/features/auth/hooks/use-password-reset";
import {
  createForgotPasswordSchema,
  type ForgotPasswordFormValues,
} from "@/features/auth/schemas/forgot-password.schema";

export function ForgotPasswordForm() {
  const t = useTranslations("auth.forgotPassword");
  const validation = useTranslations("auth.validation");
  const feedback = useTranslations("auth.feedback");
  const forgotPasswordSchema = useMemo(
    () =>
      createForgotPasswordSchema({
        countryRequired: validation("countryRequired"),
        phoneRequired: validation("phoneRequired"),
        phoneInvalid: validation("phoneInvalid"),
      }),
    [validation],
  );

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      countryCode: "EG",
      phone: "",
    },
  });

  const { isPending, isError, error, sendCode } = useSendPasswordResetCode();

  const onSubmit = (values: ForgotPasswordFormValues) =>
    sendCode({ phone: values.phone, country: values.countryCode });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-6">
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
              disabled={isSubmitting || isPending}
              invalid={!!errors.phone || !!errors.countryCode}
              inputClassName={authInputClass}
              countryButtonClassName={authCountryButtonClass}
            />
          )}
        />
      </AuthFormField>

      <Button
        type="submit"
        variant="gradient"
        size="xl"
        className="h-11 w-full rounded-lg text-sm font-medium"
        disabled={isSubmitting || isPending}
      >
        {isPending ? t("sendingCode") : t("sendCode")}
      </Button>

      {isError && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {error || feedback("resetCodeFailed")}
        </p>
      )}

      <p className="text-center text-xs leading-5 text-[#9A9AA0] dark:text-[#7C849A]">
        {t("phoneMustBeRegistered")}
      </p>
    </form>
  );
}
