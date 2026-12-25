import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { ContactPageContent } from "@/features/website/contact/components/contact-page-content";
import { getSitePage } from "@/features/website/api/site-api";

interface ContactPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("contact.meta");
  return { title: t("title"), description: t("description") };
}

export default async function ContactPage({ params }: ContactPageProps) {
  const { locale } = await params;
  const sitePage = await getSitePage("contact", locale);

  return <ContactPageContent siteContent={sitePage?.content ?? null} />;
}
