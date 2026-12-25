export interface PasswordResetContext {
    phone: string;
    country: string;
    code?: string;
}

const STORAGE_KEY = "cirvo:password-reset";

export function readPasswordResetContext(): PasswordResetContext | null {
    if (typeof window === "undefined") {
        return null;
    }

    const stored = window.sessionStorage.getItem(STORAGE_KEY);
    if (!stored) {
        return null;
    }

    try {
        const value: unknown = JSON.parse(stored);
        if (!value || typeof value !== "object" || Array.isArray(value)) {
            return null;
        }

        const context = value as Record<string, unknown>;
        if (
            typeof context.phone !== "string" ||
            typeof context.country !== "string"
        ) {
            return null;
        }

        return {
            phone: context.phone,
            country: context.country,
            ...(typeof context.code === "string" ? { code: context.code } : {}),
        };
    } catch {
        return null;
    }
}

export function savePasswordResetContext(context: PasswordResetContext) {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(context));
}

export function clearPasswordResetContext() {
    window.sessionStorage.removeItem(STORAGE_KEY);
}
