
import { getTranslations } from "next-intl/server";
import { AuthPageHeader } from "@/features/auth/components/auth-page-header"
import { ResetPasswordForm } from "@/features/auth/components/reset-password-form"

const page = async () => {
    const t = await getTranslations("auth.resetPassword");

    return (
        <main className="flex  min-h-full w-full px-4 py-10">
            <div className="w-full ">
                <AuthPageHeader
                    title={t("title")}
                    description={t("description")}
                    backHref="/forgot-password"
                    backLabel={t("backToForgotPassword")} />

                <ResetPasswordForm />
            </div>
        </main>
    )
}

export default page