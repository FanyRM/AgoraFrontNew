import { useTranslation } from "react-i18next";
import { StaticFieldDTO } from "shared/interfaces/CustomFieldInterfaces";

interface FieldSubSection {
  subSectionName: string;
  fields: StaticFieldDTO[];
}
interface FieldSection {
  sectionName: string;
  subSections: FieldSubSection[];
}

// Función helper para ser usada por el componente padre
export const useFormSections = (fieldsInfoEdited: StaticFieldDTO[]) => {
  const { t } = useTranslation(["response", "common"]);
  
  const groupFieldsBySectionAndSubSection = (fields: StaticFieldDTO[]): FieldSection[] => {
    // Ordenar campos por orden
    const sortedFields = [...fields].sort((a, b) => (a.order || 0) - (b.order || 0));
    
    // Agrupar por sección
    const sectionMap = new Map<string, Map<string, StaticFieldDTO[]>>();
    
    sortedFields.forEach((field) => {
      const sectionName = field.section || t("common.General");
      const subSectionName = field.subSection || t("common.General");
      
      if (!sectionMap.has(sectionName)) {
        sectionMap.set(sectionName, new Map());
      }
      
      const subSectionMap = sectionMap.get(sectionName)!;
      if (!subSectionMap.has(subSectionName)) {
        subSectionMap.set(subSectionName, []);
      }
      
      subSectionMap.get(subSectionName)!.push(field);
    });
    
    // Convertir a estructura final
    const sections: FieldSection[] = [];
    
    sectionMap.forEach((subSectionMap, sectionName) => {
      const subSections: FieldSubSection[] = [];
      
      subSectionMap.forEach((fields, subSectionName) => {
        subSections.push({
          subSectionName,
          fields
        });
      });
      
      sections.push({
        sectionName,
        subSections
      });
    });
    
    return sections;
  };

  return groupFieldsBySectionAndSubSection(fieldsInfoEdited);
};