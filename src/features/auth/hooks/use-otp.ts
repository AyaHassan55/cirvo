"use client";

import { signIn } from "next-auth/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useTranslations } from "next-intl";

import { useRouter } from "@/i18n/navigation";

import { authKeys } from "./queryKeys";

export function useVerifyLoginOtp() {
  const t = useTranslations("auth.feedback");
  const router = useRouter();
  const queryClient = useQueryClient();

  const {
    mutateAsync: verifyOtp,
    isPending,
    isError,
    error,
  } = useMutation({
    mutationKey: authKeys.otpVerify(),
    mutationFn: async (code: string) => {
      const result = await signIn("otp", { code, redirect: false });
      if (!result?.ok) {
        throw new Error(t("otpInvalid"));
      }
    },
  });

  const handleVerifyOtp = async (code: string) => {
    try {
      await verifyOtp(code);
      await queryClient.invalidateQueries({ queryKey: authKeys.me() });
      toast.success(t("otpVerified"));
      router.push("/dashboard");
      return true;
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : t("otpVerificationFailed"),
      );
      return false;
    }
  };

  return {
    verifyOtp: handleVerifyOtp,
    isPending,
    isError,
    error: error?.message,
  };
}
