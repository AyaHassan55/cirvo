"use client";

import { getSession, signIn } from "next-auth/react";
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

      // Role-aware redirect: the OTP session JWT carries the platform-admin
      // flag and the organization role derived from the backend memberships.
      const session = await getSession();
      const role = session?.user?.role;
      const isPlatformAdmin = session?.user?.isPlatformAdmin === true;

      if (isPlatformAdmin) {
        toast.success(t("otpVerified"));
        router.push("/platform-admin");
        return true;
      }

      if (!role) {
        toast.error(t("noOrganizationAccess"));
        return false;
      }

      toast.success(t("otpVerified"));
      router.push(`/${role}`);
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
