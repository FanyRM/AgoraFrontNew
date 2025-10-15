import { GenericTab } from "@components/GenericTab";
import { PageTitle } from "@components/PageTitle";
import { Tab, Tabs } from "@heroui/react";
import { Icon } from "@iconify/react/dist/iconify.js";
import { DashboardBreadcumbs } from "@layout/DashboardBreadcumbs";
import { TagsConfiguracion } from "@modules/tenants/pages/TagsConfiguracion";
import { useTranslation } from "react-i18next";
import { SystemViews } from "SystemViews";
import { CatalogsConfiguration } from "./CatalogsConfiguration";

export function AdminConfiguration() {
  const { t } = useTranslation(["generalConfiguration", "common"]);

  return (
    <div className="space-y-4 sm:space-y-6">
      <PageTitle view={SystemViews.TagConfiguration} />
      <DashboardBreadcumbs routes={[SystemViews.Dashboard, SystemViews.TagConfiguration]} />

      <Tabs
        aria-label="tabs"
        classNames={{
          base: "w-full",
          tabList: "gap-2 sm:gap-4 lg:gap-6 w-full relative rounded-none p-0 border-b border-divider overflow-x-auto",
          cursor: "w-full bg-[#1772db] dark:bg-[#22d3ee]",
          tab: "max-w-fit px-2 sm:px-4 lg:px-0 h-10 sm:h-12 flex-shrink-0",
          tabContent: "group-data-[selected=true]:dark:text-[#06b6d4] text-xs sm:text-sm lg:text-base",
          panel: "w-full overflow-hidden",
        }}
        color="primary"
        variant="underlined"
      >
        <Tab key="comparative" title={<GenericTab icon={<Icon icon="fluent:text-bullet-list-square-edit-20-regular" className="h-full w-full" />} title={t("BaseConfiguration.BasesCatalog")} />} >
          <CatalogsConfiguration />
        </Tab>

        <Tab key="all" title={<GenericTab icon={<Icon icon="mdi:tag-outline" className="h-full w-full" />} title={t("BaseConfiguration.BaseTags")} />}>
          <TagsConfiguracion />
        </Tab>
      </Tabs>
    </div>
  );
}