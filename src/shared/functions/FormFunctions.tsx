import { Archive, Calendar, CheckSquare, File, Hash, Image, List, Type } from "lucide-react";
import { Checkbox, Input } from "@heroui/react";
import { CustomFieldDTO } from "@modules/forms/types/FormTypes";
import { GenericCreatableSelect } from "@components/GenericCreatableSelect";
import { GenericSelect } from "@components/GenericSelect";
import { SelectOption } from "shared/interfaces/DatatypeInterfaces";
import { FieldTypeEnum, SelectOptionsFieldsWithIcons } from "shared/interfaces/CustomFieldInterfaces";
import { TFunction } from "i18next";

export const generateId = () => Math.random().toString(36).substr(2, 9);

export const getTypeIcon = (type: FieldTypeEnum | undefined) => {
  if (type === undefined) return <Type className="w-4 h-4" />;

  switch (type) {
    case FieldTypeEnum.String:
      return <Type className="w-4 h-4 text-blue-500" />;
    case FieldTypeEnum.Boolean:
      return <CheckSquare className="w-4 h-4 text-green-500" />;
    case FieldTypeEnum.Integer:
      return <Hash className="w-4 h-4 text-orange-500" />;
    case FieldTypeEnum.Decimal:
      return <Hash className="w-4 h-4 text-purple-500" />;
    case FieldTypeEnum.Date:
    case FieldTypeEnum.Datetime:
      return <Calendar className="w-4 h-4 text-yellow-500" />;
    case FieldTypeEnum.Image:
      return <Image className="w-4 h-4 text-pink-500" />;
    case FieldTypeEnum.Archive:
      return <Archive className="w-4 h-4 text-gray-500" />;
    case FieldTypeEnum.CustomCatalog:
      return <List className="w-4 h-4 text-indigo-500" />;
    default:
      return <Type className="w-4 h-4" />;
  }
};

export const mapTranslatedOptions = (t: TFunction): SelectOption[] =>
  SelectOptionsFieldsWithIcons.map((item) => ({
    ...item,
    value: item.value.toString(),
    label: t(`common:Comunes.${item.label}`),
  }));

export const renderFieldPreview = (t: TFunction, field: CustomFieldDTO, catalogOptions: SelectOption[]) => {
  const typeConfig = mapTranslatedOptions(t).find((opt) => opt.value === field.type?.toString());

  switch (field.type?.toString()) {
    case "0":
      return (
        <input
          className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder={t("form:FormEdit.VistaPreviaTexto")}
          disabled
        />
      );
    case "2":
    case "3":
    case "4":
      return (
        <input
          type="number"
          className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="0"
          disabled
        />
      );
    case "1":
      return (
        <div className="flex items-center gap-3">
          <input type="checkbox" className="w-4 h-4 text-blue-600 rounded" disabled />
          <span className="text-gray-700 dark:text-gray-300">{t("form:FormEdit.SiNo")}</span>
        </div>
      );
    case "5":
      return (
        <input type="date" className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100" disabled />
      );
    case "6":
      return (
        <input
          type="datetime-local"
          className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
          disabled
        />
      );
    case "7":
      return (
        <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center bg-gray-50 dark:bg-gray-700">
          <Image className="w-8 h-8 mx-auto text-gray-400 dark:text-gray-500 mb-2" />
          <span className="text-gray-500 dark:text-gray-400">{t("form:FormEdit.SubirImagen")}</span>
        </div>
      );
    case "8":
      return (
        <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center bg-gray-50 dark:bg-gray-700">
          <File className="w-8 h-8 mx-auto text-gray-400 dark:text-gray-500 mb-2" />
          <span className="text-gray-500 dark:text-gray-400">{t("form:FormEdit.SubirArchivo")}</span>
        </div>
      );
    case "9":
      const selectedCatalog = catalogOptions.find((opt) => opt.value === field.catalogId);
      return (
        <div>
          <select className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100" disabled>
            <option value="">{selectedCatalog ? selectedCatalog.label : t("form:FormEdit.SeleccionarCatalogo")}</option>
          </select>
          {!field.catalogId && <p className="text-red-500 dark:text-red-400 text-xs mt-1">{t("form:FormEdit.Errors.CatalogoNoSeleccionado")}</p>}
        </div>
      );
    default:
      return <div className="text-gray-500 dark:text-gray-400 italic">{t("form:FormEdit.VistaPreviaNoDisponible", { tipo: (typeConfig?.label as any) || field.type })}</div>;
  }
};

