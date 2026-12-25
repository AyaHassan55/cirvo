import type { User } from "@/lib/auth/auth.types";

function readString(value: unknown): string | null {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : null;
}

export function getUserDisplayName(
  user: Pick<User, "name" | "email" | "phone"> | null | undefined,
  fallback = "",
): string {
  return readString(user?.name) ?? readString(user?.email) ?? readString(user?.phone) ?? fallback;
}

export function getUserInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) return "?";

  const first = Array.from(parts[0] ?? "")[0] ?? "";
  const second = parts.length > 1 ? Array.from(parts[1] ?? "")[0] ?? "" : Array.from(parts[0] ?? "")[1] ?? "";
  const initials = `${first}${second}`.toUpperCase();
  return initials || "?";
}

function getApiOrigin(): string | null {
  const api = process.env.API?.replace(/\/$/, "");
  if (!api) return null;
  try {
    return new URL(api).origin;
  } catch {
    return null;
  }
}

/**
 * Resolves avatar URL from the backend user payload.
 * Supports absolute URLs and relative paths.
 */
export function resolveAvatarUrl(
  user: Pick<User, "avatar"> | null | undefined,
): string | null {
  const raw = readString(user?.avatar?.face);
  if (!raw) return null;

  if (/^https?:\/\//i.test(raw)) return raw;
  if (raw.startsWith("data:")) return raw;

  if (raw.startsWith("/")) {
    const origin = getApiOrigin();
    return origin ? `${origin}${raw}` : raw;
  }

  // Some backends return a relative media path without a leading slash.
  const origin = getApiOrigin();
  return origin ? `${origin}/${raw.replace(/^\/+/, "")}` : raw;
}

/**
 * Best-effort timezone from the authenticated user's memberships/organization data.
 * Returns undefined when not available (so callers can fall back safely).
 */
export function getUserTimezone(
  user:
    | (Pick<User, "memberships"> & {
        memberships?: Array<
          User["memberships"][number] & {
            organization?: { timezone?: string | null } | null;
            timezone?: string | null;
          }
        >;
      })
    | null
    | undefined,
): string | undefined {
  const memberships = (user?.memberships ?? []) as Array<{
    timezone?: string | null;
    organization?: { timezone?: string | null } | null;
  }>;

  for (const membership of memberships) {
    const tz = readString(membership?.organization?.timezone) ?? readString(membership?.timezone);
    if (tz) return tz;
  }

  return undefined;
}
