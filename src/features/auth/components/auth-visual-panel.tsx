"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import panelImage from "@/assets/images/art-panel.svg";

export function AuthVisualPanel() {
    const t = useTranslations("auth.shared");

    return (
        <aside className="relative hidden min-h-screen flex-col justify-between overflow-hidden bg-[#0E1530] md:flex">
            <Image
                src={panelImage}
                alt={t("illustrationAlt")}
                fill
                priority
                className="object-contain"
            />
        </aside>
    );
}
