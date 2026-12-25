import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { SecurityPageContent } from "@/features/website/security/components/security-page-content";
import { getSitePage } from "@/features/website/api/site-api";

interface SecurityPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("security.meta");
  return { title: t("title"), description: t("description") };
}

export default async function SecurityPage({ params }: SecurityPageProps) {
  const { locale } = await params;
  const sitePage = await getSitePage("security", locale);

  return <SecurityPageContent siteContent={sitePage?.content ?? null} />;
}
