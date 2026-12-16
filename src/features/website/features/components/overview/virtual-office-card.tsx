
import {
    AudioWaveform,
    Headphones,
    Users,
} from "lucide-react";

import { OverviewCard } from "./overview-card";
import { OfficeRoom } from "./office-room";

export interface VirtualOfficeContent {
    title: string;
    description: string;
    lobby: string;
    mentorRoom: string;
    lounge: string;
    focusRoom: string;
    public: string;
    private: string;
    proximityAudio: string;
    quiet: string;
    onlineSummary: string;
    demoLink: string;
    mentor: string;
    student: string;
}

const avatarColors = [
    "bg-[#D9D3FF] text-[#6655C8]",
    "bg-[#BDEAF0] text-[#268C9B]",
    "bg-[#DCE4FF] text-[#536AB5]",
];

function AvatarGroup() {
    const avatars = ["SA", "OM", "LK"];

    return (
        <div className="flex items-center gap-1">
            {avatars.map((avatar, index) => (
                <span
                    key={avatar}
                    className={`flex size-8 items-center justify-center rounded-full border-2 p-2 border-white text-xs font-semibold ${avatarColors[index]}`}
                >
                    {avatar}
                </span>
            ))}
        </div>
    );
}

interface VirtualOfficeCardProps {
    content: VirtualOfficeContent;
}

export function VirtualOfficeCard({
    content,
}: VirtualOfficeCardProps) {
    return (
        <OverviewCard className="h-full bg-accent! py-10 px-12 ">
            <div className="mb-5 mt-8 ">
                <h3 className="text-24 font-bold text-gray-950">
                    {content.title}
                </h3>

                <p className="mt-1 max-w-[400px] text-sm leading-6 text-text-muted">
                    {content.description}
                </p>
            </div>

            <div className="grid grid-cols-2 gap-4 ">
                <OfficeRoom
                    title={content.lobby}
                    subtitle={content.public}
                    className="bg-accent border border-gray-400 text-gray-400 "
                >
                    <div className="flex items-center justify-between">
                        <AvatarGroup />

                    </div>
                </OfficeRoom>

                <OfficeRoom
                    title={content.mentorRoom}
                    subtitle={content.private}
                    className="border border-[#D9DDE9]"
                    hasIcon={true}


                >
                    <div className="flex gap-2">
                        <div className="flex h-[100px] flex-1 flex-col justify-between rounded-md border-2 border-primary-500 bg-[#E4E2FF] p-1 shadow-[0px_0px_12px_0px_#4F3FE340]">
                            <AudioWaveform
                                size={10}
                                className="self-end w-[20px] h-[12px] text-primary-500 fill-primary-500"
                            />
                            <span className="text-12 font-semibold text-info-500">
                                {content.mentor}
                            </span>
                        </div>

                        <div className="flex h-[100px] flex-1 flex-col justify-between rounded-md border-2 border-[#4F3FE300] bg-[#EAF4FF] p-1">
                            <p></p>
                            <span className="text-xs font-semibold text-secondary-500">
                                {content.student}
                            </span>
                        </div>
                    </div>
                </OfficeRoom>

                <OfficeRoom
                    title={content.lounge}
                    subtitle={content.proximityAudio}
                >

                    <div className="flex items-center gap-1">
                        {/* First two avatars inside dotted oval */}
                        <div className="flex items-center gap-1 rounded-full border-2 border-dashed border-[#8B7CF6] px-2 py-1">
                            {["HM", "NJ"].map((avatar, index) => (
                                <span
                                    key={avatar}
                                    className={`flex size-9 items-center justify-center border-2 border-white rounded-full text-sm font-bold ${index === 0
                                        ? "bg-[#F9DDF1] text-[#B64B94]"
                                        : "bg-[#FDE7D5] text-[#C17B40]"
                                        }`}
                                >
                                    {avatar}
                                </span>
                            ))}
                        </div>

                        {/* Third avatar outside */}
                        <span className="flex size-9 ml-2 items-center justify-center rounded-full bg-[#E2E6F9] text-sm font-bold text-[#5969A5]">
                            DR
                        </span>
                    </div>

                </OfficeRoom>

                <OfficeRoom
                    title={content.focusRoom}
                    subtitle={content.quiet}
                >
                    <div className="relative flex items-center gap-1">
                        <span className="flex size-5 w-[36px] h-[36px] items-center justify-center rounded-full bg-[#D7F3EE] text-xs  font-bold text-[#248D83]">
                            TZ
                        </span>
                        <span className="absolute left-7 bottom-1 border-2 border-white flex size-5 w-[36px] h-[36px] items-center justify-center rounded-full bg-[#E6E9FF]  text-xs  font-bold text-[#5966B1]">
                            MB
                        </span>

                    </div>
                </OfficeRoom>
            </div>

            <div className="mt-2 flex items-center justify-between gap-2 rounded-md bg-white/70 px-2 py-2">
                <div className="flex min-w-0 items-center gap-1">
                    <div className="flex shrink-0 -space-x-1 ">
                        {[
                            "bg-[#7561E9]",
                            "bg-[#E5A34B]",
                            "bg-[#3B9AC8]",
                            "bg-[#A76BCB]",
                        ].map((color, index) => (
                            <span
                                key={index}
                                className={`size-5 rounded-full border border-black ${color}`}
                            />
                        ))}
                    </div>

                    <span className="ml-3 truncate text-sm text-text-muted">
                        {content.onlineSummary
                            .replace("{count}", "14")
                            .replace("{talking}", "2")}
                    </span>
                </div>

                <span className="shrink-0 text-sm text-[#4F3FE3]">
                    {content.demoLink}
                </span>
            </div>
        </OverviewCard>
    );
}
