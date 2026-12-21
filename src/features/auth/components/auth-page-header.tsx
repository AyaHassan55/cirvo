

import { ArrowLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

interface AuthPageHeaderProps {
    title: string;
    description: string;
    backHref?: "/login" | "/register" | "/forgot-password";
    backLabel?: string;
}

export function AuthPageHeader({
    title,
    description,
    backHref,
    backLabel,
}: AuthPageHeaderProps) {
    const t = useTranslations("auth.shared");

    return (
        <header className="mb-6 space-y-3">
            {backHref && (
                <Link
                    href={backHref}
                    className="mb-5 inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
                >
                    <ArrowLeft className="size-3" />
                    <span>{backLabel ?? t("backToSignIn")}</span>
                </Link>
            )}

            <h1 className="text-3xl font-bold tracking-tight text-gray-950">
                {title}
            </h1>

            <p className="text-base leading-5.5 text-gray-400">
                {description}
            </p>
        </header>
    );
}
