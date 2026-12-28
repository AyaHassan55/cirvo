import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import heroImg from "@/assets/images/animate-img.svg";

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

  return (    <section
      className="relative isolate overflow-hidden bg-gray-50"
    >
      {/* Decorative background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-full"
      >
        <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-primary-200/30 blur-3xl" />
        <div className="absolute right-0 top-0 h-96 w-96 rounded-full bg-secondary-200/20 blur-3xl" />
      </div>

      <div className="mx-auto grid min-h-[640px] max-w-7xl grid-cols-1 items-center gap-10 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:gap-12 lg:px-10 lg:py-20">
        {/* Content */}
        <div className="hero-content-enter mx-auto w-full max-w-[580px] text-center lg:mx-0 lg:text-start">
          <h1 className="text-4xl font-bold leading-[1.1] tracking-tight text-gray-950 sm:text-5xl lg:text-[56px] lg:leading-[1.08]">
            {title}
          </h1>

          <p className="mx-auto mt-6 max-w-[520px] text-base leading-8 text-text-muted sm:text-lg lg:mx-0">
            {description}
          </p>

          {/* Actions */}
          <div className="hero-actions-enter mt-9 flex flex-col items-center gap-4 sm:flex-row sm:justify-center lg:justify-start">
            <Link
              href="#pricing"
              className="inline-flex h-12 min-w-[170px] items-center justify-center rounded-xl bg-primary-gradient px-6 py-2 text-base font-semibold text-white shadow-lg shadow-primary-500/20 transition duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary-500/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400"
            >
              {primaryCta}
            </Link>

            <Link
              href="#how-it-works"
              className="inline-flex h-12 min-w-[170px] items-center justify-center rounded-xl border border-gray-300 bg-white px-6 text-base font-semibold text-gray-700 transition duration-200 hover:-translate-y-0.5 hover:border-primary-300 hover:bg-primary-25 hover:text-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400"
            >
              {secondaryCta}
            </Link>
          </div>
        </div>

        {/* Visual - animated 3D office render */}
        <div className="hero-visual-enter relative mx-auto w-full max-w-[620px]">
          {/* Glow effect */}
          <div
            className="absolute left-1/2 top-1/2 -z-10 h-[70%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary-300/20 blur-[90px]"
          />

          {/* Floating tag container */}
          <div className="hero-float relative">
            {/* Floating tag 1 - Sara joined */}
            <div
              className="absolute -bottom-6 -left-1/2 -translate-x-1/2 rounded-[28px] border border-white/70 bg-white/40 p-2 shadow-[0_24px_80px_rgba(17,24,39,0.12)] backdrop-blur-sm animate-float-hero"
            >
              <span className="text-sm font-medium text-gray-900">
                Sara joined Studio A / 6:07 PM · on time (grace 10 min)
              </span>
            </div>

            {/* Floating tag 2 - Recording uploaded */}
            <div
              className="absolute -bottom-20 -right-1/2 -translate-x-1/2 rounded-[28px] border border-white/70 bg-white/40 p-2 shadow-[0_24px_80px_rgba(17,24,39,0.12)] backdrop-blur-sm animate-float-hero"
              style="animation-delay: 500ms"
            >
              <span className="text-sm font-medium text-gray-900">
                Recording uploaded / Saved to Google Drive · 48 min
              </span>
            </div>
          </div>

          <Image
            src={heroImg}
            alt={imageAlt}
            width={1200}
            height={1000}
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="h-auto w-full rounded-[20px] object-contain"
          />
        </div>
      </div>
    </section>
  );
}

/* Animated visual keyframes - 6s loop */
@keyframes hero-float {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-12px);
  }
}

@keyframes hero-glow-pulse {
  0%,
  100% {
    opacity: 0.45;
    scale: 0.9;
  }
  50% {
    opacity: 0.8;
    scale: 1.1;
  }
}

@keyframes hero-title-enter {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes hero-actions-enter {
  from {
    opacity: 0;
    transform: translateX(25px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes hero-visual-enter {
  from {
    opacity: 0;
    transform: translateX(-25px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.hero-content-enter {
  animation: hero-title-enter 0.8s ease-out both;
}

.hero-actions-enter {
  animation: hero-actions-enter 0.8s ease-out 0.3s both;
}

.hero-visual-enter {
  animation: hero-visual-enter 1s ease-out 0.2s both;
}

.hero-float {
  animation: hero-float 6s ease-in-out 1s infinite;
}

.hero-glow {
  animation: hero-glow-pulse 5s ease-in-out infinite;
}

@media (prefers-reduced-motion: reduce) {
  .hero-content-enter,
  .hero-actions-enter,
  .hero-visual-enter,
  .hero-float,
  .hero-glow {
    animation: none;
  }
}