export const renderFieldInfoSection = (t: TFunction, field: CustomFieldDTO, catalogOptions: SelectOption[], translatedOptions: SelectOption[]) => {
  const typeConfig = translatedOptions.find((opt) => opt.value === field.type?.toString());
  const selectedCatalog = catalogOptions.find((opt) => opt.value === field.catalogId);

  return (
    <div className="space-y-4 mt-6 pt-6 border-t border-gray-200 dark:border-gray-600">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-gray-50  dark:bg-[#18191a] p-4 rounded-lg">
          <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2 block">{t("common:Comunes.Campos.Nombre")}</label>
          <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">{field.name || t("form:FormEdit.SinNombre")}</div>
        </div>

        <div className="bg-gray-50  dark:bg-[#18191a] p-4 rounded-lg">
          <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2 block">{t("common:Comunes.Campos.Seccion")}</label>
          <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">{field.section || t("form:FormEdit.SinNombre")}</div>
        </div>

        <div className="bg-gray-50  dark:bg-[#18191a]  p-4 rounded-lg">
          <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2 block">{t("form:FormEdit.TipoCampo")}</label>
          <div className="flex items-center gap-2">
            {getTypeIcon(field.type)}
            <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">{typeConfig?.label || t("form:FormEdit.TipoDesconocido")}</span>
          </div>
        </div>

        <div className="bg-gray-50  dark:bg-[#18191a]  p-4 rounded-lg">
          <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2 block">{t("common:Comunes.Campos.CampoObligatorio")}</label>
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${field.isRequired ? "bg-red-500" : "bg-gray-400"}`} />
            <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">{field.isRequired ? t("common:Comunes.Si") : t("common:Comunes.No")}</span>
          </div>
        </div>

        {field.type === 9 && (
          <div className="bg-gray-50  dark:bg-[#18191a]  p-4 rounded-lg col-span-full">
            <label className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2 block">{t("form:FormEdit.Catalogo")}</label>
            <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">{selectedCatalog?.label || t("form:FormEdit.NoCatalogoSeleccionado")}</div>
          </div>
        )}
      </div>
    </div>
  );
};

export const renderEditableFieldInfoSection = (
  t: TFunction,
  field: CustomFieldDTO,
  catalogOptions: SelectOption[],
  sectionOptions: SelectOption[],
  translatedOptions: SelectOption[],
  updateFieldProperty: (fieldId: string, property: keyof CustomFieldDTO, value: any) => void,
  setSectionOptions: React.Dispatch<React.SetStateAction<SelectOption[]>>,
) => {
  return (
    <div className="space-y-4 mt-6 pt-6 border-t border-gray-200 dark:border-gray-600">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Campo Nombre */}
        <div className="bg-gray-50 dark:bg-[#18191a] p-4 rounded-lg">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-500 dark:text-white tracking-wide">{t("common:Comunes.Campos.Nombre")}</label>
            <Input
              labelPlacement="outside"
              value={field.name || ""}
              onChange={(e) => updateFieldProperty(field.id, "name", e.target.value)}
              classNames={{
                label: "text-xs text-gray-500 dark:text-gray-400 tracking-wide",
                input: "text-sm font-semibold text-gray-900 dark:text-gray-100",
              }}
              isRequired
            />
          </div>
        </div>

        {/* Campo Sección */}
        <div className="bg-gray-50 dark:bg-[#18191a] p-4 rounded-lg">
          <GenericCreatableSelect
            options={sectionOptions}
            value={
              field.section
                ? {
                    value: field.section,
                    label: field.section,
                  }
                : null
            }
            onChange={(selected) => {
              if (selected) {
                updateFieldProperty(field.id, "section", selected.value);
              } else {
                updateFieldProperty(field.id, "section", undefined);
              }
            }}
            onCreateOption={(inputValue: string) => {
              const newSection: SelectOption = {
                value: inputValue,
                label: inputValue,
              };

              setSectionOptions((prev: SelectOption[]) => [...prev, newSection]);

              updateFieldProperty(field.id, "section", inputValue);
            }}
            label={t("common:Comunes.Campos.Seccion")}
            disableColorFeatures={true}
            placeholder={t("FormEdit.SeleccionarSeccion")}
            isValidNewOption={(inputValue: string, _selectValue: SelectOption[], selectOptions: SelectOption[]) => {
              const trimmedInput = inputValue.trim();
              return trimmedInput.length > 0 && !selectOptions.some((option) => option.value.toLowerCase() === trimmedInput.toLowerCase());
            }}
            getNewOptionData={(inputValue: string) => ({
              value: inputValue.trim(),
              label: inputValue.trim(),
            })}
          />
        </div>

        {/* Tipo de Campo */}
        <div className="bg-gray-50 dark:bg-[#18191a] p-4 rounded-lg">
          <GenericSelect
            options={translatedOptions.map((opt) => ({
              value: opt.value,
              label: opt.label,
            }))}
            value={
              field.type
                ? {
                    value: field.type.toString(),
                    label: translatedOptions.find((opt) => opt.value === field.type?.toString())?.label || "",
                  }
                : null
            }
            onChange={(selected) => {
              if (selected) {
                const newType = parseInt(selected.value);
                updateFieldProperty(field.id, "type", newType);
                // Si cambia a un tipo que no es catálogo, limpiar catalogId
                if (newType !== 9) {
                  updateFieldProperty(field.id, "catalogId", "");
                }
              }
            }}
            label={t("form:FormEdit.TipoCampo")}
            disableColorFeatures={true}
            placeholder={t("form:FormEdit.SeleccionarSeccion")}
          />
        </div>

        {/* Campo Obligatorio */}
        <div className="bg-gray-50 dark:bg-[#18191a] p-4 rounded-lg">
          <div className="flex flex-col gap-2">
            <label className="text-xs font-medium text-gray-500 dark:text-gray-400 tracking-wide">{t("common:Comunes.Campos.CampoObligatorio")}</label>
            <Checkbox
              isSelected={field.isRequired || false}
              onValueChange={(checked) => updateFieldProperty(field.id, "isRequired", checked)}
              color="primary"
              classNames={{
                wrapper: "group-data-[selected=true]:bg-red-500",
              }}
            >
              <span className="text-sm font-semibold text-gray-900 dark:text-gray-100 ml-2">{field.isRequired ? t("common:Comunes.Si") : t("common:Comunes.No")}</span>
            </Checkbox>
          </div>
        </div>

        {/* Catálogo */}
        {field.type === 9 && (
          <div className="bg-gray-50 dark:bg-[#18191a] p-4 rounded-lg col-span-full">
            <GenericSelect
              options={catalogOptions.map((opt) => ({
                value: opt.value,
                label: opt.label,
              }))}
              value={
                field.catalogId
                  ? {
                      value: field.catalogId,
                      label: catalogOptions.find((opt) => opt.value === field.catalogId)?.label || "",
                    }
                  : null
              }
              onChange={(selected) => {
                updateFieldProperty(field.id, "catalogId", selected?.value || undefined);
              }}
              label={t("form:FormEdit.Catalogo")}
              disableColorFeatures={true}
              placeholder={t("form:FormEdit.SeleccionarCatalogo")}
              isClearable={true}
            />
          </div>
        )}
      </div>
    </div>
  );
};
