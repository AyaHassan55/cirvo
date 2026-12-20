
import { useTranslations } from "next-intl";
import type { OfficeParticipant } from "../types/virtual-office.types";

interface OnlineParticipantsProps {
    participants: OfficeParticipant[];
}

export function OnlineParticipants({
    participants,
}: OnlineParticipantsProps) {
    const t = useTranslations("virtualOffice");

    return (
        <aside className="absolute start-3 top-3 z-10 w-44 max-w-[45%] overflow-hidden rounded-xl border border-white/10 bg-[#101633]/95 p-3 text-white shadow-xl backdrop-blur-md sm:start-5 sm:top-5 sm:w-52">
            <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="text-xs font-semibold sm:text-sm">
                    {t("participants.online", {
                        count: participants.length,
                    })}
                </h2>

                <span className="h-2 w-2 rounded-full bg-emerald-400" />
            </div>

            <div className="max-h-52 space-y-2.5 overflow-y-auto sm:max-h-64">
                {participants.map((participant) => (
                    <div
                        key={participant.id}
                        className="flex min-w-0 items-center gap-2"
                    >
                        <div
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white ${participant.avatarColor}`}
                        >
                            {participant.initials}
                        </div>

                        <div className="min-w-0 flex-1">
                            <p className="truncate text-[11px] font-medium sm:text-xs">
                                {participant.name}
                            </p>

                            <p className="truncate text-[9px] text-white/55 sm:text-[10px]">
                                {participant.location}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </aside>
    );
}
