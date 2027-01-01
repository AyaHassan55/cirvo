import { Globe, KeyRound, Link2, UserPlus } from "lucide-react";

const accessLinks = [
    {
        icon: Link2,
        title: "Private workspace link",
        description: "Still needs sign-in and membership",
    },
    {
        icon: Globe,
        title: "Public guest link",
        description: "Expires Dec 8 · max 20 guests · host approval",
    },
    {
        icon: UserPlus,
        title: "Member invitation",
        description: "For a pending, approved member",
    },
    {
        icon: KeyRound,
        title: "Passwordless link",
        description: "Single use · bound to one person · 15 min",
    },
];

export function AccessLinksVisual() {
    return (
        <div
            dir="ltr"
            className="flex w-full items-center justify-center rounded-[28px] bg-[linear-gradient(133deg,#E5E8FF_0%,#F7EDFF_100%)] px-4 py-8 sm:px-5 sm:py-10 lg:py-12"
        >
            <div className="w-full max-w-[560px] space-y-[10px] rounded-[18px] bg-white p-4 shadow-[0_14px_32px_-12px_rgba(26,31,77,0.10)] sm:p-[23px]">
                {accessLinks.map((link) => {
                    const Icon = link.icon;

                    return (
                        <div
                            key={link.title}
                            className="flex items-center gap-3 rounded-[12px] bg-[#F2F2F3] px-[13px] py-[13px]"
                        >
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-[#F0F1F5] text-[#2346A8]">
                                <Icon size={20} strokeWidth={1.7} aria-hidden="true" />
                            </span>

                            <div className="min-w-0 flex-1">
                                <p className="text-[14px] font-medium leading-[20px] text-[#202226]">
                                    {link.title}
                                </p>
                                <p className="mt-1 text-[14px] font-normal leading-[20px] text-[#5E678A]">
                                    {link.description}
                                </p>
                            </div>

                            <span className="inline-flex h-6 shrink-0 items-center gap-[6px] rounded-full bg-[#EFF5F3] px-[10px] text-[12px] font-normal leading-4 text-[#0F7B54]">
                                <span className="size-[6px] rounded-full bg-current" />
                                Active
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
