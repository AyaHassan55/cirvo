
import { getTranslations } from "next-intl/server";
import { FAQAccordion } from "../../components/shared/faq-accordion";



interface FAQ {
    question: string;
    answer: string;
}

export async function FAQSection() {
    const t = await getTranslations("home.faq");
    const faqs = t.raw("items") as FAQ[];

    return (
        <section
            id="faq"
            className="bg-background py-14 sm:py-16 lg:py-20"
        >
            <div className="website-container">
                <h2 className="text-center text-xl font-bold leading-snug text-foreground sm:text-2xl">
                    {t("title")}
                </h2>

                <div className="mt-7">
                    <FAQAccordion items={faqs} />
                </div>
            </div>
        </section>
    );
}