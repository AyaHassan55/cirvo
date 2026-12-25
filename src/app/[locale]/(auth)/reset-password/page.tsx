import { getTranslations } from "next-intl/server";
import { AuthPageHeader } from "@/features/auth/components/auth-page-header";
import { ResetPasswordForm } from "@/features/auth/components/reset-password-form";

const ResetPasswordPage = async () => {
  const t = await getTranslations("auth.resetPassword");

  return (
    <main className="w-full">
      <div className="w-full max-w-[640px]">
        <AuthPageHeader
          title={t("title")}
          description={t("description")}
          backHref="/forgot-password"
          backLabel={t("backToForgotPassword")}
        />

        <ResetPasswordForm />
      </div>
    </main>
  );
};

export default ResetPasswordPage;
