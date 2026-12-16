
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import officeImage from "@/assets/images/animate-img.svg";

export async function FeaturesHeroSection() {
    const t = await getTranslations("features.hero");

    return (
        <section className="relative isolate overflow-hidden bg-[linear-gradient(110deg,#FFFFFF_0%,#F5F5FC_48%,#DCE9FF_100%)] px-4 pt-10 sm:pt-14 lg:pt-16">
            <div className="website-container flex flex-col items-center text-center">
                {/* Badge */}
                <span className="rounded-full bg-primary-100 px-4 py-1.5 text-10 font-medium text-primary-500">
                    {t("badge")}
                </span>

                {/* Heading */}
                <h1 className="mt-3 max-w-212.5 text-[28px] font-bold  tracking-[-0.8px] text-gray-950 sm:text-4xl lg:text-[44px]">
                    {t("title")}
                </h1>

                {/* Description */}
                <p className="mt-3 max-w-125 text-[11px]  text-[#65708F] sm:text-sm">
                    {t("description")}
                </p>

                {/* Hero Illustration */}
                <div className="relative mt-6 w-full max-w-175 overflow-hidden rounded-t-[14px]  sm:mt-8">
                    <Image
                        src={officeImage}
                        alt={t("imageAlt")}
                        priority
                        className="block  w-full object-contain"
                    />
                </div>
            </div>
        </section>
    );
}
