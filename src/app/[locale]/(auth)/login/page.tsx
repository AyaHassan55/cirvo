import { getTranslations } from "next-intl/server";
import { LoginForm } from "@/features/auth/components/login-form";
import { Link } from "@/i18n/navigation";
import { AuthPageHeader } from "@/features/auth/components/auth-page-header";

interface LoginPageProps {
}

export default async function LoginPage({ }: LoginPageProps) {
  const t = await getTranslations("auth.login");

  return (
    <main className="flex min-h-full w-full px-4 py-10">
      <div className="w-full max-w-md mx-auto">
        <AuthPageHeader
          title={t("title")}
          description={t("description")}
          backHref="/register"
          backLabel={t("createAccount")}
        />

        <LoginForm />

        <div className="mt-6 text-center">
          <Link
            href="/register"
            className="text-sm font-medium text-primary hover:underline"
          >
            {t("register")}
          </Link>
        </div>
      </div>
    </main>
  );
}