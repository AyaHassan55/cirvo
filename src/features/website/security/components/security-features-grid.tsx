import {
    HardDrive,
    History,
    KeyRound,
    ScrollText,
    ShieldCheck,
    Smartphone,
} from "lucide-react";
import { getTranslations } from "next-intl/server";

import { IconInfoCard } from "@/features/website/components/shared/icon-info-card";

const FEATURES = [
    {
        id: "isolation",
        icon: ShieldCheck,
        iconClassName:
            "bg-[#F0EFF5] text-[#7E68FF] dark:bg-[#1E1A3A] dark:text-[#B8B5EB]",
    },
    {
        id: "permissions",
        icon: KeyRound,
        iconClassName:
            "bg-[#EAF2FF] text-[#2F8BFF] dark:bg-[#142A3A] dark:text-[#4D9BFF]",
    },
    {
        id: "auditLog",
        icon: ScrollText,
        iconClassName:
            "bg-[#EAF7F0] text-[#0F7B54] dark:bg-[#173A2E] dark:text-[#34D399]",
    },
    {
        id: "drive",
        icon: HardDrive,
        iconClassName:
            "bg-[#E6F7FA] text-[#0E7490] dark:bg-[#10262B] dark:text-[#3ED6F0]",
    },
    {
        id: "phone",
        icon: Smartphone,
        iconClassName:
            "bg-[#FFF5E8] text-[#C58A35] dark:bg-[#3A2A12] dark:text-[#F2A93B]",
    },
    {
        id: "retention",
        icon: History,
        iconClassName:
            "bg-[#FCEEEE] text-[#D96B6B] dark:bg-[#3A1D22] dark:text-[#F87171]",
    },
] as const;

export async function SecurityFeaturesGrid() {
    const t = await getTranslations("security.features");

    return (
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ id, icon: Icon, iconClassName }) => (
                <IconInfoCard
                    key={id}
                    icon={<Icon className="size-5" />}
                    iconClassName={iconClassName}
                    title={t(`items.${id}.title`)}
                    description={t(`items.${id}.description`)}
                />
            ))}
        </div>
    );
}
