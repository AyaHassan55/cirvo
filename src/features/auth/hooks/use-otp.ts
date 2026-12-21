"use client";

import { signIn } from "next-auth/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { useRouter } from "@/i18n/navigation";

import { authKeys } from "./queryKeys";

export function useVerifyLoginOtp() {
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
        throw new Error("Invalid or expired code. Please try again.");
      }
    },
  });

  const handleVerifyOtp = async (code: string) => {
    try {
      await verifyOtp(code);
      await queryClient.invalidateQueries({ queryKey: authKeys.me() });
      toast.success("Phone number verified successfully.");
      router.push("/dashboard");
      return true;
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Verification failed. Please try again.",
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
