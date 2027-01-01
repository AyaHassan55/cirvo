import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import heroImg from "@/assets/images/office-render.svg";

type HomeContent = Record<string, unknown> | null;

function readString(value: unknown): string | null {
  return typeof value === "string" && value.trim().length > 0 ? value : null;
}

function readHeroContent(content: HomeContent) {
  if (!content || typeof content !== "object") return null;
  const hero = (content.hero && typeof content.hero === "object"
    ? (content.hero as Record<string, unknown>)
    : content) as Record<string, unknown>;

  return {
    title: readString(hero.title),
    description: readString(hero.description) ?? readString(hero.subtitle),
    primaryCta:
      readString(hero.primaryCta) ??
      readString(hero.primary_cta) ??
      readString(hero.primaryButton),
    secondaryCta:
      readString(hero.secondaryCta) ??
      readString(hero.secondary_cta) ??
      readString(hero.secondaryButton),
    imageAlt: readString(hero.imageAlt) ?? readString(hero.image_alt),
  };
}

export async function HeroSection({ content }: { content?: HomeContent }) {
  const t = await getTranslations("home.hero");
  const cms = readHeroContent(content ?? null);

  const title = cms?.title ?? t("title");
  const description = cms?.description ?? t("description");
  const primaryCta = cms?.primaryCta ?? t("primaryCta");
  const secondaryCta = cms?.secondaryCta ?? t("secondaryCta");
  const imageAlt = cms?.imageAlt ?? t("imageAlt");

  return (
    <section className="relative isolate overflow-hidden bg-[#F2F2F3]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "linear-gradient(108deg, #FFFFFF 0%, #F2F0FF 52%, #D1E5FF 100%)",
        }}
      />

      <div className="website-container flex flex-col gap-12 py-12 sm:py-14 lg:flex-row lg:items-start lg:justify-between lg:gap-12 lg:py-0 lg:pb-[88px] lg:pt-[72px]">
        {/* Copy */}
        <div className="hero-content-enter flex w-full max-w-[612px] flex-col items-center text-center lg:items-start lg:pt-2 lg:text-start">
          <h1 className="max-w-[612px] text-balance text-[36px] font-bold leading-[1.16] tracking-[-0.02em] text-[#202226] sm:text-[48px] lg:text-[64px] lg:leading-[76px]">
            {title}
          </h1>

          <p className="mt-6 max-w-[560px] text-[16px] font-medium leading-[26px] text-[#5E678A] sm:text-[18px] sm:leading-[28px]">
            {description}
          </p>

          <div className="hero-actions-enter mt-6 flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center sm:justify-center lg:justify-start">
            <Link href="/register" className="website-btn website-btn-primary">
              {primaryCta}
            </Link>

            <Link
              href="#how-it-works"
              className="website-btn website-btn-outline"
            >
              {secondaryCta}
            </Link>
          </div>
        </div>

        {/* Visual */}
        <div className="hero-visual-enter relative mx-auto w-full max-w-[620px] shrink-0 lg:mx-0">
          <div className="relative aspect-[620/500] w-full overflow-hidden rounded-[28px] bg-[#080D2E] shadow-[0_20px_48px_-12px_rgba(64,51,153,0.18)]">
            <Image
              src={heroImg}
              alt={imageAlt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 620px"
              className="object-cover"
            />

            {/* Live layer */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
            >
              <div className="absolute left-[49.2%] top-[40.6%] aspect-square w-[24.2%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#12D6F2]/22 blur-[30px]" />
              <div className="absolute left-[49.2%] top-[40.6%] aspect-square w-[17.7%] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#12D6F2]/35" />
              <div className="absolute left-[49.2%] top-[40.6%] aspect-square w-[13%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#12D6F2]/20" />
              <div className="absolute left-[49%] top-[67.6%] h-[9.6%] w-[15.5%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#12D6F2]/20 blur-[8px]" />

              <span className="absolute left-[35.5%] top-[66%] aspect-square w-[2.26%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#9B5CFF] shadow-[0_0_10px_rgba(155,92,255,0.8)]" />
              <span className="absolute left-[69.35%] top-[50%] aspect-square w-[2.26%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F2A93B] shadow-[0_0_10px_rgba(242,169,59,0.8)]" />
              <span className="absolute left-[24.2%] top-[50%] aspect-square w-[2.26%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E86FD0] shadow-[0_0_10px_rgba(232,111,208,0.8)]" />
            </div>

            {/* Floating tag - joined */}
            <div className="hero-float absolute left-3 top-3 flex min-h-[61px] max-w-[calc(100%-24px)] items-center gap-[10px] rounded-[14px] bg-white px-3 py-2.5 shadow-[0_12px_32px_-12px_rgba(13,18,51,0.18)] sm:left-[18px] sm:top-[18px] sm:px-[15px] sm:py-[10px]">
              <span className="size-[9px] shrink-0 rounded-full bg-[#0EA371]" />
              <div className="min-w-0">
                <p className="font-readex text-[12px] font-medium leading-[18px] text-[#0C1233] sm:text-[14px]">
                  {t("tagJoinedTitle")}
                </p>
                <p className="font-readex text-[10.5px] font-normal leading-[19px] text-[#5E678A] sm:text-[12.5px]">
                  {t("tagJoinedSubtitle")}
                </p>
              </div>
            </div>

            {/* Floating tag - uploaded */}
            <div
              className="hero-float absolute bottom-3 right-3 flex min-h-[61px] max-w-[calc(100%-24px)] items-center gap-[10px] rounded-[14px] bg-white px-3 py-2.5 shadow-[0_12px_32px_-12px_rgba(13,18,51,0.18)] sm:bottom-[18px] sm:right-[18px] sm:px-[15px] sm:py-[10px]"
              style={{ animationDelay: "1.2s" }}
            >
              <span className="size-[9px] shrink-0 rounded-full bg-[#2F8BFF]" />
              <div className="min-w-0">
                <p className="font-readex text-[12px] font-medium leading-[18px] text-[#0C1233] sm:text-[14px]">
                  {t("tagUploadedTitle")}
                </p>
                <p className="font-readex text-[10.5px] font-normal leading-[19px] text-[#5E678A] sm:text-[12.5px]">
                  {t("tagUploadedSubtitle")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
