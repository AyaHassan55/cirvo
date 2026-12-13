
import { SignInForm } from "@/features/auth/components/sign-in-form"

interface IProps {
}

const page = ({ }: IProps) => {
    return (
        <main className="flex min-h-full w-full items-center justify-center px-6 py-10">
            <div className="w-full max-w-[377px]">
                <div className="mb-6 space-y-3">
                    <h1 className="text-2xl font-bold tracking-tight text-gray-900">
                        Sign in
                    </h1>

                    <p className="text-sm leading-5 text-gray-500">
                        Students and companies sign in with their phone number and
                        password.
                    </p>
                </div>

                <SignInForm />
            </div>
        </main>
    )
}

export default page