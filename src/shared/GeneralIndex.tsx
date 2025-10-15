// GeneralIndex.tsx
import { DashboardBreadcumbs } from "@layout/DashboardBreadcumbs";
import { IndexCard } from "@components/IndexCard";
import { PageTitle } from "@components/PageTitle";
import { SystemViews } from "SystemViews";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Icon } from "@iconify/react";

export function GeneralIndex() {
  const navigate = useNavigate();
  const { t } = useTranslation(["pageNames", "common"]);

  const menuItems = [
    {
      id: 1,
      title: t("Page.FormList"),
      description: t("Descriptions.General.Schemas"),
      route: "/dashboard/forms",
      color: "primary" as const,
      gradient: "from-blue-500 to-indigo-600",
      icon: <Icon icon="mdi:shape-outline" className="h-full w-full" />,
    },
    {
      id: 2,
      title: t("Page.Forms"),
      description: t("Descriptions.General.Forms"),
      route: "/dashboard/asset/asset-management",
      color: "success" as const,
      gradient: "from-green-500 to-emerald-600",
      icon: <Icon icon="mdi:cube-outline" className="h-full w-full" />,
    },
    {
      id: 3,
      title: t("Page.Personal"),
      description: t("Descriptions.General.Personal"),
      route: "/dashboard/participants",
      color: "secondary" as const,
      gradient: "from-purple-500 to-violet-600",
      icon: <Icon icon="mdi:account-tie-outline" className="h-full w-full" />,
    },
    {
      id: 4,
      title: t("Page.Maintenance"),
      description: t("Descriptions.General.Maintenance"),
      route: "/dashboard/maintenance",
      color: "secondary" as const,
      gradient: "from-red-500 to-red-600",
      icon: <Icon icon="mdi:account-tie-outline" className="h-full w-full" />,
    },
  ];

  return (
    <>
      <PageTitle view={SystemViews.GeneralIndex} />
      <DashboardBreadcumbs routes={[SystemViews.Dashboard, SystemViews.GeneralIndex]} />
      <div className="px-4 pt-8">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {menuItems.map((item) => (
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
