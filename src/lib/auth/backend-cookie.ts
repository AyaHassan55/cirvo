import "server-only";

import type { BackendCookieJar } from "./auth.types";

const UNSAFE_COOKIE_NAMES = new Set(["__proto__", "constructor", "prototype"]);

function isSafeCookieName(name: string): boolean {
    return name.length > 0 && !UNSAFE_COOKIE_NAMES.has(name);
}

/**
 * Returns a plain, JSON-serializable copy of a backend cookie jar.
 * Unknown or malformed values are ignored.
 */
export function normalizeCookieJar(value: unknown): BackendCookieJar {
    const jar: BackendCookieJar = {};

    if (typeof value !== "object" || value === null || Array.isArray(value)) {
        return jar;
    }

    for (const [name, cookieValue] of Object.entries(value)) {
        if (!isSafeCookieName(name) || typeof cookieValue !== "string") {
            continue;
        }
        if (cookieValue.length > 0) {
            jar[name] = cookieValue;
        }
    }

    return jar;
}

export function cloneCookieJar(
    value?: BackendCookieJar | null,
): BackendCookieJar {
    return normalizeCookieJar(value);
}

export function serializeCookieJar(
    cookies?: BackendCookieJar | null,
): string | undefined {
    const jar = normalizeCookieJar(cookies);
    const pairs = Object.entries(jar).map(([name, value]) => `${name}=${value}`);

    return pairs.length > 0 ? pairs.join("; ") : undefined;
}

export function hasCookies(cookies?: BackendCookieJar | null): boolean {
    return Object.keys(normalizeCookieJar(cookies)).length > 0;
}

function getSetCookieHeaders(response: Response): string[] {
    const headers = response.headers as Headers & {
        getSetCookie?: () => string[];
    };

    if (typeof headers.getSetCookie === "function") {
        return headers.getSetCookie();
    }

    const combined = headers.get("set-cookie");
    if (!combined) {
        return [];
    }

    // Fallback for runtimes without Headers.getSetCookie(). Split on commas
    // that start a new cookie pair, not on commas inside Expires dates.
    return combined.split(/,(?=\s*[^;,=]+=)/).map((part) => part.trim());
}

function parseSetCookie(
    header: string,
): { name: string; value: string; expired: boolean } | null {
    const [pair, ...attributes] = header.split(";");
    if (!pair) {
        return null;
    }

    const separatorIndex = pair.indexOf("=");
    if (separatorIndex <= 0) {
        return null;
    }

    const name = pair.slice(0, separatorIndex).trim();
    const value = pair.slice(separatorIndex + 1).trim();
    if (!isSafeCookieName(name)) {
        return null;
    }

    let expired = value.length === 0;

    for (const attribute of attributes) {
        const attributeIndex = attribute.indexOf("=");
        const attributeName = (
            attributeIndex === -1
                ? attribute
                : attribute.slice(0, attributeIndex)
        )
            .trim()
            .toLowerCase();
        const attributeValue =
            attributeIndex === -1
                ? ""
                : attribute.slice(attributeIndex + 1).trim();

        if (attributeName === "max-age") {
            const maxAge = Number(attributeValue.replace(/^"|"$/g, ""));
            if (Number.isFinite(maxAge) && maxAge <= 0) {
                expired = true;
            }
        } else if (attributeName === "expires") {
            const expiresAt = Date.parse(attributeValue);
            if (!Number.isNaN(expiresAt) && expiresAt <= Date.now()) {
                expired = true;
            }
        }
    }

    return { name, value, expired };
}

/**
 * Merges Set-Cookie headers from a backend response into the jar.
 * Cookies cleared/expired by the backend are removed from the jar.
 */
export function applyResponseCookies(
    jar: BackendCookieJar,
    response: Response,
): BackendCookieJar {
    for (const header of getSetCookieHeaders(response)) {
        const parsed = parseSetCookie(header);
        if (!parsed) {
            continue;
        }

        if (parsed.expired) {
            delete jar[parsed.name];
        } else {
            jar[parsed.name] = parsed.value;
        }
    }

    return jar;
}

export function readCookieFromHeader(
    cookieHeader: string | null | undefined,
    name: string,
): string | undefined {
    if (!cookieHeader) {
        return undefined;
    }

    for (const part of cookieHeader.split(";")) {
        const separatorIndex = part.indexOf("=");
        if (separatorIndex <= 0) {
            continue;
        }

        if (part.slice(0, separatorIndex).trim() === name) {
            return part.slice(separatorIndex + 1).trim();
        }
    }

    return undefined;
}
