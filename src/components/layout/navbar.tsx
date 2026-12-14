"use client";

import Link from "next/link";
import { useState } from "react";
import {
    ArrowUpRight,
    Menu,
    X,
} from "lucide-react";
import logo from '@/assets/images/web-logo.svg'
import Image from "next/image";
const navLinks = [
    { label: "Home", href: "/" },
    { label: "Features", href: "#features" },
    { label: "About", href: "#about" },
    { label: "Pricing", href: "#pricing" },
    { label: "Security", href: "#security" },
    { label: "Help", href: "#faq" },
];

export function Navbar() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const closeMenu = () => setIsMenuOpen(false);

    return (
        <header className="sticky top-0 z-50 w-full  bg-white/90 backdrop-blur-xl">
            <div className="mx-auto flex h-[76px] max-w-[1280px] items-center justify-between px-5 sm:px-2 ">
                {/* Logo */}
                <Image src={logo} alt="logo" />

                {/* Desktop navigation */}
                <nav
                    aria-label="Main navigation"
                    className="hidden items-center gap-8 lg:flex"
                >
                    {navLinks.map((link) => (
                        <Link
                            key={link.label}
                            href={link.href}
                            className="text-sm font-medium text-text-active-gradient transition-colors hover:text-[#7865F7]"
                        >
                            {link.label}
                        </Link>
                    ))}
                </nav>

                {/* Desktop actions */}
                <div className="hidden items-center gap-5 lg:flex">
                    <Link
                        href="/sign-in"
                        className="text-sm font-semibold text-[#292938] transition-colors hover:text-[#7865F7]"
                    >
                        Sign in
                    </Link>

                    <Link
                        href="/sign-up"
                        className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#7865F7] px-5 text-sm font-semibold text-white shadow-[0_5px_15px_rgba(120,101,247,0.2)] transition-all hover:-translate-y-0.5 hover:bg-[#6955E8] hover:shadow-[0_8px_20px_rgba(120,101,247,0.28)]"
                    >
                        Start free
                        <ArrowUpRight size={16} />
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