
import { SignInForm } from "@/features/auth/components/sign-in-form"

interface IProps {
}

const page = ({ }: IProps) => {
    return (
        <main className="flex min-h-full w-full px-4 py-10">
            <div className="w-full ">
                <div className="mb-6 space-y-4">
                    <h1 className="text-3xl font-bold tracking-tight text-gray-950">
                        Sign in
                    </h1>

                    <p className="text-base leading-5.5 text-gray-400">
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