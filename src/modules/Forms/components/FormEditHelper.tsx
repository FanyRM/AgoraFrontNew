import { CustomFieldDTO } from "@modules/forms/types/FormTypes";
import { SelectOption } from "shared/interfaces/DatatypeInterfaces";
import { SelectOptionsFieldsWithIcons } from "shared/interfaces/CustomFieldInterfaces";
import { generateId } from "shared/functions/FormFunctions";
import { addToast } from "@heroui/react";
import { CheckSquare, Star, Type } from "lucide-react";
import { Icon } from "@iconify/react/dist/iconify.js";

interface SectionOrder {
  [sectionName: string]: number;
}

// Función para obtener campos con orden global
export const getFieldsWithGlobalOrder = (
  formFields: CustomFieldDTO[],
  sectionOrder: SectionOrder
) => {
  const sections: { [key: string]: CustomFieldDTO[] } = {};
  const noSectionFields: CustomFieldDTO[] = [];

  formFields.forEach((field) => {
    const sectionName = field.section?.trim();
    if (sectionName && sectionName !== "") {
      if (!sections[sectionName]) {
        sections[sectionName] = [];
      }
      sections[sectionName].push(field);
    } else {
      noSectionFields.push(field);
    }
  });

  Object.keys(sections).forEach((sectionName) => {
    sections[sectionName].sort((a, b) => (a.order || 0) - (b.order || 0));
  });

  noSectionFields.sort((a, b) => (a.order || 0) - (b.order || 0));

  const sortedSectionNames = Object.keys(sections).sort((a, b) => {
    const orderA = sectionOrder[a] || 999;
    const orderB = sectionOrder[b] || 999;
    return orderA - orderB;
  });

  const fieldsWithGlobalOrder: (CustomFieldDTO & { globalOrder: number; sectionName?: string })[] = [];
  let globalCounter = 1;

  if (noSectionFields.length > 0) {
    noSectionFields.forEach((field) => {
      fieldsWithGlobalOrder.push({
        ...field,
        globalOrder: globalCounter++,
        sectionName: "general",
      });
    });
  }

  sortedSectionNames.forEach((sectionName) => {
    sections[sectionName].forEach((field) => {
      fieldsWithGlobalOrder.push({
        ...field,
        globalOrder: globalCounter++,
        sectionName,
      });
    });
  });

  return {
    fieldsWithGlobalOrder,
    sections: { ...sections, "general": noSectionFields } as { [key: string]: CustomFieldDTO[] },
    sortedSectionNames,
  };
};

// Función para obtener campos por sección
export const getFieldsBySection = (formFields: CustomFieldDTO[], sectionOrder: SectionOrder) => {
  const { fieldsWithGlobalOrder, sections } = getFieldsWithGlobalOrder(formFields, sectionOrder);
  return { sections, noSectionFields: sections["general"] || [], fieldsWithGlobalOrder };
};

// Aplicar filtros a los campos
export const getFilteredFields = (
  formFields: CustomFieldDTO[],
  sectionOrder: SectionOrder,
  sectionFilter: string | null
) => {
  const { fieldsWithGlobalOrder } = getFieldsBySection(formFields, sectionOrder);

  if (!sectionFilter) {
    return fieldsWithGlobalOrder;
  }

  if (sectionFilter === "general") {
    return fieldsWithGlobalOrder.filter((field) => !field.section || field.section.trim() === "");
  }

  return fieldsWithGlobalOrder.filter((field) => field.section === sectionFilter);
};

// Función para obtener las pestañas disponibles
export const getAvailableTabs = (
  t: any,
  formFields: CustomFieldDTO[],
  sectionOrder: SectionOrder
) => {
  const { sections, noSectionFields } = getFieldsBySection(formFields, sectionOrder);
  const tabs = [];

  // Pestaña "Todos"
  tabs.push({
    key: "all",
    label: t("FormEdit.TodasLasSecciones"),
    count: formFields.length,
    icon: <Icon icon="heroicons:queue-list" className="w-4 h-4" />,
  });

  // Pestaña "Sin sección" si hay campos sin sección
  if (noSectionFields.length > 0) {
    tabs.push({
      key: "general",
      label: t("FormEdit.general"),
      count: noSectionFields.length,
      icon: <Icon icon="heroicons:minus" className="w-4 h-4" />,
    });
  }

  // Pestañas de secciones ordenadas
  const sortedSections = Object.keys(sections)
    .filter((key) => key !== "general")
    .sort((a, b) => {
      const orderA = sectionOrder[a] || 999;
      const orderB = sectionOrder[b] || 999;
      return orderA - orderB;
    });

  sortedSections.forEach((sectionName) => {
    tabs.push({
      key: sectionName,
      label: sectionName,
      count: sections[sectionName].length,
      icon: <Icon icon="heroicons:folder" className="w-4 h-4" />,
    });
  });

  return tabs;
};

