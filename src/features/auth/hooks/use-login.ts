"use client";

import { signIn } from "next-auth/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useRouter } from "@/i18n/navigation";
import { toast } from "sonner"


import type { SignInFormValues } from "../schemas/sign-in.schema";
import { loginUser } from "../api/auth-api";
import { authKeys } from "./queryKeys";

export function useLogin() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const {
    mutateAsync: login,
    isPending,
    isError,
    error,
  } = useMutation({
    mutationKey: authKeys.login(),
    mutationFn: async (values: SignInFormValues) => {
      const result = await loginUser(
        values.phone,
        values.countryCode,
        values.password,
      );

      if (!result.otpRequired && !result.authenticated) {
        throw new Error(result.message);
      }

      return result;
    },
  });

  const handleLogin = async (values: SignInFormValues) => {
    try {
      const result = await login(values);

      if (result.otpRequired) {
        toast.info("An OTP code has been sent to your phone. Please verify.");
        router.push("/verify-otp");
        return true;
      }

      const session = await signIn("credentials", {
        phone: values.phone,
        country: values.countryCode,
        password: values.password,
        redirect: false,
      });

      if (!session?.ok) {
        throw new Error("Login failed. Please check your credentials and try again.");
      }

      await queryClient.invalidateQueries({ queryKey: authKeys.me() });
      toast.success("Login successful. Welcome back!");
      router.push("/dashboard");
      return true;
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "An unexpected error occurred. Please try again.",
      );
      return false;
    }
  };

  return {
    login: handleLogin,
    isPending,
    isError,
    error: error?.message,
  };
}
