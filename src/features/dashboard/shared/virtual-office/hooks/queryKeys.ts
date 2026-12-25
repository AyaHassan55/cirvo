export const officeKeys = {
    all: ["virtual-office"] as const,
    bootstrap: (
        kind: "member" | "guest",
        workspaceId?: string | null,
        roomId?: string | null,
    ) =>
        [
            ...officeKeys.all,
            "bootstrap",
            kind,
            workspaceId ?? "",
            roomId ?? "",
        ] as const,
    presenceAll: () => [...officeKeys.all, "presence"] as const,
    presence: (organizationId: string) =>
        [...officeKeys.presenceAll(), organizationId] as const,
};
