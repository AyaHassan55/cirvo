/**
 * Date helpers shared by the dashboard (server + client).
 *
 * `ar` is pinned to Latin numerals (`ar-u-nu-latn`) so dates stay consistent
 * with the rest of the Arabic UI, which uses Latin digits.
 */

export function intlLocale(locale: string): string {
    return locale === "ar" ? "ar-u-nu-latn" : locale;
}

/** "Tuesday, December 1, 2026" / "الثلاثاء، 1 ديسمبر 2026" */
export function formatFullDate(date: Date, locale: string): string {
    return new Intl.DateTimeFormat(intlLocale(locale), {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
    }).format(date);
}

/** "Tuesday, November 24"  */
export function formatHeaderDate(
    date: Date,
    locale: string,
    timeZone?: string,
): string {
    return new Intl.DateTimeFormat(intlLocale(locale), {
        weekday: "long",
        month: "long",
        day: "numeric",
        ...(timeZone ? { timeZone } : {}),
    }).format(date);
}

/** Formats a `yyyy-mm-dd` mock key as a full date. */
export function formatIsoDate(isoDate: string, locale: string): string {
    return formatFullDate(new Date(`${isoDate}T00:00:00`), locale);
}
