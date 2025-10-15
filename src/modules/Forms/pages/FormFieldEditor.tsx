import { addToast, Button, Checkbox } from "@heroui/react";
import { CustomFieldDTO, FieldVariationTypeEnum } from "@modules/forms/types/FormTypes";
import { GenericCreatableSelect } from "@components/GenericCreatableSelect";
import { GenericSelect } from "@components/GenericSelect";
import { SelectOption } from "shared/interfaces/DatatypeInterfaces";
import { renderFieldPreview } from "shared/functions/FormFunctions";
import { useTranslation } from "react-i18next";
import { CatalogDTO } from "shared/interfaces/CatalogsInterfaces";
import { useEffect, useState, useMemo } from "react";
import { GenericTextArea } from "@components/GenericTextArea";
import { RichTextEditor } from "@components/RichTextEditor";

interface FormFieldEditorProps {
  field: CustomFieldDTO;
  isEditing: boolean;
  isTemporary: boolean;
  catalogValues: CatalogDTO[];
  sectionOptions: SelectOption[];
  subSectionOptions: SelectOption[];
  translatedOptions: SelectOption[];
  fieldVariationOptions: SelectOption[];
  onFieldUpdate: (fieldId: string, property: keyof CustomFieldDTO, value: any) => void;
  onSectionOptionsUpdate: (options: SelectOption[]) => void;
  onSubSectionOptionsUpdate: (options: SelectOption[]) => void;
  onLoadVariations: (fieldId: string, fieldType: number) => void;
  onSave: () => void;
  onCancel: () => void;
  onToggleEdit: () => void;
}

