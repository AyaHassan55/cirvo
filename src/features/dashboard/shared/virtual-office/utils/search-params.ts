export function firstSearchParam(
    value: string | string[] | undefined,
): string | null {
    if (Array.isArray(value)) {
        const first = value[0]?.trim();
        return first ? first : null;
    }
    if (typeof value === "string") {
        const trimmed = value.trim();
        return trimmed ? trimmed : null;
    }
    return null;
}
