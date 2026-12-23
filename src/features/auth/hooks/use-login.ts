
"use client";

import { signIn } from "next-auth/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";

import { useRouter } from "@/i18n/navigation";
import { toast } from "sonner";

import type { SignInFormValues } from "../schemas/sign-in.schema";
import { authKeys } from "./queryKeys";

type LoginErrorKey =
    | "loginFailed"
    | "unexpectedError"
    | "networkError"
    | "rateLimited"
    | "accountForbidden"
    | "serverUnavailable";

function getLoginErrorMessage(
    errorCode: string | null | undefined,
    t: (key: LoginErrorKey) => string,
): string {
    switch (errorCode) {
        case "INVALID_CREDENTIALS":
            return t("loginFailed");
        case "ACCOUNT_FORBIDDEN":
            return t("accountForbidden");
        case "RATE_LIMITED":
            return t("rateLimited");
        case "NETWORK_ERROR":
            return t("networkError");
        case "SERVER_ERROR":
            return t("serverUnavailable");
        case "LOGIN_RESPONSE_INVALID":
            return t("unexpectedError");
        default:
            return t("loginFailed");
    }
}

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
      let session;
      try {
        session = await signIn("credentials", {
          phone: values.phone,
          country: values.countryCode,
          password: values.password,
          redirect: false,
        });
      } catch {
        throw new Error(t("networkError"));
      }

      if (session?.error === "OTP_REQUIRED") {
        return { otpRequired: true };
      }

      if (!session?.ok) {
        throw new Error(getLoginErrorMessage(session?.error, t));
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
