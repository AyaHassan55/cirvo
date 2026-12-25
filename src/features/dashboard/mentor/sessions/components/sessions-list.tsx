
import { useTranslations } from "next-intl";

import type { MentorSession } from "../types/sessions.types";
import { SessionCard } from "./session-card";

interface SessionsListProps {
    sessions: MentorSession[];
}

export function SessionsList({ sessions }: SessionsListProps) {
    const t = useTranslations("dashboardMentor.session");

    if (!sessions.length) {
        return (
            <div className="flex min-h-48 items-center justify-center rounded-xl border border-dashed border-border p-6 text-center">
                <div className="space-y-2">
                    <h3 className="text-sm font-medium">
                        {t("empty.title")}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                        {t("empty.description")}
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-3">
            {sessions.map((session) => (
                <SessionCard key={session.id} session={session} />
            ))}
        </div>
    );
}
