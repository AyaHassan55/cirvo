import { getTranslations } from "next-intl/server";
import { ResetPasswordConfirmForm } from "@/features/auth/components/reset-password-confirm-form";
import { Link } from "@/i18n/navigation";
import { AuthPageHeader } from "@/features/auth/components/auth-page-header";
import { authSecondaryButtonClass } from "@/features/auth/components/auth-styles";

export default async function ResetPasswordConfirmPage() {
  const t = await getTranslations("auth.resetPasswordConfirm");
  const common = await getTranslations("common");

  return (
    <main className="w-full">
      <div className="w-full max-w-[640px]">
        <AuthPageHeader title={t("title")} />

        <ResetPasswordConfirmForm />

        <div className="mt-8 flex items-center gap-4">
          <span className="h-px flex-1 bg-[#E1E1E5] dark:bg-[#2A3350]" />
          <span className="text-xs text-[#9A9AA0] dark:text-[#7C849A]">
            {common("or")}
          </span>
          <span className="h-px flex-1 bg-[#E1E1E5] dark:bg-[#2A3350]" />
        </div>

        <Link href="/login" className={authSecondaryButtonClass}>
          {t("backToLogin")}
        </Link>
      </div>
    </main>
  );
}
