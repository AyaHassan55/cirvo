import { AccessLinksSection } from "@/features/website/home/components/access-links-section"
import { AttendanceSection } from "@/features/website/home/components/attendance-section"
import { CTASection } from "@/features/website/home/components/cta-section"
import { CustomersSection } from "@/features/website/home/components/customers-section"
import { FAQSection } from "@/features/website/home/components/faq-section"
import { HeroSection } from "@/features/website/home/components/hero-section"
import { HowItWorksSection } from "@/features/website/home/components/how-it-works-section"
import { PricingSection } from "@/features/website/home/components/pricing-section"
import { RecordingsSection } from "@/features/website/home/components/recordings-section"
import { ResourcesSection } from "@/features/website/home/components/resources-section"
import { RolesSection } from "@/features/website/home/components/roles-section"
import { TestimonialsSection } from "@/features/website/home/components/testimonials-section"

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
      <RolesSection />
      <PricingSection />
      <FAQSection />
      <TestimonialsSection />
      <ResourcesSection />
      <CTASection />

    </div>
  )
}

export default page