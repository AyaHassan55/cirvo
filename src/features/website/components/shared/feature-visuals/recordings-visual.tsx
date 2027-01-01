import { Video } from "lucide-react";

const recordings = [
    {
        title: "Frontend standup · Dec 1",
        meta: "48 min · 612 MB",
        status: "Uploaded",
        statusBg: "#EFF5F3",
        statusColor: "#0F7B54",
        progress: null,
    },
    {
        title: "Design critique · Dec 1",
        meta: "1h 12m · 1.1 GB",
        status: "Uploading",
        statusBg: "#F0F1F5",
        statusColor: "#2346A8",
        progress: "63.85%",
    },
    {
        title: "Backend office hours",
        meta: "Attempt 2 of 5",
        status: "Retrying",
        statusBg: "#F6F2EF",
        statusColor: "#B45309",
        progress: "21.9%",
    },
];

export function RecordingsVisual() {
    return (
        <div
            dir="ltr"
            className="flex w-full items-center justify-center rounded-[28px] bg-[linear-gradient(133deg,#D6F2FA_0%,#F0F7FF_100%)] px-4 py-8 sm:px-5 sm:py-10 lg:py-12"
        >
            <div className="w-full max-w-[560px] space-y-[10px] rounded-[18px] bg-white p-4 shadow-[0_14px_32px_-12px_rgba(26,31,77,0.10)] sm:p-[23px]">
                {recordings.map((recording) => (
                    <div
                        key={recording.title}
                        className="flex items-center gap-3 rounded-[12px] bg-[#F2F2F3] px-[13px] py-[13px]"
                    >
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-[#E7F2F8] text-[#0E7490]">
                            <Video size={20} strokeWidth={1.8} aria-hidden="true" />
                        </div>

                        <div className="min-w-0 flex-1">
                            <p className="truncate text-[14px] font-medium leading-[20px] text-[#202226]">
                                {recording.title}
                            </p>
                            <p className="mt-1 text-[14px] font-normal leading-[20px] text-[#5E678A]">
                                {recording.meta}
                            </p>

                            {recording.progress && (
                                <div className="mt-1 h-[6px] w-full max-w-[260px] overflow-hidden rounded-full bg-[#DDE3F2]">
                                    <div
                                        className="h-full rounded-full bg-[linear-gradient(90deg,#4F3FE3_0%,#2952C6_55%,#0E7490_100%)]"
                                        style={{ width: recording.progress }}
                                    />
                                </div>
                            )}
                        </div>

                        <span
                            className="inline-flex h-6 shrink-0 items-center gap-[6px] rounded-full px-[10px] text-[12px] font-normal leading-4"
                            style={{
                                backgroundColor: recording.statusBg,
                                color: recording.statusColor,
                            }}
                        >
                            <span className="size-[6px] rounded-full bg-current" />
                            {recording.status}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
