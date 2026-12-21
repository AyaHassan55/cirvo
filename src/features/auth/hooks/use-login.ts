
"use client";

import { signIn } from "next-auth/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";

import { useRouter } from "@/i18n/navigation";
import { toast } from "sonner";

import type { SignInFormValues } from "../schemas/sign-in.schema";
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
      const session = await signIn("credentials", {
        phone: values.phone,
        country: values.countryCode,
        password: values.password,
        redirect: false,
      });

      if (session?.error === "OTP_REQUIRED") {
        return { otpRequired: true };
      }

      if (!session?.ok) {
        if (session?.error === "LOGIN_RESPONSE_INVALID") {
          throw new Error(t("unexpectedError"));
        }

        throw new Error(
          session?.error && session.error !== "CredentialsSignin"
            ? session.error
            : t("loginFailed"),
        );
      }

      return { otpRequired: false };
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
