import { AccessLinksSection } from "@/features/website/home/components/access-links-section"
import { AttendanceSection } from "@/features/website/home/components/attendance-section"
import { CustomersSection } from "@/features/website/home/components/customers-section"
import { HeroSection } from "@/features/website/home/components/hero-section"
import { HowItWorksSection } from "@/features/website/home/components/how-it-works-section"
import { RecordingsSection } from "@/features/website/home/components/recordings-section"

interface IProps {



}

const page = ({ }: IProps) => {
  return (
    <div>
      <HeroSection />
      <CustomersSection />
      <HowItWorksSection />
      <AttendanceSection />
      <RecordingsSection />
      <AccessLinksSection />

    </div>
  )
}

export default page