import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import Image from "next/image";
import ctaImg from "@/assets/images/logo-mark-3d.svg";
type HomeContent = Record<string, unknown> | null;

function readCtaContent(content: HomeContent) {
  if (!content || typeof content !== "object") return null;
  const cta = (content.cta && typeof content.cta === "object"
    ? (content.cta as Record<string, unknown>)
    : null) as Record<string, unknown> | null;
  if (!cta) return null;
  return {
    title: typeof cta.title === "string" && cta.title.trim().length > 0 ? cta.title : null,
    description: typeof cta.description === "string" && cta.description.trim().length > 0 ? cta.description : null,
    primaryButton: typeof cta.primaryButton === "string" && cta.primaryButton.trim().length > 0 ? cta.primaryButton : typeof cta.primary_button === "string" && cta.primary_button.trim().length > 0 ? cta.primary_button : null,
    secondaryButton: typeof cta.secondaryButton === "string" && cta.secondaryButton.trim().length > 0 ? cta.secondaryButton : typeof cta.secondary_button === "string" && cta.secondary_button.trim().length > 0 ? cta.secondary_button : null,
  };
}

export async function CTASection({ content }: { content?: HomeContent }) {
  const t = await getTranslations("home.cta");
  const cms = readCtaContent(content ?? null);

  const title = cms?.title ?? t("title");
  const description = cms?.description ?? t("description");
  const primaryButton = cms?.primaryButton ?? t("primaryButton");
  const secondaryButton = cms?.secondaryButton ?? t("secondaryButton");

  return (
    <section className="bg-white website-container pb-10 sm:pb-14">
      <div
        className="relative isolate mx-auto flex min-h-57.5 max-w-7xl items-center overflow-hidden rounded-[20px] px-7 py-9 sm:min-h-75 sm:px-12 lg:min-h-87 lg:px-14"
        style={{
          background: `radial-gradient(ellipse 48% 48% at 66% 68%, rgba(103, 48, 190, 0.55) 0%, rgba(75, 39, 139, 0.35) 38%, transparent 75%), radial-gradient(ellipse 22% 55% at 91% 52%, rgba(0, 143, 220, 0.22) 0%, transparent 75%), #0E1532`,
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[35%] top-[42%] -z-10 h-32 w-[45%] -translate-y-1/2 rounded-full bg-[#7438C8]/25 blur-[65px]"
        />

        <div className="relative z-10 max-w-130">
          <h2 className="max-w-117.5 text-2xl font-bold leading-tight text-white sm:text-32 sm:leading-[1.2]">
            {title}
          </h2>

          <p className="mt-3 max-w-110 text-sm leading-6 text-[#C7CEE6] sm:text-base">
            {description}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/register"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary-gradient px-5 text-sm font-medium text-white transition-opacity hover:opacity-90"
            >
              {primaryButton}
            </Link>

            <Link
              href="/pricing"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-[#69718E] px-5 text-sm font-medium text-white transition-colors hover:border-white hover:bg-white/5"
            >
              {secondaryButton}
            </Link>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-6 top-1/2 hidden -translate-y-1/2 sm:block lg:right-14"
        >
          <Image
            src={ctaImg}
            alt=""
            className="h-auto w-45 opacity-95 lg:w-60"
          />
        </div>
      </div>
    </section>
  );
}