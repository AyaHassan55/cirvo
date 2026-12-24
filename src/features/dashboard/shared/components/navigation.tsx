import { Fragment } from "react";
import { getTranslations } from "next-intl/server";

import type { NavConfig } from "../config/types";
import { NavLink } from "./nav-link";

interface NavigationProps {
    navConfig: NavConfig;
}

/** Renders the grouped navigation for a role (labels + links + badges). */
export async function Navigation({ navConfig }: NavigationProps) {
    const t = await getTranslations("dashboard");
    const tNav = await getTranslations(navConfig.labelNs ?? "dashboard");

    return (
        <nav aria-label={t("a11y.mainNav")} className="flex flex-col gap-3">
            {navConfig.groups.map((group) => (
                <Fragment key={group.id}>
                    {group.labelKey && (
                        <div className="flex h-4 items-center px-3">
                            <span className="text-12 font-semibold leading-4 text-sidebar-foreground">
                                {tNav(group.labelKey)}
                            </span>
                        </div>
                    )}
                    {group.items.map((item) => (
                        <NavLink
                            key={item.id}
                            item={item}
                            labelNs={navConfig.labelNs}
                        />
                    ))}
                </Fragment>
            ))}
        </nav>
    );
}
