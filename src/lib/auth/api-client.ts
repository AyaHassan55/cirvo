import "server-only";
import { formatPhoneForBackend } from "@/features/auth/utils/phone";
import { AuthError, SessionRecord } from "./auth.types";
import { User } from "next-auth";




const API_BASE = process.env.API?.replace(/\/$/, ""); 

if (!process.env.API) {
    console.warn(" API environment variable is not set. Using default URL.");
}

export type AuthApiErrorCode =
    | "VALIDATION"
    | "RATE_LIMIT"
    | "UNAUTHORIZED"
    | "FORBIDDEN"
    | "SERVER_ERROR"
    | "NETWORK_ERROR";

export class AuthApiError extends Error {
    code: AuthApiErrorCode;
    status?: number;
    errors?: Record<string, string[]>;
    retryAfter?: number;

    constructor(
        message: string,
        options: {
            code: AuthApiErrorCode;
            status?: number;
            errors?: Record<string, string[]>;
            retryAfter?: number;
        },
    ) {
        super(message);
        this.name = "AuthApiError";
        this.code = options.code;
        this.status = options.status;
        this.errors = options.errors;
        this.retryAfter = options.retryAfter;
    }
}

async function readErrorBody(response: Response): Promise<{
    message?: string;
    errors?: Record<string, string[]>;
    retryAfter?: number | string;
}> {
    return response.json().catch(() => ({}));
}

async function fetchAuth(
    endpoint: string,
    options: RequestInit = {},
): Promise<Response> {
    const url = `${API_BASE}${endpoint}`;
    const method = options.method ?? "GET";
    const defaultOptions: RequestInit = {
        ...options,
        headers: {
            "Content-Type": "application/json",
            "Accept": "application/json",
            ...options.headers,
        },
    };

    let response: Response;
    try {
        response = await fetch(url, defaultOptions);
    } catch (error) {
        console.error(`[auth] ${method} ${endpoint} network error:`, error);
        throw new AuthApiError("Unable to reach the authentication service.", {
            code: "NETWORK_ERROR",
        });
    }

    if (response.ok) {
        return response;
    }

    const errorData = await readErrorBody(response);

    if (process.env.NODE_ENV === "development") {
        console.error(`[auth] ${method} ${endpoint} failed`, {
            status: response.status,
            message: errorData.message,
            errors: errorData.errors,
        });
    }

    // Handle rate limiting (429)
    if (response.status === 429) {
        const retryAfter = errorData.retryAfter
            ? Number(errorData.retryAfter)
            : undefined;

        throw new AuthApiError(
            errorData.message || "Too many requests. Please try again later.",
            {
                code: "RATE_LIMIT",
                status: response.status,
                retryAfter,
            },
        );
    }

    // Handle validation / invalid credentials (422)
    if (response.status === 422) {
        throw new AuthApiError(errorData.message || "Validation failed", {
            code: "VALIDATION",
            status: response.status,
            errors: errorData.errors || {},
        });
    }

    // Handle unauthorized (401)
    if (response.status === 401) {
        throw new AuthApiError(
            errorData.message || "Session expired. Please log in again.",
            {
                code: "UNAUTHORIZED",
                status: response.status,
            },
        );
    }

    // Handle forbidden (403)
    if (response.status === 403) {
        throw new AuthApiError(
            errorData.message || "You do not have access to this resource.",
            {
                code: "FORBIDDEN",
                status: response.status,
            },
        );
    }

    // Handle general / server errors (5xx, etc.)
    throw new AuthApiError(
        errorData.message || "An unexpected error occurred.",
        {
            code: "SERVER_ERROR",
            status: response.status,
            errors: errorData.errors,
        },
    );
}


export async function login(
    phone: string,
    country: string,
    password: string,
): Promise<
    | { status: "success"; user: unknown }
    | { status: "otp_required" }
> {
    const body = {
        phone: formatPhoneForBackend(phone, country),
        password,
    };

    const response = await fetchAuth("/auth/login", {
        method: "POST",
        cache: "no-store",
        body: JSON.stringify(body),
    });

    if (response.status === 202) {
        return { status: "otp_required" };
    }

    const payload: unknown = await response.json().catch(() => null);
    if (
        typeof payload !== "object" ||
        payload === null ||
        !("data" in payload)
    ) {
        throw new AuthApiError("Login response did not include a user.", {
            code: "SERVER_ERROR",
            status: response.status,
        });
    }

    return { status: "success", user: payload.data };
}

