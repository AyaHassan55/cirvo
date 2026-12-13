
import { AuthPageHeader } from "@/features/auth/components/auth-page-header"
import { ForgotPasswordForm } from "@/features/auth/components/forgot-password-form"

interface IProps {
}

const page = ({ }: IProps) => {
    return (
        <main className="flex  min-h-full w-full px-4 py-10">
            <div className="w-full ">
                <AuthPageHeader
                    title="Reset your password"
                    description="Enter the phone number on your account. We'll text you a 4-digit code."
                    backHref="/login" />

                <ForgotPasswordForm />
            </div>
        </main>
    )
}

export default page