
export type ActivityBadge = {
    label: string;
    variant?: "success" | "danger" | "info" | "warning";
};

export type ActivityItem = {
    id: string;
    title: string;
    time: string;
    description?: string;
    badges?: ActivityBadge[];
};