/**
 * Verify the OTP code sent to the user's phone.
 * Only after successful verification should the NextAuth session be established.
 
 */
export async function verifyLoginOtp(code: string) {
    const response = await fetchAuth("/auth/login/verify", {
        method: "POST",
        body: JSON.stringify({ code }),
    });

    if (response.status === 200) {
        const data = await response.json();
        return { status: "verified", data: data.data };
    }

    throw new AuthApiError("Verification failed. Please try again.", {
        code: "SERVER_ERROR",
        status: response.status,
    });
}

/**
 * Resend the login OTP code.
 
 */
export async function resendLoginOtp() {
    const response = await fetchAuth("/auth/login/code", {
        method: "POST",
    });

    if (response.status === 202) {
        const data = await response.json();
        return { status: "resent", message: data.message || "New code sent" };
    }

    throw new AuthApiError("Failed to resend code. Please try again.", {
        code: "SERVER_ERROR",
        status: response.status,
    });
}

/**
 * Log out the user by calling the backend logout endpoint
 * and clearing the NextAuth session.
 *
 * @returns Promise resolving to logout result
 */
export async function logout() {
    const response = await fetchAuth("/auth/logout", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
    });

    if (response.status === 204) {
        return { status: "success" };
    }

    if (response.status === 401) {
        // Session already expired, proceed with local cleanup
        return { status: "session_expired" };
    }

    const data = await response.json();
    throw {
        code: "SERVER_ERROR" as const,
        message: data.message || "Logout failed.",
    };
}

/**
 * Send password reset code (triggers OTP via SMS).
 * Always returns 202, even if the phone is not registered,
 * to avoid revealing whether an account exists.
 *
 * @param phone - International phone format
 * @param country - Two-letter country code
 */
export async function sendPasswordCode(
    phone: string,
    country: string,
) {
    const response = await fetchAuth("/auth/password/code", {
        method: "POST",
        body: JSON.stringify({
            phone: formatPhoneForBackend(phone, country),
        }),
    });

    const data = await response.json();

    if (response.status === 202) {
        return { status: "sent", message: data.message || "Code sent" };
    }

    if (response.status === 429) {
        throw {
            code: "RATE_LIMIT" as const,
            message: data.message || "Rate limit exceeded.",
        };
    }

    throw {
        code: "SERVER_ERROR" as const,
        message: "Failed to send code. Please try again.",
    };
}

/**
 * Reset password using the verification code.
 *
 * @param code - 6-digit OTP code
 * @param phone - International phone format
 * @param country - Two-letter country code
 * @param password - New password
 * @param passwordConfirmation - Confirm new password
 */
export async function resetPassword(
    code: string,
    phone: string,
    country: string,
    password: string,
    passwordConfirmation: string,
) {
    const response = await fetchAuth("/auth/password/reset", {
        method: "POST",
        body: JSON.stringify({
            code,
            phone: formatPhoneForBackend(phone, country),
            password,
            password_confirmation: passwordConfirmation,
        }),
    });

    const data = await response.json();

    if (response.status === 200) {
        return { status: "success" };
    }

    if (response.status === 422) {
        throw {
            code: "VALIDATION" as const,
            message: data.message || "Password reset failed",
            errors: data.errors || {},
        };
    }

    if (response.status === 429) {
        throw {
            code: "RATE_LIMIT" as const,
            message: data.message || "Rate limit exceeded.",
        };
    }

    throw {
        code: "SERVER_ERROR" as const,
        message: "Failed to reset password. Please try again.",
    };
}

/**
 * Register a new company/organization.
 * Creates a pending organization that requires platform-admin approval.
 *
 * @param values - Registration form values
 */
