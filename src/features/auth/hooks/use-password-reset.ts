"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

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
        throw new Error(result.message);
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
      toast.info(
        "If an account with this phone number exists, a code has been sent.",
      );
      router.push("/reset-password-otp");
      return true;
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Network error. Please try again.",
      );
      return false;
    }
  };

  const handleResendCode = async (values: { phone: string; country: string }) => {
    try {
      await requestCode(values);
      toast.info(
        "If an account with this phone number exists, a code has been sent.",
      );
      return true;
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Network error. Please try again.",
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
        throw new Error("Your password reset session has expired. Request a new code.");
      }

      const result = await resetPassword(
        values.code,
        context.phone,
        context.country,
        values.password,
        values.passwordConfirmation,
      );

      if (!result.success) {
        throw new Error(result.message);
      }

      return result;
    },
  });

  const handleResetPassword = async (values: PasswordResetValues) => {
    try {
      const result = await submitReset(values);
      clearPasswordResetContext();
      toast.success(result.message);
      router.push("/login");
      return true;
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to reset password. Please try again.",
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
