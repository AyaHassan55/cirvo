"use client";

import Image from "next/image";
import { usePathname } from "@/i18n/navigation";
import panelImage from "@/assets/images/art-panel.svg";

export function AuthVisualPanel() {
    const isSignUp = usePathname().split("/").includes("sign-up");

    return (
        <aside className="relative hidden min-h-screen flex-col justify-between overflow-hidden  lg:flex">
            <Image
                src={panelImage}
                alt="Cirvo authentication illustration"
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