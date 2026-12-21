
"use client";

import { signIn } from "next-auth/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";

import { useRouter } from "@/i18n/navigation";
import { toast } from "sonner";

import type { SignInFormValues } from "../schemas/sign-in.schema";
import { loginUser } from "../api/auth-api";
import { formatPhoneForBackend } from "../utils/phone";
import { authKeys } from "./queryKeys";

export function useLogin() {
  const t = useTranslations("auth.feedback");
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
        throw new Error(result.message || t("loginFailed"));
      }

      return result;
    },
  });

  const handleLogin = async (values: SignInFormValues) => {
    try {
      const result = await login(values);

      if (result.otpRequired) {
        toast.info(t("otpSent"));
        router.push("/verify-otp");
        return true;
      }

      const formattedPhone = formatPhoneForBackend(
        values.phone,
        values.countryCode,
      );

      const session = await signIn("credentials", {
        phone: formattedPhone,
        country: values.countryCode,
        password: values.password,
        redirect: false,
      });

      if (!session?.ok) {
        throw new Error(t("loginFailed"));
      }

      await queryClient.invalidateQueries({
        queryKey: authKeys.me(),
      });

      toast.success(t("loginSuccess"));
      router.push("/dashboard");

      return true;
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : t("unexpectedError"),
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
