import { ActionButton } from "@components/ActionButton";
import { addToast, Input, Tooltip, useDisclosure } from "@heroui/react";
import { ChipTag } from "@components/ChipTag";
import { colorHexMap, colorTranslationKeys, ColorVariant, listColors } from "shared/interfaces/ColorInterfaces";
import { ConfirmActionModal } from "@components/ConfirmActionModal";
import { CustomTag, NewTag } from "../../../shared/interfaces/CustomTagInterfaces";
import { CustomTagRequest, TagCategories } from "../types/TenantTypes";
import { GenericCard } from "@components/GenericCard";
import { GenericSelect } from "@components/GenericSelect";
import { GenericTable } from "@components/GenericTable";
import { Icon } from "@iconify/react/dist/iconify.js";
import { ReactNode, useEffect, useMemo, useState } from "react";
import { SelectOption } from "shared/interfaces/DatatypeInterfaces";
import { Trans, useTranslation } from "react-i18next";
import { TFunction } from "i18next";
import { MultiColorSelect } from "@components/MultiColorSelect";
import { FilterConfig, useTableFilters } from "hooks/useFilters";
import { ExpandableFormCard } from "@components/ExpandableFormCard";
import { useTenantTagsAPI } from "@api/endpoints/tenantTags.api";
import { GenericCreatableSelect } from "@components/GenericCreatableSelect";

