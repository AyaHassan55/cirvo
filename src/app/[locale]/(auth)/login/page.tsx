
import { AuthPageHeader } from "@/features/auth/components/auth-page-header"
import { SignInForm } from "@/features/auth/components/sign-in-form"

interface IProps {
}

const page = ({ }: IProps) => {
    return (
        <main className="flex min-h-full w-full px-4 py-10">
            <div className="w-full ">
                <AuthPageHeader title="Sign In" description="Students and companies sign in with their phone number and password." />

                <SignInForm />
            </div>
        </main>
    )
}

export default page