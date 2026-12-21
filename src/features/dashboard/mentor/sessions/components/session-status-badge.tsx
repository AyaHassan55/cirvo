
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

import type { SessionStatus } from "../types/sessions.types";

interface SessionStatusBadgeProps {
    status: SessionStatus;
}

const STATUS_STYLES: Record<SessionStatus, string> = {
    completed: "bg-emerald-50 text-emerald-700",
    upcoming: "bg-blue-50 text-blue-600",
    inProgress: "bg-violet-50 text-violet-700",
    canceled: "bg-red-50 text-red-600",
};

export function SessionStatusBadge({
    status,
}: SessionStatusBadgeProps) {
    const t = useTranslations("dashboardMentor.session.status");

    return (
        <span
            className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
                STATUS_STYLES[status],
            )}
        >
            <span className="size-1.5 rounded-full bg-current" />
            {t(status)}
        </span>
    );
}
