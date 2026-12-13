import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface IProps {



}

const page = ({ }: IProps) => {
    return (
        <div className="flex w-full flex-col gap-3">
            <Input />
            <Button variant="gradient" size="xl" className="w-full">
                Sign In
            </Button>
            <Button variant='outline' size="xl" className='w-full text-gray-400'>reg</Button>

        </div>
    )
}

export default page