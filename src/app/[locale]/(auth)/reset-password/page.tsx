
import { AuthPageHeader } from "@/features/auth/components/auth-page-header"
import { ResetPasswordForm } from "@/features/auth/components/reset-password-form"

interface IProps {
}

const page = ({ }: IProps) => {
    return (
        <main className="flex  min-h-full w-full px-4 py-10">
            <div className="w-full ">
                <AuthPageHeader
                    title="Reset your password"
                    description="Enter the phone number on your account. We'll text you a 4-digit code."
                    backHref="/forgot-password" />

                <ResetPasswordForm />
            </div>
        </main>
    )
}

export default page