"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import {
    ArrowUpRight,
    Menu,
    Moon,
    X,
} from "lucide-react";
import logo from '@/assets/images/web-logo.svg'
import Image from "next/image";
import { Button } from "../ui/button";
import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";

const navLinks = [
    { label: "Home", href: "/" },
    { label: "Features", href: "/features" },
    { label: "About", href: "/about" },
    { label: "Pricing", href: "/pricing" },
    { label: "Security", href: "/security" },
    { label: "Help", href: "/faq" },
];

export function Navbar() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const pathname = usePathname();

    // Remove locale prefix (/en or /ar)
    const currentPath = pathname.replace(/^\/(en|ar)(?=\/|$)/, "") || "/";

    const closeMenu = () => setIsMenuOpen(false);
    const locale = useLocale();
    const router = useRouter();

    const [isPending, startTransition] = useTransition();

    const toggleLanguage = () => {
        const nextLocale = locale === "en" ? "ar" : "en";

        startTransition(() => {
            router.replace(pathname, {
                locale: nextLocale,
            });
        });
    };
    return (
        <header className="sticky top-0 z-50 w-full  bg-white/90 ">
            <div className="website-container  items-center justify-between flex h-19 ">
                {/* Logo */}
                <Image src={logo} alt="logo" />

                {/* Desktop navigation */}
                <nav
                    aria-label="Main navigation"
                    className="hidden items-center gap-8 lg:flex"
                >
                    {navLinks.map((link) => {
                        const isActive = currentPath === link.href;

                        return (
                            <Link
                                key={link.label}
                                href={link.href}
                                className={`text-sm font-medium transition-colors leading-6 ${isActive
                                    ? "text-active-gradient"
                                    : "text-gray-400 hover:text-active-gradient"
                                    }`}
                            >
                                {link.label}
                            </Link>
                        );
                    })}
                </nav>

                {/* Desktop actions */}
                <div className="hidden items-center gap-5 lg:flex">
                    {/* Language button */}
                    <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={toggleLanguage}
                        disabled={isPending}
                        aria-label={
                            locale === "en"
                                ? "Switch to Arabic"
                                : "Switch to English"
                        }
                        className="w-10 h-10  radius-12 border border-[#DDE3F2] bg-gray-50 text-lg font-medium text-[#25252B] cursor-pointer shadow-none hover:bg-[#EDEDF2]"
                    >
                        {locale === "en" ? "ع" : "EN"}
                    </Button>

                    {/* Theme button */}
                    <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        aria-label="Toggle theme"
                        className="w-10 h-10  radius-12 border border-[#DCE3F2] bg-gray-50 text-[#17172F] shadow-none hover:bg-[#EDEDF2]"
                    >
                        <Moon className="w-4.5 h-4.5 stroke-2" />
                    </Button>

                    {/* Sign in */}
                    <Link
                        href="/sign-in"
                        className="inline-flex h-12 items-center justify-center rounded-8 border border-gray-300 bg-white px-4 py-2 text-lg font-medium leading-7 text-[#626D91] transition-colors hover:border-text-active-gradient hover:text-active-gradient"
                    >
                        Sign in
                    </Link>

                    {/* Start free */}
                    <Link
                        href="/sign-up"
                        className="inline-flex h-12 items-center justify-center rounded-8 bg-[linear-gradient(90deg,#7E68FF_0%,#1AA5D3_49.52%,#2F8BFF_100%)] px-4 py-2 text-lg font-medium leading-7 text-white transition-all hover:brightness-105 active:scale-[0.98]"
                    >
                        Start free
                    </Link>
                </div>

                {/* Mobile menu button */}
                <button
                    type="button"
                    aria-label={isMenuOpen ? "Close menu" : "Open menu"}
                    aria-expanded={isMenuOpen}
                    aria-controls="mobile-navigation"
                    onClick={() => setIsMenuOpen((prev) => !prev)}
                    className="flex size-10 items-center justify-center rounded-xl border border-[#EAEAF0] text-[#292938] transition-colors hover:bg-[#F7F6FF] lg:hidden"
                >
                    {isMenuOpen ? <X size={21} /> : <Menu size={21} />}
                </button>
            </div>

            {/* Mobile navigation */}
            {isMenuOpen && (
                <div
                    id="mobile-navigation"
                    className="border-t border-[#EAEAF0] bg-white px-5 py-5 shadow-lg lg:hidden"
                >
                    <nav
                        aria-label="Mobile navigation"
                        className="mx-auto flex max-w-[1280px] flex-col"
                    >
                        {navLinks.map((link) => (
                            <Link
                                key={link.label}
                                href={link.href}
                                onClick={closeMenu}
                                className="border-b border-[#F0F0F4] py-3.5 text-sm font-medium text-[#555566] transition-colors hover:text-[#7865F7]"
                            >
                                {link.label}
                            </Link>
                        ))}

                        <div className="mt-5 flex flex-col gap-3">
                            <Link
                                href="/sign-in"
                                onClick={closeMenu}
                                className="flex h-11 items-center justify-center rounded-xl border border-[#E8E6F5] text-sm font-semibold text-[#292938] transition-colors hover:bg-[#F7F6FF]"
                            >
                                Sign in
                            </Link>

                            <Link
                                href="/sign-up"
                                onClick={closeMenu}
                                className="flex h-11 items-center justify-center gap-2 rounded-xl bg-[#7865F7] text-sm font-semibold text-white transition-colors hover:bg-[#6955E8]"
                            >
                                Start free
                                <ArrowUpRight size={16} />
                            </Link>
                        </div>
                    </nav>
                </div>
            )}
        </header>
    );
}