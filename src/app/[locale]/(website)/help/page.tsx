import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { HelpPageContent } from "@/features/website/help/components/help-page-content";
import { getSitePage } from "@/features/website/api/site-api";

interface HelpPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("help.meta");
  return { title: t("title"), description: t("description") };
}

export default async function HelpPage({ params }: HelpPageProps) {
  const { locale } = await params;
  const sitePage = await getSitePage("help", locale);

  return <HelpPageContent siteContent={sitePage?.content ?? null} />;
}
