import { getTranslations } from "next-intl/server";
import { ForgotPasswordForm } from "@/features/auth/components/forgot-password-form";
import { Link } from "@/i18n/navigation";
import { AuthPageHeader } from "@/features/auth/components/auth-page-header";

interface ForgotPasswordPageProps {
}

export default async function ForgotPasswordPage({ }: ForgotPasswordPageProps) {
  const t = await getTranslations("auth.forgotPassword");

  return (
    <main className="flex min-h-full w-full px-4 py-10">
      <div className="w-full max-w-md mx-auto">
        <AuthPageHeader
          title={t("title")}
          description={t("description")}
          backHref="/login"
          backLabel={t("backToLogin")}
        />

        <ForgotPasswordForm />

        <div className="mt-6 text-center">
          <Link
            href="/login"
            className="text-sm font-medium text-primary hover:underline"
          >
            {t("backToLogin")}
          </Link>
        </div>
      </div>
    </main>
  );
}