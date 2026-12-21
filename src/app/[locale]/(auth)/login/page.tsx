import { getTranslations } from "next-intl/server";
import { LoginForm } from "@/features/auth/components/login-form";
import { Link } from "@/i18n/navigation";
import { AuthPageHeader } from "@/features/auth/components/auth-page-header";
import { authSecondaryButtonClass } from "@/features/auth/components/auth-styles";

interface LoginPageProps {
}

export default async function LoginPage({ }: LoginPageProps) {
  const t = await getTranslations("auth.login");

  return (
    <main className="w-full">
      <div className="w-full max-w-[640px]">
        <AuthPageHeader title={t("title")} description={t("description")} />

        <LoginForm />

        <div className="mt-8 flex items-center gap-4">
          <span className="h-px flex-1 bg-[#E1E1E5] dark:bg-[#2A3350]" />
          <span className="text-xs text-[#9A9AA0] dark:text-[#7C849A]">
            {t("or")}
          </span>
          <span className="h-px flex-1 bg-[#E1E1E5] dark:bg-[#2A3350]" />
        </div>

        <Link href="/register" className={authSecondaryButtonClass}>
          {t("registerCompany")}
        </Link>

        <p className="mx-auto mt-6 max-w-[520px] text-center text-xs leading-5 text-[#9A9AA0] dark:text-[#7C849A]">
          {t("registerNote")}
        </p>
      </div>
    </main>
  );
}
