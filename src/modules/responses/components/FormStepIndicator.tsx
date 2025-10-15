import { GenericCard } from "@components/GenericCard";
import RowSteps from "@components/RowSteps";
import { useMemo } from "react";
import { addToast } from "@heroui/react";
import { useTranslation } from "react-i18next";

interface FieldSubSection {
  subSectionName: string;
  fields: any[];
}

interface FieldSection {
  sectionName: string;
  subSections: FieldSubSection[];
}

interface Props {
  sections: FieldSection[];
  currentStep: number;
  onStepChange: (step: number) => void;
  className?: string;
  color?: "primary" | "secondary" | "success" | "warning" | "danger" | "default";
  maxVisibleSteps?: number;
  onValidateSection?: (sectionIndex: number) => { isValid: boolean; invalidFields: string[] };
  onNextStep?: () => void;
}

export const FormStepIndicator = ({ sections, currentStep, onStepChange, className = "", color = "primary", maxVisibleSteps = 6, onValidateSection }: Props) => {
  const { t } = useTranslation(["response", "common"]);

  if (sections.length <= 1) {
    return null;
  }

  // Función para obtener el total de campos de una sección
  const getSectionFieldCount = (section: FieldSection): number => {
    return section.subSections.reduce((total, subSection) => total + subSection.fields.length, 0);
  };

  // Función para truncar texto SOLO cuando sea necesario (carrusel)
  const truncateTitle = (title: string, shouldTruncate: boolean, maxLength: number = 12): string => {
    if (!shouldTruncate || title.length <= maxLength) return title;

    // Intentar cortar por palabras
    const words = title.split(" ");
    if (words.length > 1) {
      let truncated = words[0];
      for (let i = 1; i < words.length; i++) {
        if ((truncated + " " + words[i]).length <= maxLength) {
          truncated += " " + words[i];
        } else {
          break;
        }
      }
      if (truncated.length < title.length) {
        return truncated + "...";
      }
    }

    // Si es una sola palabra muy larga, cortarla
    return title.substring(0, maxLength - 3) + "...";
  };

  // Función para manejar cambio de paso con validación
  const handleStepChangeWithValidation = (targetStep: number) => {
    // Si estamos intentando avanzar (no retroceder)
    if (targetStep > currentStep) {
      // Validar la sección actual antes de permitir el cambio
      if (onValidateSection) {
        const validation = onValidateSection(currentStep);

        if (!validation.isValid) {
          addToast({
            title: t("common:Comunes.Respuestas.InformacionSistema"),
            description: `${t("response:validation.completeSectionFields")}`,
            color: "primary",
          });
          return; // No permitir el cambio
        }
      }

      // Verificar si el salto es de más de una sección
      if (targetStep > currentStep + 1) {
        // Validar todas las secciones intermedias
        for (let i = currentStep; i < targetStep; i++) {
          if (onValidateSection) {
            const validation = onValidateSection(i);
            if (!validation.isValid) {
              addToast({
                title: t("common:Comunes.Respuestas.InformacionSistema"),
                description: `${t("response:validation.completeSectionFields")}`,
                color: "primary",
              });
              return; // No permitir el cambio
            }
          }
        }
      }
    }

    // Si llegamos aquí, la validación pasó o estamos retrocediendo
    onStepChange(targetStep);
  };

  // Crear los pasos para el indicador
  const createStepData = useMemo(() => {
    const shouldTruncate = sections.length > maxVisibleSteps;

    return sections.map((section, index) => {
      const fieldCount = getSectionFieldCount(section);
      const hasMultipleSubSections = section.subSections.length > 1;

      // Solo truncar si estamos en modo carrusel
      const truncatedTitle = truncateTitle(section.sectionName, shouldTruncate, 12);

      return {
        title: truncatedTitle,
        fullTitle: section.sectionName,
        originalIndex: index,
        stepNumber: index + 1,
        fieldCount,
        subSectionCount: section.subSections.length,
        hasMultipleSubSections,
      };
    });
  }, [sections, maxVisibleSteps]);

  // Lógica del carousel para mostrar solo los pasos relevantes
  const { visibleSteps, adjustedCurrentStep, startingNumber } = useMemo(() => {
    const totalSteps = sections.length;

    // Si tenemos menos o igual pasos que el máximo visible, mostrar todos
    if (totalSteps <= maxVisibleSteps) {
      return {
        visibleSteps: createStepData,
        adjustedCurrentStep: currentStep,
        startingNumber: 1,
      };
    }

    let startIndex = 0;
    let endIndex = maxVisibleSteps - 1;

    if (currentStep >= Math.floor(maxVisibleSteps / 2)) {
      startIndex = Math.min(currentStep - Math.floor(maxVisibleSteps / 2), totalSteps - maxVisibleSteps);
      endIndex = startIndex + maxVisibleSteps - 1;
    }

    const steps = createStepData.slice(startIndex, endIndex + 1);
    return {
      visibleSteps: steps,
      adjustedCurrentStep: currentStep - startIndex,
      startingNumber: startIndex + 1,
    };
  }, [sections, currentStep, maxVisibleSteps, createStepData]);

  const handleStepClick = (stepIndex: number) => {
    const originalIndex = visibleSteps[stepIndex]?.originalIndex ?? stepIndex;
    handleStepChangeWithValidation(originalIndex);
  };

  return (
    <div className={`w-full max-w-[90vw] xl:max-w-[95vw] 2xl:max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 sticky top-20 z-40 ${className}`}>
      <GenericCard>
        {/* Contenedor que usa todo el ancho disponible */}
        <div className="w-full mx-auto px-0 py-0">
          <div>
            <div className="w-full max-w-full">
              <RowSteps
                currentStep={adjustedCurrentStep}
                steps={visibleSteps}
                color={color}
                onStepChange={handleStepClick}
                hideProgressBars={false}
                stepClassName="hover:bg-gray-50/80 dark:hover:bg-gray-800/50 active:bg-gray-100 dark:active:bg-gray-700 transition-all duration-200"
                className="w-full"
                startingNumber={startingNumber}
                totalSteps={sections.length}
              />
            </div>
          </div>
        </div>
      </GenericCard>
    </div>
  );
};
