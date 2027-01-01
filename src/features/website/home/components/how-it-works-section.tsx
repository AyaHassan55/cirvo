import { getTranslations } from "next-intl/server";
import { StepCard } from "@/components/shared/step-card";

export async function HowItWorksSection() {
  const t = await getTranslations("home.howItWorks");

  const title = t("title");
  const description = t("description");
  const steps = t.raw("steps") as { title: string; description: string }[];

  return (
    <section
      id="how-it-works"
      className="bg-white py-14 sm:py-16 lg:py-[88px]"
    >
      <div className="website-container">
        <div className="mx-auto max-w-[800px] text-center">
          <h2 className="text-balance text-[28px] font-bold leading-[1.2] tracking-[-0.01em] text-[#202226] sm:text-[32px] sm:leading-[38px]">
            {title}
          </h2>

          <p className="mx-auto mt-4 max-w-[800px] text-[16px] font-medium leading-[26px] text-[#5E678A] sm:text-[18px] sm:leading-[28px]">
            {description}
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:mt-10 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <StepCard
              key={step.title}
              number={index + 1}
              title={step.title}
              description={step.description}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
