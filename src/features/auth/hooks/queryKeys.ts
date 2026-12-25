/**
 * Centralized TanStack Query query keys for the authentication feature.
 * Reused across hooks and invalidation logic.
 */

export const authKeys = {
  all: ["auth"] as const,

  // User query keys
  me: () => [...authKeys.all, "me"] as const,

  // Session query keys
  sessions: () => [...authKeys.all, "sessions"] as const,

  // Mutation reset/invalidation keys
  register: () => [...authKeys.all, "register"] as const,
  login: () => [...authKeys.all, "login"] as const,
  logout: () => [...authKeys.all, "logout"] as const,
  otpVerify: () => [...authKeys.all, "otp-verify"] as const,
  otpResend: () => [...authKeys.all, "otp-resend"] as const,
  passwordReset: () => [...authKeys.all, "password-reset"] as const,
  passwordResetConfirm: () => [...authKeys.all, "password-reset-confirm"] as const,
} as const;