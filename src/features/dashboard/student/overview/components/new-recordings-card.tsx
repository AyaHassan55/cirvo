import { Video } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";

import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { intlLocale } from "@/features/dashboard/shared/config/dates";

import type { OverviewRecording } from "../types";

interface NewRecordingsCardProps {
    recordings: OverviewRecording[];
}

function formatRecordingDate(isoDate: string, locale: string): string {
    return new Intl.DateTimeFormat(intlLocale(locale), {
        month: "short",
        day: "numeric",
    }).format(new Date(`${isoDate}T00:00:00`));
}

export async function NewRecordingsCard({
    recordings,
}: NewRecordingsCardProps) {
    const [t, locale] = await Promise.all([
        getTranslations("dashboardStudent.overview"),
        getLocale(),
    ]);

    return (
        <section className="flex min-w-0 flex-col rounded-[14px] border border-[#DDE3F2] dark:border-dashboard-border bg-white p-5">
            <header className="flex items-center justify-between gap-3">
                <h2 className="font-pjs text-16 font-bold leading-5 text-gray-950">
                    {t("recordings.title")}
                </h2>

                <Link
                    href="/student/recording"
                    className="shrink-0 font-pjs text-13 font-medium leading-5 text-[#2F8BFF] hover:underline"
                >
                    {t("recordings.allRecordings")}
                </Link>
            </header>

            <ul className="mt-3 flex flex-col divide-y divide-[#DDE3F2]">
                {recordings.map((recording) => (
                    <li
                        key={recording.id}
                        className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
                    >
                        <span
                            aria-hidden
                            className="grid size-8 shrink-0 place-items-center rounded-lg bg-info-50 text-[#2F8BFF]"
                        >
                            <Video size={16} />
                        </span>

                        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                            <p className="truncate font-pjs text-14 font-medium leading-5 text-gray-950">
                                <bdi>
                                    {recording.session},{" "}
                                    {formatRecordingDate(
                                        recording.date,
                                        locale,
                                    )}
                                </bdi>
                            </p>
                            <p className="font-pjs text-12 leading-4 text-gray-400">
                                {recording.duration}
                            </p>
                        </div>

                        <Button
                            type="button"
                            variant="outline"
                            className="h-9 shrink-0 rounded-lg px-4 font-pjs text-13 font-medium text-gray-400"
                        >
                            {t("recordings.watch")}
                        </Button>
                    </li>
                ))}
            </ul>
        </section>
    );
}
