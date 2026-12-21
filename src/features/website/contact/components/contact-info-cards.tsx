import { Clock, Globe2, Mail, Phone } from "lucide-react";
import { getTranslations } from "next-intl/server";

const CARDS = [
    { id: "email", icon: Mail },
    { id: "phone", icon: Phone },
    { id: "hours", icon: Clock },
    { id: "office", icon: Globe2 },
] as const;

export async function ContactInfoCards() {
    const t = await getTranslations("contact.info");

    return (
        <ul className="flex flex-col gap-3">
            {CARDS.map(({ id, icon: Icon }) => {
                const value = t(`${id}.value`);
                const href =
                    id === "email"
                        ? `mailto:${value}`
                        : id === "phone"
                          ? `tel:${value.replace(/\s+/g, "")}`
                          : undefined;

                return (
                    <li
                        key={id}
                        className="flex items-center gap-3 rounded-[14px] border border-[#E5E8F1] bg-card px-5 py-4 dark:border-[#263147]"
                    >
                        <span
                            aria-hidden
                            className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-[#F0EFF5] text-[#7E68FF] dark:bg-[#1E1A3A] dark:text-[#B8B5EB]"
                        >
                            <Icon className="size-5" />
                        </span>

                        <div className="flex min-w-0 flex-col gap-0.5">
                            <span className="text-xs leading-4 text-gray-400">
                                {t(`${id}.label`)}
                            </span>

                            {href ? (
                                <a
                                    href={href}
                                    className="truncate text-sm font-bold leading-5 text-gray-950 hover:underline"
                                >
                                    <bdi>{value}</bdi>
                                </a>
                            ) : (
                                <span className="text-sm font-bold leading-5 text-gray-950">
                                    <bdi>{value}</bdi>
                                </span>
                            )}
                        </div>
                    </li>
                );
            })}
        </ul>
    );
}
