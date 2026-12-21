import { getTranslations } from "next-intl/server";
import { RegisterForm } from "@/features/auth/components/register-form";
import { Link } from "@/i18n/navigation";
import { AuthPageHeader } from "@/features/auth/components/auth-page-header";

interface RegisterPageProps {
}

export default async function RegisterPage({ }: RegisterPageProps) {
  const t = await getTranslations("auth.register");

  return (
    <main className="flex min-h-full w-full px-4 py-10">
      <div className="w-full max-w-md mx-auto">
        <AuthPageHeader
          title={t("title")}
          description={t("description")}
          backHref="/login"
        />

        <RegisterForm
          translations={{
            companyName: t("companyName"),
            fullName: t("fullName"),
            submit: t("submit"),
          }}
        />

        <div className="mt-6 text-center">
          <Link
            href="/login"
            className="text-sm font-medium text-primary hover:underline"
          >
            {t("backToSignIn")}
          </Link>
        </div>
      </div>
    </main>
  );
}