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
      className="bg-[#0E1530] py-14 text-[#F2F2F3] sm:py-16 lg:py-[88px]"
    >
      <div className="website-container">
        <div className="mx-auto max-w-[800px] text-center">
          <h2 className="text-balance text-[28px] font-bold leading-[1.2] tracking-[-0.01em] text-[#F2F2F3] sm:text-[32px] sm:leading-[38px]">
            {t("title")}
          </h2>

          <p className="mx-auto mt-4 max-w-[800px] text-[16px] font-medium leading-[26px] text-[#F2F2F3] sm:text-[18px] sm:leading-[28px]">
            {t("description")}
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:mt-10 sm:grid-cols-2 lg:grid-cols-5">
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
