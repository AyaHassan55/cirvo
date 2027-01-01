const fields = [
    { label: "Scheduled start", value: "6:00 PM" },
    { label: "Grace (min)", value: "10" },
    { label: "First join", value: "6:15 PM" },
];

export function AttendanceVisual() {
    return (
        <div
            dir="ltr"
            className="flex w-full items-center justify-center rounded-[28px] bg-[linear-gradient(135deg,#E5E0FF_0%,#F5F5FF_100%)] px-4 py-8 sm:px-5 sm:py-10 lg:py-12"
        >
            <div className="w-full max-w-[560px] rounded-[18px] bg-white p-4 shadow-[0_14px_32px_-12px_rgba(26,31,77,0.10)] sm:p-[23px]">
                <div className="grid grid-cols-3 gap-2 sm:gap-[10px]">
                    {fields.map((field) => (
                        <div key={field.label} className="min-w-0">
                            <p className="truncate text-[12px] font-normal leading-[20px] text-[#5E678A] sm:text-[14px]">
                                {field.label}
                            </p>
                            <div className="mt-1.5 flex h-[44px] items-center rounded-[10px] bg-[#F2F2F3] px-[12px] text-[14px] font-medium leading-[22px] text-[#202226] sm:text-[16px]">
                                {field.value}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="mt-[14px] flex min-h-[112px] flex-wrap items-center justify-between gap-3 rounded-[14px] bg-[#D7D5EC] px-4 py-4">
                    <div>
                        <p className="text-[48px] font-bold leading-[58px] text-[#202226]">
                            5
                        </p>
                        <p className="text-[12px] font-normal leading-[20px] text-[#5E678A] sm:text-[14px]">
                            counted minutes
                        </p>
                    </div>

                    <div className="flex flex-col items-end">
                        <span className="inline-flex h-6 items-center gap-[6px] rounded-full bg-[#F6F2EF] px-[10px] text-[12px] font-normal leading-4 text-[#B45309]">
                            <span className="size-[6px] rounded-full bg-[#B45309]" />
                            Late
                        </span>
                        <p className="mt-1.5 text-[12px] font-normal leading-[20px] text-[#5E678A] sm:text-[14px]">
                            Raw lateness 15 min − grace 10 min
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
