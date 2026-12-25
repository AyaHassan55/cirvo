import "server-only";

import { getLocale } from "next-intl/server";

export type SitePageName =
  | "home"
  | "features"
  | "about"
  | "pricing"
  | "security"
  | "help"
  | "contact"
  | "careers"
  | "terms";

export interface SitePagePayload<TContent = Record<string, unknown>> {
  page: SitePageName;
  locale: string;
  content: TContent;
  updated_at: string;
}

interface SitePageResponse<TContent = Record<string, unknown>> {
  data: SitePagePayload<TContent>;
}

const API_BASE = process.env.API?.replace(/\/$/, "");

function getApiBase(): string | null {
  if (!API_BASE) return null;
  return API_BASE;
}

/**
 * Fetches public CMS content for a website page.
 * Returns null when the backend is unavailable or the page has no content,
 * so callers can fall back to local translations.
 */
export async function getSitePage<TContent = Record<string, unknown>>(
  page: SitePageName,
  locale?: string,
): Promise<SitePagePayload<TContent> | null> {
  const base = getApiBase();
  if (!base) return null;

  const resolvedLocale = locale ?? (await getLocale());

  try {
    const url = new URL(`${base}/site/${encodeURIComponent(page)}`);
    url.searchParams.set("locale", resolvedLocale);

    const response = await fetch(url.toString(), {
      method: "GET",
      headers: {
        Accept: "application/json",
        "Accept-Language": resolvedLocale,
      },
      // Public marketing content: keep fresh but avoid blocking renders on every request.
      next: { revalidate: 300, tags: [`site:${page}:${resolvedLocale}`] },
    });

    if (!response.ok) {
      return null;
    }

    const payload = (await response.json()) as SitePageResponse<TContent>;
    if (!payload || typeof payload !== "object" || !payload.data) {
      return null;
    }

    return payload.data;
  } catch (error) {
    console.error(`[site] Failed to fetch /site/${page}:`, error);
    return null;
  }
}
