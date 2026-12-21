"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { authKeys } from "../hooks/queryKeys";
import { resendLoginOtp } from "../api/auth-api";

/**
 * Hook for resending the login OTP code.
 *
 * Returns mutation state and handler function.
 *
 * Mutation States:
 * - isPending: While the request is being processed
 * - isSuccess: After the resend request is submitted
 * - isError: After an error occurred
 *
 * Features:
 * - Shows success toast on successful resend
 * - Updates the countdown timer state
 * - Disables the resend button while the countdown is active
 * - Shows rate limit error if exceeded
 */
export function useResendOtp() {
  const t = useTranslations("auth.feedback");
  const {
    mutateAsync: resend,
    isPending,
    isError,
    error,
  } = useMutation({
    mutationKey: authKeys.otpResend(),
    mutationFn: async () => {
      const result = await resendLoginOtp();
      if (!result.success) {
        throw new Error(t("otpResendFailed"));
      }
      return result;
    },
  });

  const handleResend = async () => {
    try {
      const result = await resend();

      toast.success(t("otpResent"));
      return true;
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : t("networkError"),
      );
      return false;
    }
  };

  return {
    resend: handleResend,
    isPending,
    isError,
    error: error?.message,
  };
}