import { AuthPageHeader } from "@/features/auth/components/auth-page-header"
import { SignUpForm } from "@/features/auth/components/sign-up-form"

interface IProps {



}

const page = ({ }: IProps) => {
  return (
    <main className="flex min-h-screen w-full  px-6 py-4">
      <div className="w-full ">
        <AuthPageHeader
          title="Register your company"
          description="Send a request. Once an admin approves it, you can sign in and create accounts for your students."
          backHref="/sign-in"
        />

        <SignUpForm />
      </div>
    </main>
  )
}

export default page