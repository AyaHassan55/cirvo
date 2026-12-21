import { getTranslations } from "next-intl/server";
import { ResetPasswordOtpForm } from "@/features/auth/components/reset-password-otp-form";
import { Link } from "@/i18n/navigation";

interface ResetPasswordOtpPageProps {
}

export default async function ResetPasswordOtpPage({ }: ResetPasswordOtpPageProps) {
  const t = await getTranslations("auth.resetPasswordOtp");

  return (
    <main className="flex min-h-full w-full px-4 py-10">
      <div className="w-full max-w-md mx-auto">
        <h1 className="text-3xl font-bold tracking-tight text-gray-950 mb-4">
          {t("title")}
        </h1>

        <ResetPasswordOtpForm />

        <div className="mt-6 text-center">
          <Link
            href="/forgot-password"
            className="text-sm font-medium text-primary hover:underline"
          >
            {t("requestNewCode")}
          </Link>
        </div>
      </div>
    </main>
  );
}