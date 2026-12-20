import Image from "next/image";
import { getTranslations } from "next-intl/server";
import officeRender from "@/assets/images/office-render.svg";

export async function AboutStorySection() {
    const t = await getTranslations("about.story");
    const paragraphs = t.raw("paragraphs") as string[];

    return (
        <section className="bg-white py-16 lg:py-[88px]">
            <div className="website-container">
                <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,588fr)_minmax(0,620fr)] lg:gap-[72px]">
                    <div className="max-w-[588px]">
                        <h2 className="text-[28px] font-bold leading-[1.2] text-[#202226] sm:text-[32px] sm:leading-[38px]">
                            {t("title")}
                        </h2>

                        <div className="mt-5 space-y-5">
                            {paragraphs.map((paragraph) => (
                                <p
                                    key={paragraph}
                                    className="text-base font-medium leading-7 text-[#5e678a] sm:text-lg sm:leading-7"
                                >
                                    {paragraph}
                                </p>
                            ))}
                        </div>
                    </div>

                    <div className="relative mx-auto w-full max-w-[620px]">
                        <div className="relative aspect-[620/500] overflow-hidden rounded-[28px] border border-[#dde3f2] bg-[#0e1530] shadow-[0_24px_60px_-20px_rgba(41,33,102,0.28)]">
                            <Image
                                src={officeRender}
                                alt={t("imageAlt")}
                                fill
                                sizes="(max-width: 1024px) 100vw, 620px"
                                className="object-cover"
                            />

                            {/* Live layer decorations */}
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 overflow-hidden"
                            >
                                <div className="absolute start-[38%] top-[22%] size-[150px] rounded-full bg-[#12d6f2]/20 blur-[30px]" />
                                <div className="absolute start-[40%] top-[26%] size-[110px] rounded-full border-2 border-[#12d6f2]/70" />
                                <div className="absolute start-[46%] top-[44%] size-[110px] rounded-full border-2 border-[#9b5cff]/70" />
                                <div className="absolute start-[44%] top-[62%] h-12 w-24 rounded-full border-2 border-[#12d6f2]/70" />
                                <span className="absolute start-[23%] top-[48%] size-3.5 rounded-full border-2 border-white bg-[#e86fd0] shadow-[0_0_10px_rgba(232,111,208,0.8)]" />
                                <span className="absolute end-[23%] top-[48%] size-3.5 rounded-full border-2 border-white bg-[#f2a93b] shadow-[0_0_10px_rgba(242,169,59,0.8)]" />
                                <span className="absolute start-[34%] top-[64%] size-3.5 rounded-full border-2 border-white bg-[#9b5cff] shadow-[0_0_10px_rgba(155,92,255,0.8)]" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
