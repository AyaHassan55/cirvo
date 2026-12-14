
"use client";

import Image from "next/image";
import { useState, useTransition } from "react";
import {
    ArrowUpRight,
    Menu,
    Moon,
    X,
} from "lucide-react";
import { useLocale } from "next-intl";

import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import logo from "@/assets/images/web-logo.svg";

const navLinks = [
    { label: "Home", href: "/" },
    { label: "Features", href: "/features" },
    { label: "About", href: "/about" },
    { label: "Pricing", href: "/pricing" },
    { label: "Security", href: "/security" },
    { label: "Help", href: "/faq" },
] as const;

export function Navbar() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isPending, startTransition] = useTransition();

    const locale = useLocale();
    const pathname = usePathname();
    const router = useRouter();

    const isArabic = locale === "ar";

    const closeMenu = () => setIsMenuOpen(false);

    const toggleLanguage = () => {
        const nextLocale = isArabic ? "en" : "ar";

        closeMenu();

        startTransition(() => {
            router.replace(pathname, {
                locale: nextLocale,
            });
        });
    };

    const renderLanguageButton = (mobile = false) => (
        <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={toggleLanguage}
            disabled={isPending}
            aria-label={isArabic ? "Switch to English" : "Switch to Arabic"}
            className={`shrink-0 rounded-xl border border-[#DDE3F2] bg-[#F7F7F8] font-medium text-[#25252B] shadow-none hover:bg-[#EDEDF2] ${mobile ? "size-11 text-base" : "size-12 text-xl"
                }`}
        >
            {isArabic ? "EN" : "ع"}
        </Button>
    );

    const renderThemeButton = (mobile = false) => (
        <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Toggle theme"
            className={`shrink-0 rounded-xl border border-[#DDE3F2] bg-[#F7F7F8] text-[#17172F] shadow-none hover:bg-[#EDEDF2] ${mobile ? "size-11" : "size-12"
                }`}
        >
            <Moon className={mobile ? "size-5" : "size-6"} />
        </Button>
    );

    return (
        <header className="sticky top-0 z-50 w-full border-b border-gray-100 bg-white/95 backdrop-blur-xl">
            <div className="mx-auto flex min-h-[76px] max-w-[1440px] items-center justify-between gap-5 px-4 sm:px-6 lg:px-8 xl:px-10">

                {/* Logo */}
                <Link
                    href="/"
                    aria-label="Cirvo home"
                    onClick={closeMenu}
                    className="shrink-0"
                >
                    <Image
                        src={logo}
                        alt="Cirvo"
                        priority
                        className="h-auto w-[105px] sm:w-[120px]"
                    />
                </Link>

                {/* Desktop Navigation */}
                <nav
                    aria-label="Main navigation"
                    className="hidden items-center justify-center gap-5 xl:flex 2xl:gap-8"
                >
                    {navLinks.map((link) => {
                        const isActive = pathname === link.href;

                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                aria-current={isActive ? "page" : undefined}
                                className={`whitespace-nowrap text-sm font-medium leading-6 transition-colors ${isActive
                                        ? "text-active-gradient"
                                        : "text-gray-400 hover:text-active-gradient"
                                    }`}
                            >
                                {link.label}
                            </Link>
                        );
                    })}
                </nav>

                {/* Desktop Actions */}
                <div className="hidden shrink-0 items-center gap-3 xl:flex 2xl:gap-5">
                    {renderLanguageButton()}
                    {renderThemeButton()}

                    <Link
                        href="/sign-in"
                        className="inline-flex h-12 items-center justify-center whitespace-nowrap rounded-xl border border-gray-300 bg-white px-5 text-base font-medium text-[#626D91] transition-colors hover:border-[#7865F7] hover:text-[#7865F7] 2xl:px-7 2xl:text-lg"
                    >
                        Sign in
                    </Link>

                    <Link
                        href="/sign-up"
                        className="inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[linear-gradient(90deg,#7E68FF_0%,#1AA5D3_49.52%,#2F8BFF_100%)] px-5 text-base font-medium text-white transition-all hover:brightness-105 active:scale-[0.98] 2xl:px-7 2xl:text-lg"
                    >
                        Start free
                        <ArrowUpRight size={18} />
                    </Link>
                </div>

                {/* Mobile / Tablet Menu Button */}
                <button
                    type="button"
                    aria-label={isMenuOpen ? "Close menu" : "Open menu"}
                    aria-expanded={isMenuOpen}
                    aria-controls="mobile-navigation"
                    onClick={() => setIsMenuOpen((prev) => !prev)}
                    className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-[#EAEAF0] text-[#292938] transition-colors hover:bg-[#F7F6FF] xl:hidden"
                >
                    {isMenuOpen ? <X size={22} /> : <Menu size={22} />}
                </button>
            </div>

            {/* Mobile / Tablet Navigation */}
            {isMenuOpen && (
                <div
                    id="mobile-navigation"
                    className="border-t border-gray-100 bg-white px-4 py-5 shadow-lg sm:px-6 xl:hidden"
                >
                    <nav
                        aria-label="Mobile navigation"
                        className="mx-auto flex max-w-[1440px] flex-col"
                    >
                        {/* Navigation links */}
                        {navLinks.map((link) => {
                            const isActive = pathname === link.href;

                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    onClick={closeMenu}
                                    aria-current={isActive ? "page" : undefined}
                                    className={`border-b border-[#F0F0F4] py-3.5 text-sm font-medium transition-colors ${isActive
                                            ? "text-active-gradient"
                                            : "text-[#555566] hover:text-[#7865F7]"
                                        }`}
                                >
                                    {link.label}
                                </Link>
                            );
                        })}

                        {/* Mobile actions */}
                        <div className="mt-5 flex flex-col gap-4">
                            <div className="flex items-center gap-3">
                                {renderLanguageButton(true)}
                                {renderThemeButton(true)}
                            </div>

                            <Link
                                href="/sign-in"
                                onClick={closeMenu}
                                className="flex h-12 items-center justify-center rounded-xl border border-[#E8E6F5] text-sm font-semibold text-[#292938] transition-colors hover:bg-[#F7F6FF]"
                            >
                                Sign in
                            </Link>

                            <Link
                                href="/sign-up"
                                onClick={closeMenu}
                                className="flex h-12 items-center justify-center gap-2 rounded-xl bg-[linear-gradient(90deg,#7E68FF_0%,#1AA5D3_49.52%,#2F8BFF_100%)] text-sm font-semibold text-white transition-all hover:brightness-105"
                            >
                                Start free
                                <ArrowUpRight size={17} />
                            </Link>
                        </div>
                    </nav>
                </div>
            )}
        </header>
    );
}
