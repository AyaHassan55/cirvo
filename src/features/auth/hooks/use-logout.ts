"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { authKeys } from "../hooks/queryKeys";
import { logoutUser } from "../api/auth-api";
import { signOut } from "next-auth/react";
import { useRouter } from "@/i18n/navigation";

/**
 * Hook for user logout.
 * Calls the backend logout endpoint and clears the NextAuth session.
 *
 * Returns mutation state and handler function.
 *
 * Mutation States:
 * - isPending: While the request is being processed
 * - isSuccess: After successful logout
 * - isError: After an error occurred
 *
 * onSuccess:
 * - Shows success toast
 * - Clears authentication cache
 * - Navigates to login page
 *
 * onError:
 * - Shows error toast
 * - Still navigates to login (ensures user can always log in)
 */
export function useLogout() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const {
    mutateAsync: logout,
    isPending,
    isError,
    error,
  } = useMutation({
    mutationKey: authKeys.logout(),
    mutationFn: async () => {
      const result = await logoutUser();
      if (!result.success) {
        throw new Error(result.message);
      }
      return result;
    },
  });

  const handleLogout = async () => {
    let success = false;

    try {
      const result = await logout();

      success = true;
      toast.success(result.message);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Network error during logout.",
      );
    }

    try {
      await signOut({ redirect: false });
    } catch (error) {
      success = false;
      toast.error(
        error instanceof Error ? error.message : "Failed to clear the local session.",
      );
    }

    queryClient.clear();
    router.push("/login");
    return success;
  };

  return {
    logout: handleLogout,
    isPending,
    isError,
    error: error?.message,
  };
}