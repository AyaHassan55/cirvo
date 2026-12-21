
"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import {
    ArrowUpRight,
    Menu,
    Moon,
    Sun,
    X,
} from "lucide-react";
import logo from "@/assets/images/web-logo.svg";
import Image from "next/image";
import { Button } from "../ui/button";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { useTheme } from "next-themes";

const navLinks = [
    { label: "home", href: "/" },
    { label: "features", href: "/features" },
    { label: "about", href: "/about" },
    { label: "pricing", href: "/pricing" },
    { label: "security", href: "/security" },
    { label: "help", href: "/help" },
];

export function Navbar() {
    const t = useTranslations("navbar");

    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const pathname = usePathname();
    const locale = useLocale();
    const router = useRouter();

    const [isPending, startTransition] = useTransition();

    const closeMenu = () => setIsMenuOpen(false);

    const toggleLanguage = () => {
        const nextLocale = locale === "en" ? "ar" : "en";

        startTransition(() => {
            router.replace(pathname, {
                locale: nextLocale,
            });
        });
    };

    // ====== dark mode ==========
    const { resolvedTheme, setTheme } = useTheme();

    const isDark = resolvedTheme === "dark";

    const toggleTheme = () => {
        setTheme(isDark ? "light" : "dark");
    };
    return (
        <header className="sticky top-0 z-50 w-full bg-white dark:border-b dark:border-[#263147]">
            <div className="website-container flex h-19 items-center justify-between">
                {/* Logo */}
                <Image src={logo} alt="Cirvo" className="dark:brightness-0 dark:invert" />

                {/* Desktop navigation */}
                <nav
                    aria-label={t("mainNavigation")}
                    className="hidden items-center gap-8 lg:flex"
                >
                    {navLinks.map((link) => {
                        const isActive = pathname === link.href;

                        return (
                            <Link
                                key={link.label}
                                href={link.href}
                                className={`text-sm font-medium leading-6 transition-colors ${isActive
                                    ? "text-active-gradient"
                                    : "text-gray-400 hover:text-active-gradient"
                                    }`}
                            >
                                {t(`links.${link.label}`)}
                            </Link>
                        );
                    })}
                </nav>

                {/* Desktop actions */}
                <div className="hidden items-center gap-5 lg:flex">
                    <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={toggleLanguage}
                        disabled={isPending}
                        aria-label={t("switchLanguage")}
                        className="h-10 w-10 radius-12 cursor-pointer border border-[#DDE3F2] bg-gray-50 text-lg font-medium text-[#25252B] shadow-none hover:bg-[#EDEDF2] dark:border-[#263147] dark:bg-[#1A2233] dark:text-white dark:hover:bg-[#222C40]"
                    >
                        {locale === "en" ? "ع" : "EN"}
                    </Button>

                    <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={toggleTheme}
                        aria-label={t("toggleTheme")}
                        className="h-10 w-10 radius-12 border border-[#DCE3F2] bg-gray-50 text-[#17172F] shadow-none transition-colors hover:bg-[#EDEDF2] dark:border-[#263147] dark:bg-[#1A2233] dark:text-white dark:hover:bg-[#222C40]"
                    >
                        <Moon className="h-4.5 w-4.5 dark:hidden" />
                        <Sun className="hidden h-4.5 w-4.5 dark:block" />
                    </Button>

                    <Link
                        href="/sign-in"
                        className="inline-flex h-12 items-center justify-center rounded-8 border border-gray-300 bg-white px-4 py-2 text-lg font-medium leading-7 text-[#626D91] transition-colors hover:text-active-gradient dark:text-gray-300"
                    >
                        {t("signIn")}
                    </Link>

                    <Link
                        href="/sign-up"
                        className="inline-flex h-12 items-center justify-center rounded-8 bg-primary-gradient px-4 py-2 text-lg font-medium leading-7 text-white transition-all hover:brightness-105 active:scale-[0.98]"
                    >
                        {t("startFree")}
                    </Link>
                </div>

                {/* Mobile menu button */}
                <button
                    type="button"
                    aria-label={isMenuOpen ? t("closeMenu") : t("openMenu")}
                    aria-expanded={isMenuOpen}
                    aria-controls="mobile-navigation"
                    onClick={() => setIsMenuOpen((prev) => !prev)}
                    className="flex size-10 items-center justify-center rounded-xl border border-[#EAEAF0] text-[#292938] transition-colors hover:bg-[#F7F6FF] dark:border-[#263147] dark:text-white dark:hover:bg-[#1A2233] lg:hidden"
                >
                    {isMenuOpen ? <X size={21} /> : <Menu size={21} />}
                </button>
            </div>

            {/* Mobile navigation */}
            {isMenuOpen && (
                <div
                    id="mobile-navigation"
                    className="border-t border-[#EAEAF0] bg-white px-5 py-5 shadow-lg dark:border-[#263147] lg:hidden"
                >
                    <nav
                        aria-label={t("mainNavigation")}
                        className="mx-auto flex max-w-[1280px] flex-col"
                    >
                        {navLinks.map((link) => (
                            <Link
                                key={link.label}
                                href={link.href}
                                onClick={closeMenu}
                                className={`border-b border-[#F0F0F4] py-3.5 text-sm font-medium transition-colors dark:border-[#263147] ${pathname === link.href
                                    ? "text-[#7865F7] dark:text-primary-300"
                                    : "text-[#555566] hover:text-[#7865F7] dark:text-gray-300 dark:hover:text-primary-300"
                                    }`}
                            >
                                {t(`links.${link.label}`)}
                            </Link>
                        ))}

                        <div className="mt-5 flex flex-col gap-3">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => {
                                    closeMenu();
                                    toggleLanguage();
                                }}
                                disabled={isPending}
                                className="h-11"
                            >
                                {t("switchLanguage")}
                            </Button>

                            <Link
                                href="/sign-in"
                                onClick={closeMenu}
                                className="flex h-11 items-center justify-center rounded-xl border border-[#E8E6F5] text-sm font-semibold text-[#292938] transition-colors hover:bg-[#F7F6FF] dark:border-[#263147] dark:text-white dark:hover:bg-[#1A2233]"
                            >
                                {t("signIn")}
                            </Link>

                            <Link
                                href="/sign-up"
                                onClick={closeMenu}
                                className="flex h-11 items-center justify-center gap-2 rounded-xl bg-[#7865F7] text-sm font-semibold text-white transition-colors hover:bg-[#6955E8]"
                            >
                                {t("startFree")}
                                <ArrowUpRight size={16} />
                            </Link>
                        </div>
                    </nav>
                </div>
            )}
        </header>
    );
}
