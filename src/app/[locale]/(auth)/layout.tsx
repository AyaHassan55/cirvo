import type { ReactNode } from "react";
import { Inter } from "next/font/google";

import { AuthVisualPanel } from "@/features/auth/components/auth-visual-panel";

const inter = Inter({ subsets: ["latin"] });

interface IProps {
    children: ReactNode;
    params: Promise<{ locale: string }>;
}

export default async function AuthLayout({
    children,
    params,
}: IProps) {
    const { locale } = await params;

    return (
        <main
            dir="ltr"
            className={`${inter.className} grid min-h-screen grid-cols-1 bg-[#F7F7F8] lg:grid-cols-[42%_58%]`}
        >
            {/* Left Side */}
            <AuthVisualPanel />

            {/* Right Side */}
            <section
                dir={locale === "ar" ? "rtl" : "ltr"}
                className="flex min-h-screen items-center justify-center px-6 py-10 sm:px-10 lg:px-16"
            >
                <div className="w-full max-w-105">
                    {children}
                </div>
            </section>
        </main>
    );
}