// Función para obtener los campos a mostrar según la pestaña activa
export const getFieldsToShow = (
  activeTab: string,
  formFields: CustomFieldDTO[],
  sectionOrder: SectionOrder,
  sectionFilter: string | null
) => {
  const filteredFields = getFilteredFields(formFields, sectionOrder, sectionFilter);

  switch (activeTab) {
    case "all":
      return filteredFields;
    case "general":
      return filteredFields.filter((field) => !field.section || field.section.trim() === "");
    default:
      return filteredFields.filter((field) => field.section === activeTab);
  }
};

// Función auxiliar para reordenar
export const reorder = <T,>(list: T[], startIndex: number, endIndex: number) => {
  const result = Array.from(list);
  const [removed] = result.splice(startIndex, 1);
  result.splice(endIndex, 0, removed);
  return result;
};

// Función para obtener campos predefinidos
export const getPredefinedFields = (t: any) => [
  {
    id: "rating-5",
    type: "2",
    label: t("FormEdit.CamposPredefinidos.Calificacion1a5"),
    icon: <Star className="w-4 h-4" />,
    color: "text-blue-600",
    bgColor: "bg-blue-50 dark:bg-blue-900/30",
    borderColor: "border-blue-200 dark:border-blue-700",
  },
  {
    id: "rating-10",
    type: "2",
    label: t("FormEdit.CamposPredefinidos.Calificacion1a10"),
    icon: <Star className="w-4 h-4" />,
    color: "text-blue-600",
    bgColor: "bg-blue-50 dark:bg-blue-900/30",
    borderColor: "border-blue-200 dark:border-blue-700",
  },
  {
    id: "satisfaction",
    type: "1",
    label: t("FormEdit.CamposPredefinidos.EstaSatisfecho"),
    icon: <CheckSquare className="w-4 h-4" />,
    color: "text-blue-600",
    bgColor: "bg-blue-50 dark:bg-blue-900/30",
    borderColor: "border-blue-200 dark:border-blue-700",
  },
  {
    id: "comments",
    type: "0",
    label: t("FormEdit.CamposPredefinidos.Comentarios"),
    icon: <Type className="w-4 h-4" />,
    color: "text-blue-600",
    bgColor: "bg-blue-50 dark:bg-blue-900/30",
    borderColor: "border-blue-200 dark:border-blue-700",
  },
];

// Función para validar campos
export const validateField = (field: CustomFieldDTO, t: any) => {
  if (!field.name.trim()) {
    addToast({
      title: t("common:Comunes.Respuestas.Error"),
      description: t("common:Comunes.Respuestas.FaltaInformacion"),
      color: "primary",
    });
    return false;
  }

  if (field.type === 9 && !field.catalogId) {
    addToast({
      title: t("common:Comunes.Respuestas.InformacionSistema"),
      description: t("FormEdit.Errors.CampoFaltanDatos"),
      color: "primary",
    });
    return false;
  }

  return true;
};

// Función para crear un nuevo campo temporal
export const createTempField = (activeTab: string, t: any): CustomFieldDTO => {
  const tempId = `temp_${generateId()}`;
  return {
    id: tempId,
    name: t("FormEdit.NuevoCampo"),
    section: activeTab !== "all" && activeTab !== "general" ? activeTab : "",
    type: 1,
    order: 0,
    isRequired: false,
  };
};

// Función para obtener opciones traducidas
export const getTranslatedOptions = (t: any): SelectOption[] => {
  return SelectOptionsFieldsWithIcons.map((item) => ({
    ...item,
    label: t("common:Comunes." + item.label),
  }));
};