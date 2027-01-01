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
      className="overflow-hidden bg-[#F2F2F3] py-14 sm:py-16 lg:pb-[75px] lg:pt-[69px]"
    >
      <div className="website-container">
        <div className="text-center">
          <h2 className="text-balance text-[28px] font-bold leading-[1.2] tracking-[-0.01em] text-[#202226] sm:text-[32px] sm:leading-[38px]">
            {t("title")}
          </h2>

          <p className="mx-auto mt-3 text-[16px] font-medium leading-[26px] text-[#5E678A] sm:text-[18px] sm:leading-[28px]">
            {t("description")}
          </p>
        </div>

        <div className="relative mt-10 lg:mt-12">
          <svg
            aria-hidden="true"
            viewBox="0 0 1298 304"
            fill="none"
            preserveAspectRatio="none"
            className="pointer-events-none absolute -left-[9px] -top-[6px] z-0 hidden h-[304px] w-[calc(100%+18px)] lg:block"
          >
            <defs>
              <linearGradient
                id="testimonial-frame-gradient"
                x1="0"
                y1="0"
                x2="1298"
                y2="304"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#7E68FF" />
                <stop offset="0.5" stopColor="#2F8BFF" />
                <stop offset="1" stopColor="#1AA5D3" />
              </linearGradient>
            </defs>
            <path
              d="M0 37V273Q0 297 24 297H415Q439 297 439 273V24Q439 0 463 0H844Q868 0 868 24V273Q868 297 892 297H1274Q1298 297 1298 273V0"
              stroke="url(#testimonial-frame-gradient)"
              strokeWidth="14"
              strokeLinecap="butt"
              strokeLinejoin="round"
            />
          </svg>

          <div className="relative z-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {testimonials.slice(0, 3).map((testimonial, index) => (
              <TestimonialCard
                key={testimonial.name}
                {...testimonial}
                roleColor={index === 2 ? "#838996" : undefined}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
