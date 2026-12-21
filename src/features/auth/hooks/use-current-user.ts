"use client";

import { useQuery } from "@tanstack/react-query";
import { authKeys } from "../hooks/queryKeys";
import { getCurrentUser } from "../api/auth-api";

/**
 * Hook to get the current authenticated user.
 * Uses TanStack Query for fetching and caching user data.
 *
 * Returns:
 * - user: The authenticated user object or null
 * - isLoading: Whether the query is loading
 * - isError: Whether an error occurred
 * - error: Error details if an error occurred
 *
 * Behavior:
 * - Fetches user data from the server-side API on mount
 * - Invalidates/cache updates after authentication flows
 * - Returns null if not authenticated
 */
export function useCurrentUser() {
  const {
    data,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: authKeys.me(),
    queryFn: getCurrentUser,
    refetchInterval: false,
    refetchOnWindowFocus: false,
    retry: false,
  });

  return {
    user: data?.user ?? null,
    isLoading,
    isError,
    error: isError ? error.message : undefined,
  };
}