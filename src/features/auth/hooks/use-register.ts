"use client";

import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { authKeys } from "../hooks/queryKeys";
import { registerUser } from "../api/auth-api";

/**
 * Hook for company registration.
 * Creates a pending organization requiring platform-admin approval.
 *
 * Returns mutation state and the mutateAsync function.
 *
 * Mutation States:
 * - isPending: While the request is being processed
 * - isError: After an error occurred
 *
 * Important:
 * - The hook does NOT pre-fill values. Caller must pass values to mutateAsync.
 * - On success: shows toast and returns success state
 * - On validation error: shows error message from backend
 * - Does NOT automatically authenticate the user
 */
export function useRegister() {
  const t = useTranslations("auth.feedback");
  const {
    mutateAsync,
    isPending,
    isError,
    error,
  } = useMutation({
    mutationKey: authKeys.register(),
    mutationFn: async (values: {
        companyName: string;
        fullName: string;
        countryCode: string;
        phone: string;
        password: string;
        confirmPassword: string;
        studentCount: string;
        acceptTerms: boolean;
        timezone?: string;
    }) => {
      const result = await registerUser(values);
      if (!result.success) {
        throw new Error(t("registrationFailed"));
      }
      return result;
    },
  });

  return {
    mutateAsync,
    isPending,
    isError,
    error: error?.message,
  };
}