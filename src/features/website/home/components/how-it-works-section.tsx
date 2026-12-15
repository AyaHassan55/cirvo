import { SectionHeading } from "@/components/shared/section-heading";
import { StepCard } from "@/components/shared/step-card";
import { getTranslations } from "next-intl/server";


interface Step {
    title: string;
    description: string;
}

export async function HowItWorksSection() {
    const t = await getTranslations("home.howItWorks");

    const steps = t.raw("steps") as Step[];

    return (
        <section
            id="how-it-works"
            className="bg-background py-16 sm:py-20 lg:py-24"
        >
            <div className="website-container">
                <SectionHeading
                    title={t("title")}
                    description={t("description")}
                />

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