import Link from "next/link";
import {
    ArrowUpRight,
    //   Linkedin,
    //   Twitter,
    //   Youtube,
} from "lucide-react";
import Image from "next/image";
import logo from '@/assets/images/web-logo.svg'
const footerGroups = [
    {
        title: "Product",
        links: [
            { label: "Features", href: "/features" },
            { label: "How it works", href: "#how-it-works" },
            { label: "Pricing", href: "#pricing" },
            { label: "Integrations", href: "#integrations" },
        ],
    },
    {
        title: "Company",
        links: [
            { label: "About us", href: "/about" },
            { label: "Contact", href: "mailto:hello@cirvo.com" },
            { label: "Help center", href: "#faq" },
        ],
    },
    {
        title: "Trust",
        links: [
            { label: "Security", href: "/security" },
            { label: "Privacy policy", href: "/privacy" },
            { label: "Terms of service", href: "/terms" },
        ],
    },
];

export function Footer() {
    return (
        <footer className="bg-white">
            <div className="mx-auto max-w-[1280px] pt-16 px-5  sm:px-8 lg:pt-20">
                <div className="grid grid-cols-1 gap-12 border-b border-white/10 pb-12 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr] lg:gap-10">
                    {/* Brand */}
                    <div className="max-w-[320px]">
                        <Image src={logo} alt="logo" />

                        <p className="mt-5 text-sm leading-7 text-[#A4A4B5]">
                            The virtual office that brings your team together, keeps
                            everyone connected, and makes attendance effortless.
                        </p>

                        <Link
                            href="/sign-up"
                            className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-white transition-colors hover:text-[#A99DFF]"
                        >
                            Get started
                            <ArrowUpRight size={16} />
                        </Link>
                    </div>

                    {/* Footer links */}
                    {footerGroups.map((group) => (
                        <div key={group.title}>
                            <h3 className="mb-5 text-sm font-semibold text-white">
                                {group.title}
                            </h3>

                            <ul className="space-y-4">
                                {group.links.map((link) => (
                                    <li key={link.label}>
                                        <Link
                                            href={link.href}
                                            className="text-sm text-[#A4A4B5] transition-colors hover:text-white"
                                        >
                                            {link.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                {/* Bottom footer */}
                <div className="flex flex-col gap-5 py-7 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs text-[#858596]">
                        © {new Date().getFullYear()} Cirvo. All rights reserved.
                    </p>

                    <div className="flex items-center gap-3">
                        <Link
                            href="#"
                            aria-label="LinkedIn"
                            className="flex size-9 items-center justify-center rounded-full border border-white/10 text-[#A4A4B5] transition-all hover:border-white/30 hover:text-white"
                        >
                            {/* <Linkedin size={16} /> */}
                        </Link>

                        <Link
                            href="#"
                            aria-label="Twitter"
                            className="flex size-9 items-center justify-center rounded-full border border-white/10 text-[#A4A4B5] transition-all hover:border-white/30 hover:text-white"
                        >
                            {/* <Twitter size={16} /> */}
                        </Link>

                        <Link
                            href="#"
                            aria-label="YouTube"
                            className="flex size-9 items-center justify-center rounded-full border border-white/10 text-[#A4A4B5] transition-all hover:border-white/30 hover:text-white"
                        >
                            {/* <Youtube size={16} /> */}
                        </Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}