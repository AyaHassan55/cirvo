"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { useTranslations } from "next-intl";

import { useRouter } from "@/i18n/navigation";

import { resetPassword, sendPasswordResetCode } from "../api/auth-api";
import { authKeys } from "./queryKeys";
import {
  clearPasswordResetContext,
  readPasswordResetContext,
  savePasswordResetContext,
} from "../utils/password-reset-context";

interface PasswordResetValues {
  code: string;
  password: string;
  passwordConfirmation: string;
}

export function useSendPasswordResetCode() {
  const t = useTranslations("auth.feedback");
  const router = useRouter();

  const {
    mutateAsync: sendCode,
    isPending,
    isError,
    error,
  } = useMutation({
    mutationKey: authKeys.passwordReset(),
    mutationFn: async (values: { phone: string; country: string }) => {
      const result = await sendPasswordResetCode(values.phone, values.country);
      if (!result.success) {
        throw new Error(t("resetCodeFailed"));
      }
      return result;
    },
  });

  const requestCode = async (values: { phone: string; country: string }) => {
    const result = await sendCode(values);
    savePasswordResetContext(values);
    return result;
  };

  const handleSendCode = async (values: { phone: string; country: string }) => {
    try {
      await requestCode(values);
      toast.info(t("resetCodeSent"));
      router.push("/reset-password-otp");
      return true;
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : t("networkError"),
      );
      return false;
    }
  };

  const handleResendCode = async (values: { phone: string; country: string }) => {
    try {
      await requestCode(values);
      toast.info(t("resetCodeSent"));
      return true;
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : t("networkError"),
      );
      return false;
    }
  };

  return {
    sendCode: handleSendCode,
    resendCode: handleResendCode,
    isPending,
    isError,
    error: error?.message,
  };
}

export function useResetPassword() {
  const feedback = useTranslations("auth.feedback");
  const router = useRouter();

  const {
    mutateAsync: submitReset,
    isPending,
    isError,
    error,
  } = useMutation({
    mutationKey: authKeys.passwordResetConfirm(),
    mutationFn: async (values: PasswordResetValues) => {
      const context = readPasswordResetContext();
      if (!context) {
        throw new Error(feedback("passwordResetSessionExpired"));
      }

      const result = await resetPassword(
        values.code,
        context.phone,
        context.country,
        values.password,
        values.passwordConfirmation,
      );

      if (!result.success) {
        throw new Error(feedback("passwordResetFailed"));
      }

      return result;
    },
  });

  const handleResetPassword = async (values: PasswordResetValues) => {
    try {
      await submitReset(values);
      clearPasswordResetContext();
      toast.success(feedback("passwordResetSuccess"));
      router.push("/login");
      return true;
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : feedback("passwordResetFailed"),
      );
      return false;
    }
  };

  return {
    resetPassword: handleResetPassword,
    isPending,
    isError,
    error: error?.message,
  };
}
