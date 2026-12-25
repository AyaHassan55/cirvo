"use server";

import type {
    PasswordResetResponse,
    RegisterResponse,
    User,
} from "./auth.types";
import {
    AuthApiError,
    getActiveSessions as getActiveSessionsRequest,
    getMe,
    logout,
    logoutFromAllSessions,
    registerCompany,
    resetPassword as resetPasswordRequest,
    resendLoginOtp as resendLoginOtpRequest,
    sendPasswordCode,
} from "@/lib/auth/api-client";
import {
    readPendingOtpCookies,
    savePendingOtpCookies,
} from "@/lib/auth/pending-otp";

/**
 * Resend login OTP code using the pending backend session cookie captured
 * during the login step.
 */
export async function resendLoginOtp(): Promise<{
    success: boolean;
    message: string;
}> {
    try {
        const pendingCookies = await readPendingOtpCookies();
        const result = await resendLoginOtpRequest(pendingCookies);
        await savePendingOtpCookies(result.backendCookies);
        return { success: true, message: "New SMS code sent." };
    } catch (error) {
        if (error instanceof AuthApiError) {
            if (error.code === "RATE_LIMIT") {
                return {
                    success: false,
                    message:
                        "Rate limit exceeded. Please wait before resending.",
                };
            }
            if (error.code === "NETWORK_ERROR") {
                return {
                    success: false,
                    message: "Network error. Please try again.",
                };
            }
        }
        console.error("[resendLoginOtp] API error:", error);
        return {
            success: false,
            message: "Failed to resend code. Please try again.",
        };
    }
}

/**
 * Register a new company/organization.
 * Creates a pending organization that requires platform-admin approval.
 */
export async function registerUser(values: {
    companyName: string;
    fullName: string;
    countryCode: string;
    phone: string;
    password: string;
    confirmPassword: string;
    studentCount: string;
    acceptTerms: boolean;
    timezone?: string;
}): Promise<RegisterResponse> {
    try {
        // Validate password confirmation on frontend before sending
        if (values.password !== values.confirmPassword) {
            return {
                success: false,
                pendingApproval: false,
                message: "Passwords do not match.",
            };
        }

        await registerCompany({
            company_name: values.companyName,
            name: values.fullName,
            phone: values.phone,
            country: values.countryCode,
            password: values.password,
            password_confirmation: values.confirmPassword,
            student_count: values.studentCount,
            timezone: values.timezone,
            terms: values.acceptTerms ? "yes" : "no",
        });

        return {
            success: true,
            pendingApproval: true,
            message:
                "Registration successful! Your organization requires platform-admin approval before you can sign in.",
        };
    } catch (error) {
        if (error instanceof AuthApiError) {
            if (error.code === "VALIDATION") {
                return {
                    success: false,
                    pendingApproval: false,
                    message:
                        error.message || "Registration validation failed.",
                };
            }
            if (error.code === "NETWORK_ERROR") {
                return {
                    success: false,
                    pendingApproval: false,
                    message: "Network error. Please try again later.",
                };
            }
        }
        console.error("[registerUser] API error:", error);
        return {
            success: false,
            pendingApproval: false,
            message: "Registration failed. Please try again.",
        };
    }
}

/**
 * Send password reset code (triggers OTP via SMS).
 * Always returns 202, even if the phone is not registered,
 * to avoid revealing whether an account exists.
 */
export async function sendPasswordResetCode(
    phone: string,
    country: string,
): Promise<{ success: boolean; message: string }> {
    try {
        await sendPasswordCode(phone, country);
        return { success: true, message: "Code sent to your phone." };
    } catch (error) {
        if (error instanceof AuthApiError) {
            if (error.code === "RATE_LIMIT") {
                return {
                    success: false,
                    message: "Too many requests. Please try again later.",
                };
            }
            if (error.code === "NETWORK_ERROR") {
                return {
                    success: false,
                    message: "Network error. Please try again.",
                };
            }
        }
        console.error("[sendPasswordResetCode] API error:", error);
        return {
            success: false,
            message: "Unable to send a reset code. Please try again.",
        };
    }
}

/**
 * Reset password using verification code.
 */
export async function resetPassword(
    code: string,
    phone: string,
    country: string,
    password: string,
    passwordConfirmation: string,
): Promise<PasswordResetResponse> {
    try {
        if (password !== passwordConfirmation) {
            return {
                success: false,
                message: "Passwords do not match.",
            };
        }

        await resetPasswordRequest(
            code,
            phone,
            country,
            password,
            passwordConfirmation,
        );

        return {
            success: true,
            message: "Password successfully updated.",
        };
    } catch (error) {
        if (error instanceof AuthApiError) {
            if (error.code === "VALIDATION") {
                return {
                    success: false,
                    message:
                        error.message ||
                        "Password reset failed. Please verify the code and try again.",
                };
            }
            if (error.code === "NETWORK_ERROR") {
                return {
                    success: false,
                    message: "Network error. Please try again later.",
                };
            }
        }
        console.error("[resetPassword] API error:", error);
        return {
            success: false,
            message: "Password reset failed. Please try again.",
        };
    }
}

/**
 * Get the current authenticated user from the backend using the stored
 * backend session cookie.
 */
export async function getCurrentUser(): Promise<{
    user: User | null;
    success: boolean;
}> {
    try {
        const user = await getMe();
        if (user && user.id) {
            return { user, success: true };
        }
    } catch (error) {
        console.error("[getCurrentUser] API error:", error);
    }

    return { user: null, success: false };
}

/**
 * Get active sessions for the current user.
 */
export async function getActiveSessions(): Promise<{
    sessions: Array<{
        id: string;
        ipAddress: string;
        userAgent: string;
        lastActiveAt: string;
        current: boolean;
    }>;
    success: boolean;
    message?: string;
}> {
    try {
        const sessions = await getActiveSessionsRequest();
        return {
            sessions,
            success: true,
        };
    } catch (error) {
        console.error("[getActiveSessions] API error:", error);
        return {
            sessions: [],
            success: false,
            message: "Active session management is unavailable.",
        };
    }
}

/**
 * Log out from the current user session.
 * Calls backend logout with the stored backend session cookie.
 */
export async function logoutUser(): Promise<{
    success: boolean;
    message: string;
}> {
    try {
        const result = await logout();

        if (result.status === "success" || result.status === "session_expired") {
            return { success: true, message: "Logged out successfully" };
        }

        return { success: false, message: "Logout failed. Please try again." };
    } catch (error) {
        if (error instanceof AuthApiError && error.code === "NETWORK_ERROR") {
            return { success: false, message: "Network error during logout." };
        }
        console.error("[logoutUser] API error:", error);
        return { success: false, message: "Logout failed. Please try again." };
    }
}

/**
 * Log out from all other devices (except current).
 */
export async function logoutOtherSessions(): Promise<{
    success: boolean;
    message: string;
}> {
    try {
        await logoutFromAllSessions();
        return { success: true, message: "Logged out from other sessions." };
    } catch (error) {
        console.error("[logoutOtherSessions] API error:", error);
        return {
            success: false,
            message: "Logging out from other sessions failed.",
        };
    }
}
