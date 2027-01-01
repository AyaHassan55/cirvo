import type { PlatformOrganization } from "@/features/platform-admin/types";

/** Avatar background palette sampled from the Figma overview design. */
const AVATAR_PALETTE = [
    "#7E68FF",
    "#2F8BFF",
    "#1AA5D3",
    "#0F7B54",
    "#B45309",
    "#994708",
    "#0E7490",
    "#A72525",
] as const;

/** Returns up to two uppercase initials for a display name. */
export function initialsFromName(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "?";
    const first = Array.from(parts[0] ?? "")[0] ?? "";
    const second =
        parts.length > 1
            ? (Array.from(parts[1] ?? "")[0] ?? "")
            : (Array.from(parts[0] ?? "")[1] ?? "");
    return `${first}${second}`.toUpperCase() || "?";
}

/** Deterministic avatar color for a given seed (organization name, etc.). */
export function avatarColorFor(seed: string): string {
    const value = seed.trim() || "?";
    let hash = 0;
    for (let index = 0; index < value.length; index += 1) {
        hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
    }
    return AVATAR_PALETTE[hash % AVATAR_PALETTE.length];
}

export type StatusTone = "success" | "warning" | "error";

export function statusTone(status: string | null | undefined): StatusTone {
    switch (status?.trim().toLowerCase()) {
        case "active":
            return "success";
        case "pending":
            return "warning";
        default:
            return "error";
    }
}

/** Dot + halo colors mirroring the Figma status indicators. */
export const STATUS_DOT_STYLES: Record<StatusTone, { bg: string; dot: string }> = {
    success: { bg: "var(--success-50)", dot: "var(--success-500)" },
    warning: { bg: "var(--warning-50)", dot: "var(--warning-600)" },
    error: { bg: "var(--error-50)", dot: "var(--error-500)" },
};

/** Sorts organizations by `created_at`; invalid dates are pushed to the end. */
export function sortOrganizationsByCreatedAt(
    organizations: PlatformOrganization[],
    direction: "desc" | "asc",
): PlatformOrganization[] {
    const dated = organizations.map((organization, index) => ({
        organization,
        index,
        time: Date.parse(organization.created_at),
    }));

    dated.sort((a, b) => {
        const aValid = !Number.isNaN(a.time);
        const bValid = !Number.isNaN(b.time);
        if (!aValid && !bValid) return a.index - b.index;
        if (!aValid) return 1;
        if (!bValid) return -1;
        const diff = a.time - b.time;
        if (diff !== 0) return direction === "asc" ? diff : -diff;
        return a.index - b.index;
    });

    return dated.map((entry) => entry.organization);
}

/** Short subtitle for an organization row: `slug · timezone`. */
export function organizationSubtitle(organization: PlatformOrganization): string {
    const parts = [organization.slug, organization.timezone].filter(
        (part): part is string => Boolean(part && part.trim()),
    );
    if (parts.length > 0) return parts.join(" · ");
    return organization.admin?.email ?? "";
}
