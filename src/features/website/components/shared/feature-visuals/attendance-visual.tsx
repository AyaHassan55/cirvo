export function AttendanceVisual() {
    return (
        <div className="rounded-2xl bg-[#F0EDFF] p-4 sm:p-5">
            <div className="rounded-xl border border-[#D8D5E4] bg-white p-3 shadow-sm">
                <div className="grid grid-cols-3 gap-2">
                    {[
                        { label: "Scheduled start", value: "8:00 PM" },
                        { label: "Grace (min)", value: "10" },
                        { label: "First join", value: "6:15 PM" },
                    ].map((item) => (
                        <div key={item.label}>
                            <p className="mb-1 text-[9px] text-text-muted">
                                {item.label}
                            </p>
                            <div className="rounded-md bg-[#F1F1F3] px-2 py-2 text-[10px] font-medium text-foreground">
                                {item.value}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="mt-3 flex items-center justify-between rounded-lg bg-[#F1F1F3] p-3">
                    <div>
                        <p className="text-3xl font-bold text-foreground">5</p>
                        <p className="text-[9px] text-text-muted">counted minutes</p>
                    </div>

                    <div className="text-end">
                        <span className="rounded-full bg-[#FFF0D9] px-2 py-1 text-[9px] font-semibold text-[#C47B16]">
                            Late
                        </span>
                        <p className="mt-2 text-[9px] text-text-muted">
                            Raw lateness 15 min → grace 10 min
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}