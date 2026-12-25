import { getTranslations } from "next-intl/server";
import { ForgotPasswordForm } from "@/features/auth/components/forgot-password-form";
import { Link } from "@/i18n/navigation";
import { AuthPageHeader } from "@/features/auth/components/auth-page-header";
import { authSecondaryButtonClass } from "@/features/auth/components/auth-styles";

interface ForgotPasswordPageProps {
}

export default async function ForgotPasswordPage({ }: ForgotPasswordPageProps) {
  const t = await getTranslations("auth.forgotPassword");

  return (
    <main className="w-full">
      <div className="w-full max-w-[640px]">
        <AuthPageHeader
          title={t("title")}
          description={t("description")}
          backHref="/login"
          backLabel={t("backToLogin")}
        />

        <ForgotPasswordForm />

        <Link href="/login" className={authSecondaryButtonClass}>
          {t("backToLogin")}
        </Link>
      </div>
    </main>
  );
}
