import type { ReactNode } from "react";
import {
    Inter,
    Manrope,
    Plus_Jakarta_Sans,
    Readex_Pro,
} from "next/font/google";
import { Toaster } from "sonner";

const inter = Inter({ subsets: ["latin"], variable: "--nj-inter" });
const pjs = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--nj-pjs" });
const readex = Readex_Pro({ subsets: ["latin"], variable: "--nj-readex" });
const manrope = Manrope({ subsets: ["latin"], variable: "--nj-manrope" });

interface IProps {
    children: ReactNode;
}

/**
 * Dashboard group layout: loads the four Figma webfonts as CSS variables so
 * the `.font-inter / .font-pjs / .font-readex / .font-manrope` utilities in
 * globals.css resolve, and defaults the shell to Inter.
 */
export default function DashboardGroupLayout({ children }: IProps) {
    return (
        <div
            className={`${inter.variable} ${pjs.variable} ${readex.variable} ${manrope.variable} font-inter`}
        >
            {children}
            {/* Shared toast host (e.g. Reports · Email schedule). */}
            <Toaster position="top-center" />
        </div>
    );
}