export function FormFieldEditor({
  field,
  isEditing,
  isTemporary,
  catalogValues,
  sectionOptions,
  subSectionOptions,
  translatedOptions,
  fieldVariationOptions,
  onFieldUpdate,
  onSectionOptionsUpdate,
  onSubSectionOptionsUpdate,
  onLoadVariations,
  onSave,
  onCancel,
}: FormFieldEditorProps) {
  const { t } = useTranslation(["form", "common"]);

  const [catalogOptions, setCatalogOptions] = useState<SelectOption[]>([]);

  const typeConfig = translatedOptions.find((opt) => opt.value === field.type?.toString());

  // Filtrar las opciones de variación según el tipo de campo
  const filteredVariationOptions = useMemo(() => {
    if (!fieldVariationOptions || fieldVariationOptions.length === 0) {
      return [];
    }
    if (field.type === 0) {
      return fieldVariationOptions.filter((opt) => {
        const value = parseInt(opt.value);
        return value === FieldVariationTypeEnum.NormalText ||
          value === FieldVariationTypeEnum.RichText ||
          value === FieldVariationTypeEnum.RichTextStatic ||
          value === FieldVariationTypeEnum.FeedbackText;
      });
    } else if (field.type === 9) {
      return fieldVariationOptions.filter((opt) => {
        const value = parseInt(opt.value);
        return (
          value === FieldVariationTypeEnum.UniqueSelection ||
          value === FieldVariationTypeEnum.UniqueSelectionList ||
          value === FieldVariationTypeEnum.MultipleSelection ||
          value === FieldVariationTypeEnum.MultipleSelectionList
        );
      });
    }
    return fieldVariationOptions;
  }, [field.type, fieldVariationOptions]);
  useEffect(() => {
    const catalogData: SelectOption[] = catalogValues.map((catalog: any) => ({
      value: catalog.id,
      label: catalog.name,
    }));
    setCatalogOptions(catalogData);
  }, [catalogValues]);

  useEffect(() => {
    if (field.type !== undefined && field.type !== null && field.type >= 0) {
      onLoadVariations(field.id, field.type);
    }
  }, [field.type]);

  return (
    <div className="mt-5 mb-3 space-y-6">
      {/* Vista previa solo para campos existentes */}
      {!isTemporary && (
        <div className="p-4 bg-gray-20 dark:bg-[#18191a] rounded-xl border border-gray-200 dark:border-gray-500">
          <div className="text-xs text-gray-500 dark:text-gray-400 mb-3 font-medium uppercase tracking-wide">{t("FormEdit.VistaPreviaCampo")}</div>
          {renderFieldPreview(t, field, catalogOptions)}
        </div>
      )}

      {/* Formulario de edición */}
      <div className="p-4 bg-gray-20 dark:bg-[#18191a] rounded-xl border border-gray-200 dark:border-gray-500 space-y-6">
        <div className="flex items-center justify-between mb-4">
          <div className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wide">
            {isTemporary ? t("FormEdit.NuevoCampo") : t("FormEdit.InformacionCampo")}
          </div>

          {/* Botones de acción */}
          {!isTemporary && (
            <div className="flex gap-2">
              <Button size="sm" color="success" variant="flat" onPress={onSave}>
                {t("common:Comunes.Acciones.Guardar")}
              </Button>
              <Button size="sm" color="default" variant="flat" onPress={onCancel}>
                {t("common:Comunes.Cancelar")}
              </Button>
            </div>
          )}
        </div>

        {/* Seccion y SubSeccion en la misma linea  */}
        <div className="flex gap-4">
          {/* Sección */}
          <div className="flex flex-col gap-1 w-1/2">
            <label className="text-xs font-medium text-gray-500 dark:text-white tracking-wide">{t("common:Comunes.Campos.Seccion")}</label>
            <GenericCreatableSelect
              options={sectionOptions}
              value={field.section ? { value: field.section, label: field.section } : null}
              onChange={(selected) => onFieldUpdate(field.id, "section", selected?.value || "")}
              onCreateOption={(inputValue: string) => {
                const newSection: SelectOption = { value: inputValue, label: inputValue };
                onSectionOptionsUpdate([...sectionOptions, newSection]);
                onFieldUpdate(field.id, "section", inputValue);
              }}
              disableColorFeatures
              placeholder={t("FormEdit.SeleccionarSeccion")}
              isValidNewOption={(inputValue, _selectValue, selectOptions) => {
                const trimmed = inputValue.trim();
                return trimmed.length > 0 && !selectOptions.some((opt) => opt.value.toLowerCase() === trimmed.toLowerCase());
              }}
              getNewOptionData={(inputValue) => ({ value: inputValue.trim(), label: inputValue.trim() })}
            />
          </div>

          {/* SubSeccion */}
          <div className="flex flex-col gap-1 w-1/2">
            <label className="text-xs font-medium text-gray-500 dark:text-white tracking-wide">{t("common:Comunes.Campos.SubSeccion")}</label>
            <GenericCreatableSelect
              options={subSectionOptions}
              value={field.subSection ? { value: field.subSection, label: field.subSection } : null}
              onChange={(selected) => onFieldUpdate(field.id, "subSection", selected?.value || "")}
              onCreateOption={(inputValue: string) => {
                const newSubSection: SelectOption = { value: inputValue, label: inputValue };
                onSubSectionOptionsUpdate([...subSectionOptions, newSubSection]);
                onFieldUpdate(field.id, "subSection", inputValue);
              }}
              disableColorFeatures
              placeholder={t("FormEdit.SeleccionarSeccion")}
              isValidNewOption={(inputValue, _selectValue, selectOptions) => {
                const trimmed = inputValue.trim();
                return trimmed.length > 0 && !selectOptions.some((opt) => opt.value.toLowerCase() === trimmed.toLowerCase());
              }}
              getNewOptionData={(inputValue) => ({ value: inputValue.trim(), label: inputValue.trim() })}
            />
          </div>
        </div>

        {/* Nombre del campo */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-gray-500 dark:text-white tracking-wide">{t("common:Comunes.Campos.Nombre")} *</label>
          <GenericTextArea value={field.name || ""} onValueChange={(val) => onFieldUpdate(field.id, "name", val)} isRequired showCounter className="w-full" />
        </div>
        {/* Tipo de campo y Variación — en la misma línea */}
        <div className="flex gap-4 mt-2">
          {/* Tipo de campo (columna izquierda o completa) */}
          <div
            className={`flex flex-col gap-1 ${field.type === 0 ? "w-1/2" : "w-full"
              }`}
          >
            <label className="text-xs font-medium text-gray-500 dark:text-white tracking-wide">
              {t("FormEdit.TipoCampo")} *
            </label>
            {isEditing ? (
              <GenericSelect
                options={translatedOptions}
                value={
                  typeConfig
                    ? { value: field.type?.toString() || "", label: typeConfig.label }
                    : null
                }
                onChange={(selected) => {
                  if (selected) {
                    const newType = parseInt(selected.value);
                    onFieldUpdate(field.id, "type", newType);
                    if (newType !== 9) {
                      onFieldUpdate(field.id, "catalogId", "");
                    }
                  }
                }}
                disableColorFeatures
                isDisabled
                isRequired
              />
            ) : (
              <GenericSelect
                options={translatedOptions}
                value={
                  typeConfig
                    ? { value: field.type?.toString() || "", label: typeConfig.label }
                    : null
                }
                onChange={(selected) => {
                  if (selected) {
                    const newType = parseInt(selected.value);
                    onFieldUpdate(field.id, "type", newType);
                    if (newType !== 9) {
                      onFieldUpdate(field.id, "catalogId", "");
                    }
                  }
                }}
                disableColorFeatures
                isRequired
              />
            )}
          </div>

          {/* Variación (solo se muestra si type === 0) */}
          {field.type === 0 && (
            <div className="flex flex-col gap-1 w-1/2">
              <label className="text-xs font-medium text-gray-500 dark:text-white tracking-wide">
                {t("FormEdit.Variacion")} *
              </label>
              <GenericSelect
                options={filteredVariationOptions}
                value={
                  filteredVariationOptions.find(
                    (opt) => parseInt(opt.value) === field.fieldVariation
                  ) || null
                }
                onChange={(selected) => {
                  if (selected) {
                    onFieldUpdate(field.id, "fieldVariation", parseInt(selected.value));
                  }
                }}
                placeholder={t("FormEdit.VariacionSelect")}
                disableColorFeatures
              />
            </div>
          )}
        </div>
        {/* RICH TEXT EDITOR PARA RichTextStatic */}
        {field.fieldVariation === FieldVariationTypeEnum.RichTextStatic && (
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-500 dark:text-white tracking-wide">
              Contenido del texto
            </label>
            <RichTextEditor
              value={field.staticValue || ""}
              onChange={(e) => onFieldUpdate(field.id, "staticValue", e.target.value)}
              showToolbar={true}
            />
          </div>
        )}


        {/* VARIACIÓN Y CATÁLOGO PARA CUSTOMCATALOG (tipo 9) Y tipo 0 */}
        {(field.type === 9) && (
          <div className="flex gap-4 mt-2">
            {/* SELECT DE VARIACIONES */}
            <div className="flex flex-col gap-1 w-1/2">
              <label className="text-xs font-medium text-gray-500 dark:text-white tracking-wide">
                {t("FormEdit.Variacion")} *
              </label>
              <GenericSelect
                options={filteredVariationOptions}
                value={filteredVariationOptions.find((opt) => parseInt(opt.value) === field.fieldVariation) || null}
                onChange={(selected) => {
                  if (selected) {
                    onFieldUpdate(field.id, "fieldVariation", parseInt(selected.value));
                  }
                }}
                placeholder={t("FormEdit.VariacionSelect")}
                isRequired={field.type === 9}
                disableColorFeatures
              />
            </div>

            {/* SELECT DE CATÁLOGO - Solo para tipo 9 */}
            {field.type === 9 && (
              <div className="flex flex-col gap-1 w-1/2">
                <label className="text-xs font-medium text-gray-500 dark:text-white tracking-wide">
                  {t("FormEdit.Catalogo")} *
                </label>
                <GenericSelect
                  options={catalogOptions}
                  value={catalogOptions.find((opt) => opt.value === field.catalogId) || null}
                  onChange={(selected) => {
                    if (selected) {
                      const selectedCatalog = catalogValues.find((c) => c.id === selected.value);
                      if (!selectedCatalog?.values || selectedCatalog.values.length === 0) {
                        addToast({
                          title: t("common:Comunes.Respuestas.InformacionSistema"),
                          description: t("FormEdit.Toaster.CatalogVacio"),
                          color: "warning",
                        });
                        onFieldUpdate(field.id, "catalogId", "");
                        return;
                      }
                    }
                    onFieldUpdate(field.id, "catalogId", selected?.value || "");
                  }}
                  placeholder={t("FormEdit.SeleccionarCatalogo")}
                  isRequired
                  disableColorFeatures
                />
                {!field.catalogId && (
                  <p className="text-red-500 dark:text-red-400 text-sm mt-1">
                    {t("FormEdit.Errors.CatalogoRequerido")}
                  </p>
                )}
              </div>
            )}
          </div>
        )}


        {/* Campo obligatorio */}
        {field.fieldVariation !== FieldVariationTypeEnum.RichTextStatic && (
          <div className="flex items-center gap-2">
            <Checkbox
              isSelected={field.isRequired}
              onValueChange={(checked) => onFieldUpdate(field.id, "isRequired", checked)}
              classNames={{
                label: "text-sm font-medium text-gray-700 dark:text-gray-300",
              }}
            >
              {t("common:Comunes.Campos.CampoObligatorio")}
            </Checkbox>
          </div>
        )}
      </div>
    </div >
  );
}
