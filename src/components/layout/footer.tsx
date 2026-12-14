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
            { label: "Help center", href: "/faq" },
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
            <div className="website-container pt-16">
                <div className="grid grid-cols-1 items-start gap-12 border-b border-gray-200 pb-12 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr] lg:gap-10">
                    {/* Brand */}
                    <div className="max-w-[320px]  flex flex-col items-start pt-8 ">
                        <Image src={logo} alt="logo" />

                        <p className="mt-5 text-sm leading-7 text-text-muted">
                            A virtual office with attendance you can trust.
                        </p>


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
                                            className="text-sm text-text-muted "
                                        >
                                            {link.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

            </div>
        </footer>
    );
}