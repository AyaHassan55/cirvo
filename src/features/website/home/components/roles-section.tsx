import { getTranslations } from "next-intl/server";
import { RoleCard } from "../../components/shared/role-card";

interface Role {
    title: string;
    description: string;
}

export async function RolesSection() {
    const t = await getTranslations("home.roles");
    const roles = t.raw("items") as Role[];

    return (
        <section
            id="roles"
            className="bg-[#101632] py-16 text-white sm:py-20"
        >
            <div className="website-container">
                <div className="mx-auto max-w-[560px] text-center">
                    <h2 className="text-2xl font-bold leading-snug sm:text-[28px]">
                        {t("title")}
                    </h2>

                    <p className="mt-3 text-sm leading-6 text-[#B8BEDA]">
                        {t("description")}
                    </p>
                </div>

                <div className="mt-9 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                    {roles.map((role) => (
                        <RoleCard
                            key={role.title}
                            title={role.title}
                            description={role.description}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}