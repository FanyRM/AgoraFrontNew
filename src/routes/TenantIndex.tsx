// CustomerIndex.tsx
import { DashboardBreadcumbs } from "@layout/DashboardBreadcumbs";
import { IndexCard } from "@components/IndexCard";
import { PageTitle } from "@components/PageTitle";
import { SystemViews } from "SystemViews";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Icon } from "@iconify/react/dist/iconify.js";
import { useAuthStore } from "shared/auth/authStore";
import { hasGroup } from "shared/auth/authRolesHelper";

export function TenantIndex() {
  const navigate = useNavigate();
  const { t } = useTranslation(["pageNames", "common"]);
  const user = useAuthStore((state) => state.user);

  const menuItems = [
    {
      id: 1,
      title: t("Page.AdministrarTenants"),
      description: t("Descriptions.Customer.Customer"),
      route: "/dashboard/customer/customer-management",
      color: "primary" as const,
      gradient: "from-blue-500 to-indigo-600",
      icon: <Icon icon="mdi:account-multiple-outline" className="h-full w-full" />,
      groupAccess: ["Administrator"],
    },
    {
      id: 2,
      title: t("Page.FieldConfiguration"),
      description: t("Descriptions.Customer.Field"),
      route: "/dashboard/base/fields",
      color: "success" as const,
      gradient: "from-green-500 to-emerald-600",
      icon: <Icon icon="mdi:text-box-outline" className="h-full w-full" />,
    },
    {
      id: 3,
      title: t("Page.TagConfiguration"),
      description: t("Descriptions.Customer.Tag"),
      route: "/dashboard/configuration",
      color: "secondary" as const,
      gradient: "from-purple-500 to-violet-600",
      icon: <Icon icon="mdi:tag-outline" className="h-full w-full" />,
    },
    {
      id: 4,
      title: t("Page.Users"),
      description: t("Descriptions.Customer.Users"),
      route: "/dashboard/users",
      color: "danger" as const,
      gradient: "from-pink-500 to-rose-600",
      icon: <Icon icon="mdi:account-cog-outline" className="h-full w-full" />,
    },
  ];

  const accessibleItems = menuItems.filter((item) => {
    if (!item.groupAccess) return true;
    return hasGroup(user, item.groupAccess);
  });
  return (
    <>
      <PageTitle view={SystemViews.TenantIndex} />
      <DashboardBreadcumbs routes={[SystemViews.Dashboard, SystemViews.TenantIndex]} />

      <div className="px-4 pt-8">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {accessibleItems.map((item) => (
            <IndexCard
              key={item.id}
              title={item.title}
              description={item.description}
              color={item.color}
              gradient={item.gradient}
              icon={item.icon}
              onClick={() => navigate(item.route)}
              showDecorations={true}
              size="md"
            />
          ))}
        </div>
      </div>
    </>
  );
}
