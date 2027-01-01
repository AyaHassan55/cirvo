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
      className="bg-white py-14 sm:py-16 lg:py-[88px]"
    >
      <div className="website-container">
        <h2 className="text-balance text-center text-[28px] font-bold leading-[1.2] tracking-[-0.01em] text-[#202226] sm:text-[32px] sm:leading-[38px]">
          {t("title")}
        </h2>

        <div className="mt-8 sm:mt-10 lg:mt-11">
          <FAQAccordion items={faqs} />
        </div>
      </div>
    </section>
  );
}
