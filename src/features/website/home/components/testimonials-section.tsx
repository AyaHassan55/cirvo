
import { getTranslations } from "next-intl/server";
import { TestimonialCard } from "../../components/shared/testimonial-card";

interface Testimonial {
    quote: string;
    name: string;
    role: string;
    initials: string;
    avatarColor: string;
}

export async function TestimonialsSection() {
    const t = await getTranslations("home.testimonials");
    const testimonials = t.raw("items") as Testimonial[];

    return (
        <section
            id="testimonials"
            className="overflow-hidden bg-[#F3F3F5] py-8 sm:py-10"
        >
            <div className="website-container">
                <div className=" text-center">
                    <h2 className="text-xl font-bold leading-snug text-[#24252A]">
                        {t("title")}
                    </h2>

                    <p className="mt-2 text-[13px] leading-5 text-[#65708F]">
                        {t("description")}
                    </p>
                </div>

                <div className="mt-6 website-container pb-2">
                    <div className="relative  pt-1.75">
                        {/* Left L-shaped frame */}
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -left-1 top-5.5 -bottom-2 z-0 w-[34.7%] rounded-bl-[17px] rounded-br-[17px] border-b-[7px] border-l-[7px] border-[#5D78FF]"
                        />


                        {/* Center complete frame */}
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute left-[33.3%] right-[33.3%] top-0 -bottom-1.5 z-0 rounded-[17px] border-[7px]  border-b-transparent border-[#5D78FF]"
                        />

                        {/* Right open-left frame */}
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -right-1 top-0 -bottom-1.5 z-0 w-[34%] rounded-br-[17px] rounded-bl-[17px] border-r-[7px] border-b-[7px] border-[#2998E5]"
                        />


                        <div className="relative z-10 grid grid-cols-3 gap-4 px-2">
                            {testimonials.slice(0, 3).map((testimonial, index) => (
                                <TestimonialCard
                                    key={testimonial.name}
                                    {...testimonial}
                                    featured={index === 1}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
