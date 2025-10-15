import FormLaunch from "@modules/forms/pages/FormLaunch";
import { DashboardBreadcumbs } from "@layout/DashboardBreadcumbs";
import { FormEdit } from "@modules/forms/pages/FormEdit";
import { GenericTab } from "@components/GenericTab";
import { Icon } from "@iconify/react/dist/iconify.js";
import { PageTitle } from "@components/PageTitle";
import { SystemViews } from "SystemViews";
import { Tab, Tabs, Input } from "@heroui/react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useFormAPI } from "@api/endpoints/form.api";
import { useTenantTagsAPI } from "@api/endpoints/tenantTags.api";
import { GenericCard } from "@components/GenericCard";
import { MultiColorSelect } from "@components/MultiColorSelect";
import { TagDTO } from "@modules/forms/types/FormTypes";
import { TagCategories } from "@modules/tenants/types/TenantTypes";
import { useTenantCatalogsAPI } from "@api/endpoints/tenantCatalogs";
import { FormResponseCompare } from "../components/FormResponseCompare";
import { CatalogDTO } from "shared/interfaces/CatalogsInterfaces";
import { FormMetrics } from "./FormMetrics";

export function FormConfiguration() {
  const navigate = useNavigate();
  const { t } = useTranslation(["generalConfiguration", "common", "form"]);
  const { formId } = useParams();
  const { getByIdFormDTO } = useFormAPI();
  const { getAllTenantTags } = useTenantTagsAPI();
  const { getAllTenantCatalogs } = useTenantCatalogsAPI();

  // Estados para los datos
  const [formData, setFormData] = useState<any | null>(null);
  const [tags, setTags] = useState<TagDTO[]>([]);
  const [catalogValues, setCatalogOptions] = useState<CatalogDTO[]>([]);
  // Estados locales para la interfaz de configuración
  const [editedSchemaName, setEditedSchemaName] = useState<string>("");
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);
  const [optionsTags, setOptionsTags] = useState<any[]>([]);

  const fetchAllData = async () => {
    if (!formId) return;

    try {
      const [responseSchema, responseTags, responseCatalogs] = await Promise.all([getByIdFormDTO(formId), getAllTenantTags([TagCategories.Forms]), getAllTenantCatalogs()]);

      // Configurar datos del formulario
      setFormData(responseSchema.data.response);
      setTags(responseTags.data.response);
      setCatalogOptions(responseCatalogs.data.response);
    } catch (error) {}
  };

  const refetchFormData = async () => {
    await fetchAllData();
  };

  useEffect(() => {
    if (formId === undefined) {
      navigate("dasboard/forms");
    }
  }, [formId]);

  useEffect(() => {
    if (formId) {
      fetchAllData();
    }
  }, [formId]);

  useEffect(() => {
    if (formData && tags.length > 0) {
      // Configurar nombre del esquema
      setEditedSchemaName(formData.formName);

      // Configurar tags
      const filteredTags = tags.filter((tag) => tag.category === TagCategories.Forms);
      setOptionsTags(
        filteredTags.map((tag: TagDTO) => ({
          value: tag.id,
          label: tag.name,
          color: tag.color,
        })),
      );

      // Configurar tags seleccionados
      const availableTagIds = tags.map((tag: TagDTO) => tag.id);
      const initialTagIds: string[] = formData.tags.map((tag: { id: string }) => tag.id).filter((id: string) => availableTagIds.includes(id));
      setSelectedTagIds(initialTagIds);
    }
  }, [formData, tags]);

  if (!formId) return null;

  return (
    <div className="space-y-4 sm:space-y-6">
      <PageTitle view={SystemViews.FormConfiguration} />
      <DashboardBreadcumbs routes={[SystemViews.Dashboard, SystemViews.FormList, SystemViews.FormConfiguration]} />

      {/* SECCIÓN DE CONFIGURACIÓN DEL FORMULARIO */}
      <GenericCard>
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-gradient-to-r from-indigo-500 to-blue-600 p-2 rounded-lg">
            <Icon icon="heroicons:cog-6-tooth" className="w-5 h-5 text-white" />
          </div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t("form:FormEdit.ConfiguracionFormulario")}</h2>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-1">
          <div className="space-y-3">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
              <Icon icon="heroicons:document-text" className="w-4 h-4" />
              {t("form:FormList.FormName")}
            </label>
            <Input
              value={editedSchemaName}
              onValueChange={setEditedSchemaName}
              placeholder={t("form:FormList.FormName")}
              size="lg"
              classNames={{
                input: "text-lg font-semibold text-gray-900 dark:text-gray-100",
                inputWrapper: "bg-gray-50 dark:bg-[#27272a] border-gray-200 dark:border-gray-600 rounded-xl",
              }}
              isReadOnly={true}
            />
          </div>
          <div className="space-y-3">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
              <Icon icon="heroicons:tag" className="w-4 h-4" />
              {t("form:FormEdit.Etiquetas")}
            </label>
            <MultiColorSelect
              options={optionsTags}
              value={optionsTags.filter((opt: { value: any }) => selectedTagIds.includes(opt.value))}
              onChange={(selected) => setSelectedTagIds(selected ? selected.map((opt) => opt.value) : [])}
              placeholder={t("form:FormEdit.SeleccionarEtiqueta")}
              isReadOnly={true}
            />
          </div>
        </div>
      </GenericCard>

      {/* TABS ORIGINALES */}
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
        <Tab key="editForm" title={<GenericTab icon={<Icon icon="mdi:tag-outline" className="h-full w-full" />} title={t("BaseFormConfiguration.EditForm")} />}>
          <FormEdit formId={formId} formData={formData} tags={tags} catalogValues={catalogValues} refetchFormData={refetchFormData} />
        </Tab>
        <Tab
          key="formLaunch"
          title={<GenericTab icon={<Icon icon="fluent:text-bullet-list-square-edit-20-regular" className="h-full w-full" />} title={t("BaseFormConfiguration.FormLaunch")} />}
        >
          <FormLaunch formId={formId} />
        </Tab>
        <Tab
          key="responses"
          title={<GenericTab icon={<Icon icon="fluent:form-multiple-collection-24-regular" className="h-full w-full" />} title={t("BaseFormConfiguration.Responses")} />}
        >
          <FormResponseCompare formId={formId} />
        </Tab>
        <Tab key="metrics" title={<GenericTab icon={<Icon icon="fluent:data-bar-vertical-20-regular" className="h-full w-full" />} title={t("BaseFormConfiguration.Metrics")} />}>
          <FormMetrics formId={formId} />
        </Tab>
      </Tabs>
    </div>
  );
}