export async function registerCompany(
    values: {
        company_name: string;
        name: string;
        phone: string;
        country: string;
        password: string;
        password_confirmation: string;
        student_count: string;
        timezone?: string;
        terms: string;
    },
) {
    const { country, ...registrationValues } = values;
    const response = await fetchAuth("/auth/register", {
        method: "POST",
        body: JSON.stringify({
            ...registrationValues,
            phone: formatPhoneForBackend(values.phone, country),
        }),
    });

    const data = await response.json();

    if (response.status === 201) {
        return { status: "success", data };
    }

    if (response.status === 422) {
        throw {
            code: "VALIDATION" as const,
            message: data.message || "Registration failed",
            errors: data.errors || {},
        };
    }

    if (response.status === 429) {
        throw {
            code: "RATE_LIMIT" as const,
            message: data.message || "Rate limit exceeded.",
        };
    }

    throw {
        code: "SERVER_ERROR" as const,
        message: "Registration failed. Please try again.",
    };
}

/**
 * Get the current authenticated user.
 * Returns null if not authenticated (401).
 *
 * @returns Promise resolving to user data or null
 */
export async function getMe(): Promise<User | null> {
    try {
        const response = await fetchAuth("/me", {
            method: "GET",
            // No auth header needed - cookie handles it
        });

        const data = await response.json();

        if (response.status === 200) {
            return data.data;
        }

        if (response.status === 401) {
            return null;
        }

        throw {
            code: "UNAUTHORIZED" as const,
            message: "Failed to fetch user profile.",
        };
    } catch (error) {
        // If it's our custom error, rethrow; otherwise, treat as auth error
        if (error && typeof error === "object" && "code" in error) {
            throw error;
        }
        throw {
            code: "UNAUTHORIZED" as const,
            message: "Failed to fetch user profile.",
        };
    }
}

/**
 * Get active sessions for the current user.
 *
 * @returns Promise resolving to session records
 */
export async function getActiveSessions(): Promise<SessionRecord[]> {
    try {
        const response = await fetchAuth("/auth/sessions", {
            method: "GET",
        });

        const data = await response.json();

        if (response.status === 200) {
            return data.data || [];
        }

        if (response.status === 401) {
            return [];
        }

        return [];
    } catch (error) {
        if (error && typeof error === "object" && "code" in error) {
            throw error;
        }
        return [];
    }
}

/**
 * Log out from a specific session (one device).
 *
 * @param sessionId - The session ID to log out from
 * @returns Promise resolving to logout result
 */
export async function logoutFromSession(
    sessionId: string,
): Promise<{ status: "success" }> {
    const response = await fetchAuth(`/auth/sessions/${sessionId}`, {
        method: "DELETE",
    });

    const data = await response.json();

    if (response.status === 200) {
        return { status: "success" };
    }

    if (response.status === 401 || response.status === 404) {
        // Session already invalid
        // return { "errrrrrrrrrrrrr" };
        console.log('eeerrrrrrrrrrrrrorrrrrrrrrrrrr')
    }

    throw {
        code: "SERVER_ERROR" as const,
        message: "Failed to log out from session.",
    };
}

/**
 * Log out from all other devices (except the current one).
 *
 * @returns Promise resolving to logout result
 */
export async function logoutFromAllSessions(): Promise<{ status: "success" }> {
    const response = await fetchAuth("/auth/sessions", {
        method: "DELETE",
    });

    if (response.status === 200) {
        return { status: "success" };
    }

    throw {
        code: "SERVER_ERROR" as const,
        message: "Failed to log out from all sessions.",
    };
}

/**
 * Check if the current session is authenticated.
 * Can be used before rendering protected content.
 *
 * @returns Promise resolving to boolean indicating auth status
 */
export async function isAuthenticated(): Promise<boolean> {
    const user = await getMe();
    return user !== null;
}

/**
 * Safe wrapper for API calls that may return authentication errors.
 * Returns a result object instead of throwing.
 *
 * @param fn - Async function that may throw auth errors
 * @returns Promise resolving to { success: true, data } or { success: false, error }
 */
export async function safeAuthCall<T>(
    fn: () => Promise<T>,
): Promise<{ success: boolean; data?: T; error?: AuthError }> {
    try {
        const data = await fn();
        return { success: true, data };
    } catch (error) {
        if (error && typeof error === "object" && "code" in error) {
            return { success: false, error: error as AuthError };
        }
        return {
            success: false,
            error: {
                code: "SERVER_ERROR" as const,
                message: "An unexpected error occurred.",
            },
        };
    }
}