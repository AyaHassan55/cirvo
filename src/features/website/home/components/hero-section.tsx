
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import heroImg from '@/assets/images/office-render.svg'
import heroImmg from '@/assets/images/animate-img.svg'
export async function HeroSection() {
    const t = await getTranslations("home.hero");

    return (
        <section className="relative isolate overflow-hidden bg-gray-50">
            {/* Background Decorations */}



            <div className="mx-auto grid min-h-162.5 max-w-7xl grid-cols-1 items-center gap-12 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:gap-8 lg:px-10 lg:py-20">

                {/* Content */}
                <div className="hero-content-enter mx-auto w-full max-w-145 text-center lg:mx-0 lg:text-start">


                    <h1 className="text-4xl font-bold leading-tight tracking-tight text-gray-950 sm:text-5xl lg:text-56">
                        {t("title")}
                    </h1>

                    <p className="mx-auto mt-6 max-w-125 text-base leading-8 text-text-muted sm:text-lg lg:mx-0">
                        {t("description")}
                    </p>

                    {/* Actions */}
                    <div className="hero-actions-enter mt-9 flex flex-col items-center gap-4 sm:flex-row sm:justify-center lg:justify-start">
                        <Link
                            href="#pricing"
                            className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-[linear-gradient(90deg,#7E68FF_0%,#1AA5D3_49.52%,#2F8BFF_100%)] px-4 py-2 text-base font-semibold text-white shadow-lg shadow-primary-500/20 transition hover:-translate-y-0.5 hover:bg-primary-600 sm:w-auto"
                        >
                            {t("primaryCta")}
                        </Link>

                        <Link
                            href="#how-it-works"
                            className="inline-flex h-12 w-full items-center justify-center rounded-xl border border-gray-300 bg-white px-7 text-base font-semibold text-text-muted transition hover:border-primary-300 hover:bg-primary-25 sm:w-auto"
                        >
                            {t("secondaryCta")}
                        </Link>
                    </div>


                </div>

                {/* Visual */}
                <div className=" relative mx-auto w-full max-w-[620px]">
                    {/* Soft glow */}
                    {/* <div className="hero-glow absolute left-1/2 top-1/2 -z-10 h-[65%] w-[65%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary-300/20 blur-[90px]" /> */}

                    <div className="hero-float">
                        <Image
                            src={heroImmg}
                            alt={t("imageAlt")}
                            width={1200}
                            height={1000}
                            priority
                            sizes="(max-width: 1024px) 100vw, 50vw"
                            className="h-auto w-full rounded-24 object-contain"
                        />

                    </div>
                </div>
            </div>
        </section>
    );
}
