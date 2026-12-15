const recordings = [
    {
        title: "Frontend standup · Dec 1",
        duration: "48 min · 612 MB",
        status: "Uploaded",
        color: "text-emerald-600",
        progress: "w-full",
    },
    {
        title: "Design critique · Dec 1",
        duration: "12 min · 118 MB",
        status: "Uploading",
        color: "text-blue-600",
        progress: "w-2/3",
    },
    {
        title: "Backend office hours",
        duration: "Attempt 2 of 5",
        status: "Retrying",
        color: "text-amber-600",
        progress: "w-1/3",
    },
];

export function RecordingsVisual() {
    return (
        <div className="rounded-2xl bg-[#E4F7FC] p-4 sm:p-5">
            <div className="space-y-3 rounded-xl bg-white p-3 shadow-sm">
                {recordings.map((recording) => (
                    <div
                        key={recording.title}
                        className="rounded-lg border border-[#ECECF0] bg-[#F8F8FA] p-3"
                    >
                        <div className="flex items-center justify-between gap-2">
                            <div className="flex min-w-0 items-center gap-2">
                                <div className="flex size-7 shrink-0 items-center justify-center rounded-md bg-[#E5F5FA] text-secondary">
                                    <span className="text-xs">▶</span>
                                </div>

                                <div className="min-w-0">
                                    <p className="truncate text-[10px] font-semibold text-foreground">
                                        {recording.title}
                                    </p>
                                    <p className="mt-1 text-[9px] text-text-muted">
                                        {recording.duration}
                                    </p>
                                </div>
                            </div>

                            <span className={`shrink-0 text-[9px] font-semibold ${recording.color}`}>
                                • {recording.status}
                            </span>
                        </div>

                        <div className="mt-2 h-1 overflow-hidden rounded-full bg-[#E7E7EB]">
                            <div
                                className={`h-full rounded-full bg-secondary ${recording.progress}`}
                            />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}