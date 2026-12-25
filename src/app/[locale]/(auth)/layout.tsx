import type { ReactNode } from "react";
import { Inter } from "next/font/google";

import { AuthVisualPanel } from "@/features/auth/components/auth-visual-panel";
import { AuthControls } from "@/features/auth/components/auth-controls";

const inter = Inter({ subsets: ["latin"] });

interface IProps {
    children: ReactNode;
    params: Promise<{ locale: string }>;
}

export default async function AuthLayout({ children, params }: IProps) {
    const { locale } = await params;

    return (
        <main
            dir="ltr"
            className={`${inter.className} grid min-h-screen grid-cols-1 bg-[#F4F3F8] dark:bg-[#0F1424] md:grid-cols-[44%_56%]`}
        >
            {/* Left Side */}
            <AuthVisualPanel />

            {/* Right Side */}
            <section
                dir={locale === "ar" ? "rtl" : "ltr"}
                className="relative flex min-h-screen items-center justify-start px-6 py-16 sm:px-10 lg:px-16 xl:px-20"
            >
                <AuthControls className="absolute end-6 top-6 sm:end-10 sm:top-8 lg:end-16 xl:end-20" />

                <div className="w-full max-w-[640px]">{children}</div>
            </section>
        </main>
    );
}
