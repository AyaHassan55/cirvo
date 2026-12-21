import "server-only";
import { formatPhoneForBackend } from "@/features/auth/utils/phone";

/**
 * Centralized server-side API client for authentication-related requests.
 *
 * All requests use the API base URL from environment variables.
 * NextAuth session cookies authenticate this app, not the external API.
 * Protected backend requests need an explicit backend credential; this client
 * does not currently forward one.
 *
 * Important: This module runs entirely on the server (imported via server-side
 * components or API routes). It should never be imported in client-side components.
 */

// API base URL from environment
const API_BASE = process.env.API || "https://web-production-80f2e45c.up.railway.app/api/v1";

if (!process.env.API) {
    console.warn("[API Client] API environment variable is not set. Using default URL.");
}

/**
 * Performs a fetch request with consistent error handling,
 * headers, and authentication forwarding.
 *
 * @param endpoint - The API endpoint path (relative to API_BASE)
 * @param options - Fetch options (method, body, etc.)
 * @returns Parsed JSON response
 * @throws AuthError on authentication/authorization errors
 * @throws ValidationError on validation errors
 * @throws RateLimitError on rate limit errors
 */
async function fetchAuth(
    endpoint: string,
    options: RequestInit = {},
): Promise<Response> {
    const url = `${API_BASE}${endpoint}`;

    const defaultOptions: RequestInit = {
        headers: {
            "Content-Type": "application/json",
            "Accept": "application/json",
            ...options.headers,
        },
        ...options,
    };

    const response = await fetch(url, defaultOptions);

    // Handle rate limiting
    if (response.status === 429) {
        const rateLimitData = await response.json().catch(() => ({}));
        const retryAfter = rateLimitData.retryAfter
            ? Number(rateLimitData.retryAfter)
            : undefined;

        throw {
            code: "RATE_LIMIT" as const,
            message: rateLimitData.message || "Too many requests. Please try again later.",
            retryAfter,
        } as RateLimitError;
    }

    // Handle validation errors (422)
    if (response.status === 422) {
        const errorData = await response.json().catch(() => ({}));
        throw {
            code: "VALIDATION" as const,
            message: errorData.message || "Validation failed",
            errors: errorData.errors || {},
        } as ValidationError;
    }

    // Handle unauthorized (401)
    if (response.status === 401) {
        const errorData = await response.json().catch(() => ({}));
        throw {
            code: "UNAUTHORIZED" as const,
            message: errorData.message || "Session expired. Please log in again.",
        } as AuthError;
    }

    // Handle general errors
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw {
            code: "SERVER_ERROR" as const,
            message: errorData.message || "An unexpected error occurred.",
        } as AuthError;
    }

    return response;
}

/**
 * Login with phone and password.
 * Handles both 200 (success) and 202 (2FA required) responses.
 *
 * @param phone - Local or international number; sent in E.164 format
 * @param country - Two-letter country code, e.g. EG
 * @param password - User password
 * @returns Promise resolving to login result
 */
export async function login(
    phone: string,
    country: string,
    password: string,
) {
    const response = await fetchAuth("/auth/login", {
        method: "POST",
        body: JSON.stringify({
            phone: formatPhoneForBackend(phone, country),
            password,
        }),
    });

    const data = await response.json();

    if (response.status === 200) {
        return { status: "success", data };
    }

    if (response.status === 202) {
        return { status: "otp_required", data };
    }

    // Error response
    throw {
        code: "VALIDATION" as const,
        message: data.message || "Login failed",
    };
}

/**
 * Verify the OTP code sent to the user's phone.
 * Only after successful verification should the NextAuth session be established.
 *
 * @param code - 6-digit OTP code
 * @returns Promise resolving to verified user data
 */
export async function verifyLoginOtp(code: string) {
    const response = await fetchAuth("/auth/login/verify", {
        method: "POST",
        body: JSON.stringify({ code }),
    });

    const data = await response.json();

    if (response.status === 200) {
        return { status: "verified", data: data.data };
    }

    if (response.status === 422) {
        throw {
            code: "VALIDATION" as const,
            message: data.message || "Invalid or expired code",
        };
    }

    if (response.status === 429) {
        throw {
            code: "RATE_LIMIT" as const,
            message: data.message || "Too many attempts. Please try again later.",
        };
    }

    throw {
        code: "SERVER_ERROR" as const,
        message: "Verification failed. Please try again.",
    };
}

/**
 * Resend the login OTP code.
 *
 * @returns Promise resolving to resend result
 */
export async function resendLoginOtp() {
    const response = await fetchAuth("/auth/login/code", {
        method: "POST",
    });

    const data = await response.json();

    if (response.status === 202) {
        return { status: "resent", message: data.message || "New code sent" };
    }

    if (response.status === 429) {
        throw {
            code: "RATE_LIMIT" as const,
            message: data.message || "Rate limit exceeded. Please wait before resending.",
        };
    }

    throw {
        code: "SERVER_ERROR" as const,
        message: "Failed to resend code. Please try again.",
    };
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
        return { status: "session_not_found" };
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