import { Suspense, type ReactNode } from "react";
import {
    Inter,
    Manrope,
    Plus_Jakarta_Sans,
    Readex_Pro,
} from "next/font/google";
import { redirect } from "next/navigation";
import { returnToken } from "@/lib/auth/return-token";

const inter = Inter({ subsets: ["latin"], variable: "--nj-inter" });
const pjs = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--nj-pjs" });
const readex = Readex_Pro({ subsets: ["latin"], variable: "--nj-readex" });
const manrope = Manrope({ subsets: ["latin"], variable: "--nj-manrope" });

interface IProps {
    children: ReactNode;
    params: Promise<{ locale: string }>;
}

interface DashboardAuthGateProps {
    children: ReactNode;
    locale: string;
}

async function DashboardAuthGate({
    children,
    locale,
}: DashboardAuthGateProps) {
    const user = await returnToken();
    if (!user) {
        redirect(`/${locale}/login`);
    }

    return children;
}

export default async function DashboardGroupLayout({ children, params }: IProps) {
    const { locale } = await params;

    return (
        <div
            className={`${inter.variable} ${pjs.variable} ${readex.variable} ${manrope.variable} font-inter`}
        >
            <Suspense fallback={null}>
                <DashboardAuthGate locale={locale}>
                    {children}
                </DashboardAuthGate>
            </Suspense>
        </div>
    );
}
