
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import ctoLogo from "@/assets/images/logo-mark-3d.svg"
import Image from "next/image";


export async function CTASection() {
    const t = await getTranslations("home.cta");

    return (
        <section className="bg-white website-container">
            <div
                className="relative isolate mx-auto flex min-h-57.5 max-w-7xl items-center overflow-hidden rounded-[20px] px-7 py-9 sm:min-h-75 sm:px-12 lg:min-h-87 lg:px-14 "
                style={{
                    background: `radial-gradient(
                                 ellipse 48% 48% at 66% 68%,
                               rgba(103, 48, 190, 0.55) 0%,
                               rgba(75, 39, 139, 0.35) 38%, transparent 75%),
                                 radial-gradient(
                                   ellipse 22% 55% at 91% 52%,
                                 rgba(0, 143, 220, 0.22) 0%, transparent 75% ),#0E1532 `,
                }}
            >
                {/* Additional soft glow */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-[35%] top-[42%] -z-10 h-32 w-[45%] -translate-y-1/2 rounded-full bg-[#7438C8]/25 blur-[65px]"
                />

                <div className="relative z-10 max-w-130">
                    <h2 className="max-w-117.5 text-xl font-bold leading-9.5 text-white sm:text-2xl">
                        {t("title")}
                    </h2>

                    <p className="mt-3 text-sm leading-5 text-text-muted font-medium sm:text-lg">
                        {t("description")}
                    </p>

                    <div className="mt-5 flex flex-wrap items-center gap-2">
                        <Link
                            href="/signup"
                            className="inline-flex h-9 items-center justify-center gap-2  rounded-md bg-primary-gradient px-4 text-[11px] font-medium text-white transition-opacity hover:opacity-90"
                        >
                            {t("primaryButton")}
                        </Link>

                        <Link
                            href="/pricing"
                            className=" inline-flex h-9 items-center justify-center gap-2 rounded-md border border-[#69718E] px-4 text-[11px] font-medium text-white transition-colors hover:border-white"
                        >
                            {t("secondaryButton")}

                        </Link>
                    </div>
                </div>

                {/* Brand mark */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute right-7 top-1/2 hidden -translate-y-1/2 sm:block lg:right-14 "
                >
                    <Image src={ctoLogo} alt="CTO Logo " />
                </div>
            </div>
        </section>
    );
}
