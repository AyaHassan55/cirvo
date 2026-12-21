"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import panelImage from "@/assets/images/art-panel.svg";

export function AuthVisualPanel() {
    const t = useTranslations("auth.shared");
    const isSignUp = usePathname().split("/").includes("register");

    return (
        <aside className="relative hidden min-h-screen flex-col justify-between overflow-hidden  lg:flex">
            <Image
                src={panelImage}
                alt={t("illustrationAlt")}
                fill={isSignUp}

                priority
                className={
                    isSignUp
                        ? "object-cover"
                        : "object-contain"
                }
            />

        </aside>
    );
}