import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { StepCard } from "@/components/shared/step-card";

interface HowItWorksContent {
  title: string;
  description: string;
  steps: { title: string; description: string }[];
}

export async function HowItWorksSection() {
  const t = await getTranslations("home.howItWorks");

  const title = t("title");
  const description = t("description");
  const steps = t.raw("steps") as { title: string; description: string }[];

  return (
    <section
      id="how-it-works"
      className="bg-background py-16 sm:py-20 lg:py-24"
    >
      <div className="website-container">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-bold leading-snug text-foreground sm:text-[28px]">
            {title}
          </h2>

          <p className="mt-3 text-sm leading-6 text-text-muted sm:text-base">
            {description}
          </p>
        </div>

        <div className="mt-9 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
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