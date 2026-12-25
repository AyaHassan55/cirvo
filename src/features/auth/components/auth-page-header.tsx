import { ArrowLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

interface AuthPageHeaderProps {
    title: string;
    description?: string;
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
        <header className="mb-8 space-y-2">
            {backHref && (
                <Link
                    href={backHref}
                    className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#75767A] transition-colors hover:text-[#2F8BFF] dark:text-[#9AA2B4] dark:hover:text-white"
                >
                    <ArrowLeft className="size-3" />
                    <span>{backLabel ?? t("backToSignIn")}</span>
                </Link>
            )}

            <h1 className="text-[32px] font-bold leading-tight tracking-tight text-[#101114] dark:text-white">
                {title}
            </h1>

            {description && (
                <p className="max-w-[420px] text-sm leading-5 text-[#75767A] dark:text-[#9AA2B4]">
                    {description}
                </p>
            )}
        </header>
    );
}
