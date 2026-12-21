"use server";

import type {
    LoginResponse,
    PasswordResetResponse,
    RegisterResponse,
    User,
} from "./auth.types";
import { returnToken } from "@/lib/auth/return-token";
import { formatPhoneForBackend } from "../utils/phone";

// API base URL
const API_BASE = process.env.API;

export async function loginUser(
    phone: string,
    country: string,
    password: string,
): Promise<LoginResponse> {
    try {
        const formattedPhone = formatPhoneForBackend(
            phone,
            country,
        );

        const body = {
            phone: formattedPhone,
            country,
            password,
        };

        console.log("LOGIN REQUEST BODY:", body);

        const result = await fetch(`${API_BASE}/auth/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json",
            },
            cache: "no-store",
            body: JSON.stringify(body),
        });
        
       
        const data = await result.json();
        console.log("LOGIN API STATUS:", result.status);
        console.log("LOGIN API RESPONSE:", data);

        if (result.status === 200) {
            const user = data?.data;

            if (!user || typeof user.id !== "string") {
                return {
                    authenticated: false,
                    otpRequired: false,
                    message: "The login response was invalid. Please try again.",
                };
            }

            return {
                authenticated: true,
                otpRequired: false,
                message: "Login successful",
            };
        }

        if (result.status === 202) {
            return {
                authenticated: false,
                otpRequired: true,
                message: "OTP verification required. Check your phone for the code.",
            };
        }

        return {
            authenticated: false,
            otpRequired: false,
            message: data.message || "Login failed. Please check your credentials.",
        };
    } catch (error) {
        console.error("[loginUser] API error:", error);

        return {
            authenticated: false,
            otpRequired: false,
            message: "Network error. Please try again later.",
        };
    }
}

/**
 * Resend login OTP code.
 */
export async function resendLoginOtp(): Promise<{ success: boolean; message: string }> {
    try {
        const result = await fetch(`${API_BASE}/auth/login/code`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            cache: "no-store",
        });

        if (result.status === 202) {
            return { success: true, message: "New SMS code sent." };
        }

        if (result.status === 429) {
            return { success: false, message: "Rate limit exceeded. Please wait before resending." };
        }

        return { success: false, message: "Failed to resend code. Please try again." };
    } catch (error) {
        console.error("[resendLoginOtp] API error:", error);
        return { success: false, message: "Network error. Please try again." };
    }
}

/**
 * Register a new company/organization.
 * Creates a pending organization that requires platform-admin approval.
 */
export async function registerUser(
    values: {
        companyName: string;
        fullName: string;
        countryCode: string;
        phone: string;
        password: string;
        confirmPassword: string;
        studentCount: string;
        acceptTerms: boolean;
        timezone?: string;
    },
): Promise<RegisterResponse> {
    try {
        // Validate password confirmation on frontend before sending
        if (values.password !== values.confirmPassword) {
            return {
                success: false,
                pendingApproval: false,
                message: "Passwords do not match.",
            };
        }

        const result = await fetch(`${API_BASE}/auth/register`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            cache: "no-store",
            body: JSON.stringify({
                company_name: values.companyName,
                name: values.fullName,
                phone: formatPhoneForBackend(
                    values.phone,
                    values.countryCode,
                ),
                password: values.password,
                password_confirmation: values.confirmPassword,
                student_count: values.studentCount,
                timezone: values.timezone,
                terms: values.acceptTerms ? "yes" : "no",
            }),
        });

        const data = await result.json();

        if (result.status === 201) {
            // Registration successful - pending admin approval
            return {
                success: true,
                pendingApproval: true,
                message: "Registration successful! Your organization requires platform-admin approval before you can sign in.",
            };
        }

        if (result.status === 422) {
            // Validation errors
            const errorMessage = data.message || "Registration validation failed.";
            return {
                success: false,
                pendingApproval: false,
                message: errorMessage,
            };
        }

        return {
            success: false,
            pendingApproval: false,
            message: "Registration failed. Please try again.",
        };
    } catch (error) {
        console.error("[registerUser] API error:", error);
        return {
            success: false,
            pendingApproval: false,
            message: "Network error. Please try again later.",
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
        const result = await fetch(`${API_BASE}/auth/password/code`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            cache: "no-store",
            body: JSON.stringify({
                phone: formatPhoneForBackend(phone, country),
            }),
        });

        if (result.status === 202 || result.status === 200) {
            return { success: true, message: "Code sent to your phone." };
        }

        if (result.status === 429) {
            return {
                success: false,
                message: "Too many requests. Please try again later.",
            };
        }

        return {
            success: false,
            message: "Unable to send a reset code. Please try again.",
        };
    } catch (error) {
        console.error("[sendPasswordResetCode] API error:", error);
        return { success: false, message: "Network error. Please try again." };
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

        const result = await fetch(`${API_BASE}/auth/password/reset`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            cache: "no-store",
            body: JSON.stringify({
                code,
                phone: formatPhoneForBackend(phone, country),
                password,
                password_confirmation: passwordConfirmation,
            }),
        });

        const data = await result.json();

        if (result.status === 200) {
            return {
                success: true,
                message: "Password successfully updated.",
            };
        }

        if (result.status === 422) {
            return {
                success: false,
                message: data.message || "Password reset failed. Please verify the code and try again.",
            };
        }

        return {
            success: false,
            message: "Password reset failed. Please try again.",
        };
    } catch (error) {
        console.error("[resetPassword] API error:", error);
        return {
            success: false,
            message: "Network error. Please try again later.",
        };
    }
}

/**
 * Get the current authenticated user.
 */
export async function getCurrentUser(): Promise<{ user: User | null; success: boolean }> {
    const user = await returnToken();

    if (user && user.id) {
        return { user, success: true };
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
    return {
        sessions: [],
        success: false,
        message: "Active session management is unavailable.",
    };
}

/**
 * Log out from the current user session.
 * Calls backend logout and clears the NextAuth session.
 */
export async function logoutUser(): Promise<{ success: boolean; message: string }> {
    try {
        // Call backend logout
        const result = await fetch(`${API_BASE}/auth/logout`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            cache: "no-store",
        });

        if (result.ok || result.status === 401) {
            return { success: true, message: "Logged out successfully" };
        }

        return { success: false, message: "Logout failed. Please try again." };
    } catch (error) {
        console.error("[logoutUser] API error:", error);
        return { success: false, message: "Network error during logout." };
    }
}

/**
 * Log out from all other devices (except current).
 */
export async function logoutOtherSessions(): Promise<{ success: boolean; message: string }> {
    return {
        success: false,
        message: "Logging out from other sessions is unavailable.",
    };
}