"use client";

import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import logo from "@/assets/images/web-logo.svg";

const footerGroups = [
    {
        title: "product",
        links: [
            { label: "features", href: "/features" },
            { label: "howItWorks", href: "#how-it-works" },
            { label: "pricing", href: "#pricing" },
            // "integrations" - destination page not yet available
        ],
    },
    {
        title: "company",
        links: [
            { label: "aboutUs", href: "/about" },
            { label: "contact", href: "/contact" },
            { label: "helpCenter", href: "/help" },
        ],
    },
    {
        title: "trust",
        links: [
            { label: "security", href: "/security" },
            // "privacyPolicy" - destination page not yet available
            // "termsOfService" - destination page not yet available
        ],
    },
];

export async function Footer() {
    const t = await getTranslations("footer");

    return (
        <footer className="bg-white">
            <div className="website-container pt-16">
                <div className="grid grid-cols-1 items-start gap-12 border-b border-gray-200 pb-12 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr] lg:gap-10">

                    {/* Brand */}
                    <div className="flex max-w-[320px] flex-col items-start ">
                        <Image
                            src={logo}
                            alt="Cirvo"
                            width={120}
                            height={40}
                            className="h-auto w-[120px] object-contain dark:brightness-0 dark:invert"
                        />

                        <p className="mt-5 text-sm leading-7 text-text-muted">
                            {t("description")}
                        </p>
                    </div>

                    {/* Footer links */}
                    {footerGroups.map((group) => (
                        <div key={group.title}>
                            <h3 className="mb-5 text-sm font-semibold text-gray-900">
                                {t(`groups.${group.title}`)}
                            </h3>

                            <ul className="space-y-4">
                                {group.links.map((link) => (
                                    <li key={link.label}>
                                        {link.href.startsWith("mailto:") ? (
                                            <a
                                                href={link.href}
                                                className="text-sm text-text-muted transition-colors hover:text-gray-900"
                                            >
                                                {t(`links.${link.label}`)}
                                            </a>
                                        ) : (
                                            <Link
                                                href={link.href}
                                                className="text-sm text-text-muted transition-colors hover:text-gray-900"
                                            >
                                                {t(`links.${link.label}`)}
                                            </Link>
                                        )}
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