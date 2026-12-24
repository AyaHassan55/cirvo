/**
 * Centralized TanStack Query keys for the organization settings feature.
 */
export const organizationSettingsKeys = {
    all: ["organization-settings"] as const,
    current: () => [...organizationSettingsKeys.all, "current"] as const,
    update: () => [...organizationSettingsKeys.all, "update"] as const,
} as const;