export function TagsConfiguracion() {
  const { t } = useTranslation(["tenant", "common"]);
  const { createTenantTag, getAllTenantTags, deleteTenantTag } = useTenantTagsAPI();

  const [customerTagsData, setCustomerTagsData] = useState<CustomTag[]>([]);
  const [newTag, setNewTag] = useState<CustomTag>(NewTag());
  const [fieldToDelete, setFieldToDelete] = useState<Record<string, string>>();
  const [subcategoryFilterOptions, setSubcategoryFilterOptions] = useState<SelectOption[]>([]);

  const [subcategoryOptions, setSubcategoryOptions] = useState<SelectOption[]>([]);
  const [isTagFormExpanded, setIsTagFormExpanded] = useState(false);
  const [showTagPreview, setShowTagPreview] = useState(false);
  const [reloadTable, setReloadTable] = useState<boolean>(false);

  const { isOpen, onOpen, onOpenChange, onClose } = useDisclosure();

  useEffect(() => {
    getAllCustomerTags();
  }, []);

  useEffect(() => {
    if (reloadTable) {
      getAllCustomerTags();
      setReloadTable(false);
    }
  }, [reloadTable]);
  useEffect(() => {
    const uniqueSubcategories = [
      ...new Set(
        customerTagsData
          .map((tag: CustomTag) => tag.subcategory)
          .filter((subcat: unknown): subcat is string => typeof subcat === "string" && subcat !== null && subcat.trim() !== ""),
      ),
    ] as string[];

    uniqueSubcategories.sort((a, b) => a.localeCompare(b));

    setSubcategoryOptions(
      uniqueSubcategories.map((subcategory) => ({
        value: subcategory,
        label: subcategory,
      })),
    );
  }, [customerTagsData]);

  const onSubcategoryOptionsUpdate = (newOptions: SelectOption[]) => {
    setSubcategoryOptions(newOptions);
  };

  const getTagCategoryOptions = (t: TFunction): SelectOption[] => {
    return Object.values(TagCategories)
      .filter((value) => typeof value === "number")
      .map((value) => ({
        value: value.toString(),
        label: t(`common:Comunes.TagCategories.${TagCategories[value]}`),
      }));
  };

  const convertedColorOptions: SelectOption[] = listColors.map(({ value }) => ({
    value: value,
    label: t(colorTranslationKeys[value as ColorVariant]),
    color: colorHexMap[value as keyof typeof colorHexMap],
  }));

  const categoryFilterOptions: SelectOption[] = useMemo(() => {
    return getTagCategoryOptions(t);
  }, [t]);

  const filterConfig: FilterConfig = {
    multiSelect: {
      categories: {
        field: "category",
        options: categoryFilterOptions,
      },
    },
    arrayFilters: {
      subcategories: {
        field: "subcategory",
        options: subcategoryFilterOptions,
      },
    },
  };

  const { applyFilters, createFilterHandlers } = useTableFilters<CustomTag>(filterConfig);

  const getAllCustomerTags = async () => {
    try {
      const response = await getAllTenantTags();
      const arrayTags = response.data.response;

      setCustomerTagsData(arrayTags || []);
      const uniqueSubcategories = [
        ...new Set(arrayTags.map((tag: CustomTag) => tag.subcategory).filter((subcat: unknown): subcat is string => typeof subcat === "string" && subcat !== null)),
      ] as string[];

      uniqueSubcategories.sort((a, b) => a.localeCompare(b));
      setSubcategoryFilterOptions(
        uniqueSubcategories.map((subcategory) => ({
          value: subcategory as string,
          label: subcategory as string,
        })),
      );
    } catch (error) {
      addToast({
        title: t("common:Comunes.Respuestas.Error"),
        description: t("BaseConfigurationTag.Toaster.NoSePuedeRealizarConsulta"),
        color: "danger",
      });
    }
  };

  const addCustomerTag = async (tag: CustomTag) => {
    if (!tag.name || tag.color.length === 0 || tag.category === undefined) {
      addToast({
        title: t("common:Comunes.Respuestas.InformacionSistema"),
        description: t("BaseConfigurationTag.Toaster.DescAvisoFaltanDatos"),
        color: "primary",
      });
      return;
    }
    let subcategory = "";
    if (tag.subcategory && tag.subcategory.trim()) {
      subcategory = tag.subcategory
        .trim()
        .toLowerCase()
        .replace(/^./, (char) => char.toUpperCase());
    }
    try {
      const newCustomTag: CustomTagRequest = {
        name: tag.name.trim(),
        color: tag.color.join(", "),
        category: tag.category,
        subcategory: subcategory,
      };

      await createTenantTag(newCustomTag);

      setNewTag(NewTag());
      setShowTagPreview(false);
      addToast({
        title: t("common:Comunes.Respuestas.OperacionExitosa"),
        description: t("BaseConfigurationTag.Toaster.DescTagAgregada"),
        color: "success",
      });
      setReloadTable(true);
    } catch (error) {}
  };

  const openDeleteTagModal = (id: string, name: string) => {
    setFieldToDelete({ id, name });
    onOpen();
  };

  const deleteCustomerTags = async (customerTagId: string) => {
    try {
      await deleteTenantTag(customerTagId);
      setCustomerTagsData((prevTags) => prevTags.filter((tag) => tag.id !== customerTagId));
      addToast({
        title: t("common:Comunes.Respuestas.OperacionExitosa"),
        description: t("BaseConfigurationTag.Toaster.DescTagEliminada"),
        color: "success",
      });
    } catch (error) {}
  };

  const categoryTranslationKeys: Record<TagCategories, string> = {
    [TagCategories.ReasonsForRemoval]: "ReasonsForRemoval",
    [TagCategories.Personal]: "Personal",
    [TagCategories.Forms]: "Forms",
  };

  const TagPreview = () => {
    if (!showTagPreview || !newTag.name) return null;
    const selectedCategory = newTag.category !== undefined ? getTagCategoryOptions(t).find((opt) => opt.value === newTag.category?.toString()) : null;

    return (
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600">
          <div className="flex items-center gap-2 flex-shrink-0">
            <Icon icon="heroicons:eye" className="w-4 h-4 text-gray-500" />
            <span className="text-sm text-gray-600 dark:text-gray-400">Vista previa:</span>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <ChipTag sColor={newTag.color[0] as ColorVariant}>{newTag.name}</ChipTag>
            {selectedCategory && (
              <div className="flex items-center gap-2 px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">
                <Icon icon="heroicons:folder-open" className="w-3 h-3 text-gray-500" />
                <span className="text-gray-600 dark:text-gray-300">{selectedCategory.label}</span>
              </div>
            )}
            {newTag.subcategory && <span className="text-gray-600 dark:text-gray-300 text-sm">{newTag.subcategory}</span>}
          </div>
        </div>
        <div className="text-xs text-gray-500 dark:text-gray-400 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          <span className="flex items-center gap-1">
            <Icon icon="heroicons:check" className="w-3 h-3 text-green-500" />
            {t("BaseConfigurationTag.NombreTag")}: {newTag.name}
          </span>
          {newTag.color.length > 0 && (
            <span className="flex items-center gap-1">
              <Icon icon="heroicons:check" className="w-3 h-3 text-green-500" />
              {t("common:Comunes.Campos.Color")}: {convertedColorOptions.find((opt) => opt.value === newTag.color[0])?.label}
            </span>
          )}
          {selectedCategory && (
            <span className="flex items-center gap-1">
              <Icon icon="heroicons:check" className="w-3 h-3 text-green-500" />
              {t("common:Comunes.Campos.Categoria")}: {selectedCategory.label}
            </span>
          )}
          {newTag.subcategory?.length && (
            <span className="flex items-center gap-1">
              <Icon icon="heroicons:check" className="w-3 h-3 text-green-500" />
              {t("common:Comunes.Campos.Subcategoria")}: {newTag.subcategory.trim()}
            </span>
          )}
        </div>
      </div>
    );
  };

  const handleFormCancel = () => {
    setNewTag(NewTag());
    setShowTagPreview(false);
  };

  const handleFormSubmit = () => {
    addCustomerTag(newTag);
  };

  const isTagFormValid = newTag.name && newTag.color.length > 0 && newTag.category !== undefined;

  const columnsTable = [
    { name: t("common:Comunes.Campos.Etiquetas"), uid: "tag", sortable: true },
    { name: t("common:Comunes.Campos.FechaCreacion"), uid: "createdAt" },
    { name: t("common:Comunes.Campos.Categoria"), uid: "category" },
    { name: t("common:Comunes.Campos.Subcategoria"), uid: "subcategory" },
    { name: t("common:Comunes.Campos.Acciones"), uid: "actions" },
  ];

  const renderCell = (tag: CustomTag, columnKey: string): ReactNode => {
    const cellValue = tag[columnKey as keyof CustomTag];
    switch (columnKey) {
      case "tag":
        return (
          <div className="flex items-center gap-2">
            <ChipTag sColor={tag.color.toString() as ColorVariant}>{tag.name}</ChipTag>
          </div>
        );
      case "createdAt":
        return <span className="text-sm">{new Date(tag.createdAt).toLocaleDateString()}</span>;
      case "category":
        const translationKey = categoryTranslationKeys[tag.category];
        const categoryLabel = t(`common:Comunes.TagCategories.${translationKey}`);
        return (
          <div className="flex items-center gap-2">
            <span className="text-sm">{categoryLabel}</span>
          </div>
        );
      case "actions":
        return (
          <div className="flex gap-2 justify-center">
            <ActionButton typeButton="delete" onPress={() => openDeleteTagModal(tag.id ?? "", tag.name ?? "")} />
          </div>
        );
      default:
        return cellValue as ReactNode;
    }
  };

  const selectedCategories = () => {
    const handlers = createFilterHandlers.multiSelect("categories");
    return <MultiColorSelect options={categoryFilterOptions} placeholder={t("common:Comunes.FiltrarCategoria")} value={handlers.value} onChange={handlers.onChange} />;
  };

  const selectedSubcategories = () => {
    const handlers = createFilterHandlers.arrayFilter("subcategories", subcategoryFilterOptions);
    return <MultiColorSelect value={handlers.value} onChange={handlers.onChange} placeholder={t("common:Comunes.FiltrarSubcategoria")} options={subcategoryFilterOptions} />;
  };

  const filteredTags = () => applyFilters(customerTagsData);
  return (
    <>
      <ExpandableFormCard
        title={t("BaseConfigurationTag.AddNewTag")}
        expandedDescription={t("BaseConfigurationTag.CompleteInfo")}
        collapsedDescription={t("BaseConfigurationTag.ClicktoExpand")}
        iconType="Tag"
        isExpanded={isTagFormExpanded}
        onToggleExpanded={setIsTagFormExpanded}
        onCancel={handleFormCancel}
        onSubmit={handleFormSubmit}
        submitText={t("common:Comunes.Acciones.Agregar")}
        cancelText={t("common:Comunes.ConfirmActionModal.Cancelar")}
        isSubmitDisabled={!isTagFormValid}
      >
        <div className="space-y-4 sm:space-y-6">
          {/* Nombre del Tag */}
          <div className="relative">
            <div className="flex items-center gap-2 mb-2">
              <Icon icon="heroicons:tag" className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{t("BaseConfigurationTag.NombreTag")}</span>
            </div>
            <Input
              value={newTag?.name}
              onValueChange={(e) => {
                setNewTag(
                  (prev) =>
                    ({
                      ...prev,
                      name: e,
                    }) as CustomTag,
                );
                setShowTagPreview(e.length > 0);
              }}
              type="text"
              placeholder={t("BaseConfigurationTag.NombreTag")}
              labelPlacement="outside"
              classNames={{
                inputWrapper: "border border-gray-400 dark:border-gray-800 focus-within:border-blue-500 bg-gray-10 dark:bg-default-100",
                input: "text-black dark:text-white placeholder:text-gray-900 dark:placeholder:text-gray-300",
              }}
            />
            <p className="text-xs text-red-500 mt-1">* {t("common:Comunes.NombreInmutable")}</p>
          </div>

          {/* Grid de campos - Responsivo */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Color */}
            <div className="relative">
              <div className="flex items-center gap-2 mb-2">
                <Icon icon="heroicons:swatch" className="w-4 h-4 text-gray-500" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{t("BaseConfigurationTag.SeleccionarTag")}</span>
                <span className="text-red-500">*</span>
              </div>
              <GenericSelect
                value={convertedColorOptions.find((opt) => opt.value === newTag.color[0]) ?? null}
                options={convertedColorOptions}
                placeholder={t("BaseConfigurationTag.SeleccionarTag")}
                onChange={(selected) => {
                  setNewTag((prev) => ({
                    ...prev,
                    color: selected ? [selected.value as ColorVariant] : [],
                  }));
                }}
                isRequired
              />
            </div>

            {/* Categoría */}
            <div className="relative">
              <div className="flex items-center gap-2 mb-2">
                <Icon icon="heroicons:folder-open" className="w-4 h-4 text-gray-500" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{t("BaseConfigurationTag.SeleccionarCategoria")}</span>
                <span className="text-red-500">*</span>
              </div>
              <GenericSelect
                value={getTagCategoryOptions(t).find((opt) => opt.value === newTag.category?.toString()) ?? null}
                options={getTagCategoryOptions(t)}
                placeholder={t("BaseConfigurationTag.SeleccionarCategoria")}
                onChange={(selected) => {
                  setNewTag((prev) => ({
                    ...prev,
                    ...(selected && {
                      category: Number(selected.value) as TagCategories,
                    }),
                  }));
                }}
                isRequired
              />
            </div>

            {/* Subcategoría */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Icon icon="heroicons:tag" className="w-4 h-4" />
                <span className="text-sm font-medium">{t("common:Comunes.Campos.Subcategoria")}</span>
                <Tooltip
                  content={
                    <div className="p-2 space-y-2 max-w-xs">
                      <p className="font-medium">{t("common:Comunes.Campos.Subcategoria")}</p>
                      <p className="text-sm">{t("tenant:BaseConfigurationCatalogs.TooltipTipoEtiquetaDescripcion")}</p>
                    </div>
                  }
                  placement="right"
                >
                  <Icon icon="heroicons:information-circle" className="w-4 h-4 text-gray-500" />
                </Tooltip>
              </div>

              <GenericCreatableSelect
                value={subcategoryOptions.find((opt) => opt.value === newTag.subcategory) || null}
                options={subcategoryOptions}
                onChange={(selected) => {
                  setNewTag((prev) => ({
                    ...prev,
                    subcategory: selected?.value || "",
                  }));
                }}
                onCreateOption={(inputValue: string) => {
                  //Crear nueva subcategoría
                  const trimmedValue = inputValue.trim();
                  const capitalizedValue = trimmedValue.toLowerCase().replace(/^./, (char) => char.toUpperCase());

                  const newSubcategory: SelectOption = {
                    value: capitalizedValue,
                    label: capitalizedValue,
                  };

                  //Verificar que no existe ya
                  const exists = subcategoryOptions.some((opt) => opt.value.toLowerCase() === capitalizedValue.toLowerCase());

                  if (!exists) {
                    //Actualizar las opciones disponibles
                    onSubcategoryOptionsUpdate([...subcategoryOptions, newSubcategory]);
                  }

                  //Seleccionar automáticamente la nueva subcategoría
                  setNewTag((prev) => ({
                    ...prev,
                    subcategory: capitalizedValue,
                  }));
                }}
                disableColorFeatures
                placeholder={t("common:Comunes.Campos.Subcategoria")}
                isClearable={true}
                isRequired={false} // Subcategoría es opcional
                // Validar nueva opción
                isValidNewOption={(inputValue, _selectValue, selectOptions) => {
                  const trimmed = inputValue.trim();
                  return trimmed.length > 0 && !selectOptions.some((opt) => opt.value.toLowerCase() === trimmed.toLowerCase());
                }}
                // Estructura de la nueva opción
                getNewOptionData={(inputValue) => {
                  const capitalizedValue = inputValue
                    .trim()
                    .toLowerCase()
                    .replace(/^./, (char) => char.toUpperCase());
                  return {
                    value: capitalizedValue,
                    label: capitalizedValue,
                  };
                }}
                // Personalizar mensaje de crear
                formatCreateLabel={(inputValue: string) => `Crear subcategoría "${inputValue.trim()}"`}
              />
            </div>
          </div>

          {/* Vista previa */}
          <TagPreview />
        </div>
      </ExpandableFormCard>

      {/* Tabla */}
      <GenericCard sClassExtra="flex-grow">
        <GenericTable
          topContentExtras={
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
              <div>{selectedCategories()}</div>
              <div>{selectedSubcategories()}</div>
            </div>
          }
          data={filteredTags().map((tag) => ({
            ...tag,
            id: tag.id ?? "",
          }))}
          columns={columnsTable}
          initialVisibleColumns={["tag", "createdAt", "category", "subcategory", "actions"]}
          renderCell={renderCell}
          searchField="name"
          defaultRowsPerPage={10}
          defaultSortColumn="name"
          defaultSortDirection="ascending"
        />
      </GenericCard>

      {/* Modal de confirmación */}
      {fieldToDelete && (
        <ConfirmActionModal
          isOpen={isOpen}
          onOpenChange={onOpenChange}
          title={
            <div className="flex items-center gap-2 text-red-500 dark:text-red-400 text-xl font-semibold">
              <Icon icon="heroicons:trash" className="w-6 h-6" />
              {t("common:Comunes.ConfirmActionModal.Eliminar")}
            </div>
          }
          description={<Trans i18nKey="common:Comunes.ConfirmActionModal.EliminarElemento" values={{ name: fieldToDelete.name }} components={{ strong: <strong /> }} />}
          textToConfirm={fieldToDelete.name}
          onConfirm={() => {
            deleteCustomerTags(fieldToDelete.id);
          }}
          onCancel={onClose}
        />
      )}
    </>
  );
}
