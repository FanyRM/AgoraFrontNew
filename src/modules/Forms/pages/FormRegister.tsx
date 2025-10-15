import { ActionButton } from "@components/ActionButton";
import { ChipTag } from "@components/ChipTag";
import { ConfirmActionModal } from "@components/ConfirmActionModal";
import { ExpandableFormCard } from "@components/ExpandableFormCard";
import { GenericCard } from "@components/GenericCard";
import { GenericTable } from "@components/GenericTable";
import { MultiColorSelect } from "@components/MultiColorSelect";
import { PageTitle } from "@components/PageTitle";
import { addToast, Input, Tooltip, useDisclosure } from "@heroui/react";
import { Icon } from "@iconify/react/dist/iconify.js";
import { DashboardBreadcumbs } from "@layout/DashboardBreadcumbs";
import { CreateFormRequest, FormDTO, NewCreateFormRequest, TagDTO } from "@modules/forms/types/FormTypes";
import { FilterConfig, useTableFilters } from "hooks/useFilters";
import { ReactNode, useEffect, useMemo, useState } from "react";
import { ColorVariant } from "shared/interfaces/ColorInterfaces";
import { SelectOption } from "shared/interfaces/DatatypeInterfaces";
import { SystemViews } from "SystemViews";

import { useFormAPI } from "@api/endpoints/form.api";
import { useTenantTagsAPI } from "@api/endpoints/tenantTags.api";
import { TagCategories } from "@modules/tenants/types/TenantTypes";
import { Trans, useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

export function FormRegister() {
  const navigate = useNavigate();
  const { t } = useTranslation(["form", "common"]);
  const { getAllTenantTags } = useTenantTagsAPI();
  const { getAllForms, createForm, deleteFormById } = useFormAPI();

  const [forms, setForms] = useState<FormDTO[]>([]);

  const [formToAdd, setFormToAdd] = useState<CreateFormRequest>(NewCreateFormRequest());
  const [optionsTags, setOptionsTags] = useState<SelectOption[]>([]);

  const [deleteOption, setDeleteOption] = useState<SelectOption>({ value: "", label: "" });

  const [reloadTable, setReloadTable] = useState<boolean>();
  const [isSchemaFormExpanded, setIsSchemaFormExpanded] = useState(false);

  const { isOpen: isOpenModalDelete, onOpen: openModalDelete, onClose: closeModalDelete, onOpenChange: changeOpenModalDelete } = useDisclosure();

  useEffect(() => {
    loadCustomerSchemas();
  }, []);

  useEffect(() => {
    if (reloadTable) {
      loadCustomerSchemas();
      setReloadTable(false);
    }
  }, [reloadTable]);

  useEffect(() => {
    const getAllTags = async () => {
      try {
        const response = await getAllTenantTags([TagCategories.Forms]);
        const tags: TagDTO[] = response.data.response;

        setOptionsTags(
          tags.map((tag: TagDTO) => ({
            value: tag.id,
            label: tag.name,
            color: tag.color,
            subcategory: tag.subcategory,
          })),
        );
      } catch (error) { }
    };
    getAllTags();
  }, []);

  const loadCustomerSchemas = async () => {
    try {
      const response = await getAllForms();
      const mappedSchemas: FormDTO[] = response.data.response.map((schema: any) => ({
        id: schema.id,
        formName: schema.formName,
        tags:
          schema.tags?.map((tag: any) => ({
            id: tag.id,
            name: tag.name,
            color: tag.color,
            subcategory: tag.subcategory,
          })) || [],
        countSchemaFields: schema.countSchemaFields || 0,
        createdAt: schema.createdAt,
        formFields: schema.formFields || [],
        launchType: schema.launchType || "",
      }));
      setForms(mappedSchemas);
    } catch (error) { }
  };

  const handleSubmitCreateForm = async () => {
    if (!formToAdd.formName || formToAdd.tags.length === 0) {
      addToast({
        title: t("common:Comunes.Respuestas.InformacionSistema"),
        description: t("form:FormList.Toaster.ErrorFormulario"),
        color: "primary",
      });
      return;
    }

    try {
      const request: CreateFormRequest = {
        formName: formToAdd!.formName.trim(),
        tags: formToAdd!.tags,
      };

      await createForm(request);

      addToast({
        title: t("common:Comunes.Respuestas.OperacionExitosa"),
        description: t("form:FormList.Toaster.FormAgregado"),
        color: "success",
      });

      setFormToAdd(NewCreateFormRequest());
      setIsSchemaFormExpanded(false);
      setReloadTable(true);
    } catch (error) { }
  };

  const handleDeleteForm = async (id: string) => {
    try {
      await deleteFormById(id);

      setForms((prevFields) => prevFields.filter((field) => field.id !== id));
      setDeleteOption({ value: "", label: "" });
      closeModalDelete();

      addToast({
        title: t("common:Comunes.Respuestas.OperacionExitosa"),
        description: t("common:Comunes.Respuestas.ExitoEliminacion"),
        color: "success",
      });

      setReloadTable(!reloadTable);
    } catch (error) {
      addToast({
        title: t("common:Comunes.Respuestas.Error"),
        description: t("common:Comunes.Respuestas.Error"),
        color: "danger",
      });
    }
  };

  const openDeleteSchema = (idCustomer: string, sNombre: string) => {
    setDeleteOption({ value: idCustomer, label: sNombre });
    openModalDelete();
  };

  const handleCancelForm = () => {
    setFormToAdd(NewCreateFormRequest());
  };

  const columns = [
    { name: t("common:Comunes.Campos.Nombre"), uid: "formName", sortable: true },
    { name: t("common:Comunes.Campos.Etiquetas"), uid: "tags", sortable: true },
    { name: t("common:Comunes.Campos.CantidadCampos"), uid: "numberFields", sortable: true },
    { name: t("common:Comunes.Campos.FechaCreacion"), uid: "createdAt" },
    { name: t("common:Comunes.Campos.Acciones"), uid: "actions" },
  ];

  const renderCell = (field: FormDTO, columnKey: string): ReactNode => {
    const cellValue = field[columnKey as keyof FormDTO];
    switch (columnKey) {
      case "createdAt":
        return <>{new Date(field.createdAt).toLocaleDateString()}</>;
      case "tags":
        return (
          <>
            {Array.isArray(field.tags) && field.tags.length > 0 ? (
              field.tags.map((tag, index) => <ChipTag key={index} display="name" children={tag.name} sColor={tag.color as ColorVariant} />)
            ) : (
              <span>N/A</span>
            )}
          </>
        );
      case "numberFields":
        return <>{field.countSchemaFields}</>;
      case "actions":
        return (
          <div className="flex items-center gap-2">
            <ActionButton typeButton="administer" onPress={() => navigate(`/dashboard/forms/configuration/${field.id}`)} />

            <ActionButton typeButton="delete" onPress={() => openDeleteSchema(field.id, field.formName)} />
          </div>
        );

      default:
        return cellValue as ReactNode;
    }
  };

  const tagFilterOptions: SelectOption[] = useMemo(() => {
    const allTags = forms.flatMap((form) => form.tags || []);

    const uniqueTags = allTags.filter((tag, index, self) => index === self.findIndex((t) => t.name === tag.name && t.color === tag.color));
    return uniqueTags.map((tag) => ({
      value: tag.id ?? tag.name,
      label: tag.name,
      color: tag.color,
    }));
  }, [forms]);

  const filterConfig: FilterConfig = {
    arrayFilters: {
      tags: {
        field: "tags",
        options: tagFilterOptions,
      },
    },
  };

  const { applyFilters, createFilterHandlers } = useTableFilters<FormDTO>(filterConfig);

  const tagsFilterHandler = createFilterHandlers.arrayFilter("tags", tagFilterOptions);

  const filteredForms = useMemo(() => {
    return applyFilters(forms);
  }, [forms, applyFilters]);

  const customTagsFilter = () => (
    <MultiColorSelect options={tagFilterOptions} placeholder={t("common:Comunes.FiltrarEtiquetas")} value={tagsFilterHandler.value} onChange={tagsFilterHandler.onChange} />
  );

  return (
    <>
      <PageTitle view={SystemViews.FormList} />
      <DashboardBreadcumbs routes={[SystemViews.Dashboard, SystemViews.FormList]} />

      <ExpandableFormCard
        title={t("form:FormList.NuevoFormulario")}
        expandedDescription={t("common:Comunes.CompleteInfo")}
        collapsedDescription={t("common:Comunes.ClickToExpand")}
        iconType="Schemas"
        submitText={t("common:Comunes.Acciones.Agregar")}
        cancelText={t("common:Comunes.ConfirmActionModal.Cancelar")}
        onSubmit={handleSubmitCreateForm}
        onCancel={handleCancelForm}
        isExpanded={isSchemaFormExpanded}
        onToggleExpanded={setIsSchemaFormExpanded}
        maxHeight="500px"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Icon icon="heroicons:document-text" className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{t("form:FormList.FormName")}</span>
            </div>
            <Input
              value={formToAdd.formName}
              onValueChange={(e) => {
                setFormToAdd((prev) => ({ ...(prev || {}), formName: e.replace(/\s+/g, " ").trimStart() }));
              }}
              type="text"
              placeholder={t("form:FormList.FormName")}
              labelPlacement="outside"
              isRequired
              classNames={{
                inputWrapper: "border border-gray-400 dark:border-gray-800 focus-within:border-blue-500 bg-gray-10 dark:bg-default-100",
                input: "text-black dark:text-white placeholder:text-gray-900 dark:placeholder:text-gray-300",
              }}
            />
            <p className="text-xs text-red-500">* {t("common:Comunes.NombreInmutable")}</p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Icon icon="heroicons:tag" className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{t("form:FormEdit.Etiquetas")}</span>
              <Tooltip
                showArrow
                classNames={{
                  base: ["before:bg-neutral-200 dark:before:bg-neutral-600"],
                  content: ["bg-neutral-100 text-black", "dark:bg-neutral-700 dark:text-white", "max-w-[220px]", "break-words", "text-left"],
                }}
                content={
                  <div className="px-2 py-2">
                    <div className="text-sm font-bold mb-1">{t("form:FormEdit.Etiquetas")}</div>
                    <div className="text-xs">{t("form:FormEdit.TooltipEtiquetasDescripcion")}</div>
                  </div>
                }
                placement="right"
              >
                <Icon icon="mdi:information-outline" className="w-4 h-4 text-gray-500" />
              </Tooltip>
            </div>
            <MultiColorSelect
              options={optionsTags}
              placeholder={t("form:FormList.SelectTags")}
              value={optionsTags.filter((option) => formToAdd.tags.some((tag) => tag.id === option.value))}
              onChange={(selectedOptions) => {
                const options = selectedOptions || [];
                setFormToAdd((prev: any) => ({
                  ...prev,
                  tags: options.map((option) => ({
                    id: option.value,
                    name: option.label,
                    color: option.color as ColorVariant,
                    subcategory: option.subcategory,
                  })),
                }));
              }}
              isRequired
            />
          </div>
        </div>
      </ExpandableFormCard>

      <GenericCard sClassExtra="flex-grow">
        <GenericTable<FormDTO>
          topContentExtras={<div className="flex items-center justify-between mb-4">{customTagsFilter()}</div>}
          data={filteredForms}
          columns={columns}
          initialVisibleColumns={["formName", "tags", "numberFields", "createdAt", "actions", "openUserFormModal"]}
          renderCell={renderCell}
          searchField="formName"
          defaultRowsPerPage={10}
          defaultSortColumn="formName"
          defaultSortDirection="ascending"
        />
      </GenericCard>

      {/* Modal confirmación eliminación de formulario*/}
      <ConfirmActionModal
        isOpen={isOpenModalDelete}
        onOpenChange={changeOpenModalDelete}
        title={
          <div className="flex items-center gap-2 text-red-500 dark:text-red-400 text-xl font-semibold">
            <Icon icon="heroicons:trash" className="w-6 h-6" />
            {t("common:Comunes.ConfirmActionModal.Eliminar")}
          </div>
        }
        description={<Trans i18nKey="common:Comunes.ConfirmActionModal.EliminarElemento" values={{ name: deleteOption.label }} components={{ strong: <strong /> }} />}
        textToConfirm={deleteOption.label}
        onConfirm={() => handleDeleteForm(deleteOption.value)}
        onCancel={closeModalDelete}
      />
    </>
  );
}
