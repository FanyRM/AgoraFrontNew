import { useTranslation } from "react-i18next";
import { Card, Button } from "@heroui/react";
import { GenericInput } from "@components/GenericInput";
import { GenericTextArea } from "@components/GenericTextArea";
import { FieldTypeEnum, StaticFieldDTO } from "shared/interfaces/CustomFieldInterfaces";
import { CatalogDTO } from "shared/interfaces/CatalogsInterfaces";
import { FieldVariationTypeEnum } from "@modules/forms/types/FormTypes";
import { useRef, useEffect, useState } from "react";
import { Icon } from "@iconify/react/dist/iconify.js";
import { GenericModal } from "@components/GenericModal";
import { InputRichText } from "@components/input-components/InputRich";

interface FieldSubSection {
  subSectionName: string;
  fields: StaticFieldDTO[];
}

interface FieldSection {
  sectionName: string;
  subSections: FieldSubSection[];
}

interface Props {
  catalogList: CatalogDTO[];
  fieldsInfoEdited: StaticFieldDTO[];
  setFieldsInfoEdited: React.Dispatch<React.SetStateAction<StaticFieldDTO[]>>;
  readOnly?: boolean;
  currentStep?: number;
  onStepChange?: (step: number) => void;
  completionProgress: number;
  onSubmit?: () => void;
  validationErrors?: Set<string>;
  onValidateSection?: (sectionIndex: number) => { isValid: boolean; invalidFields: string[] };
  onNextStep?: () => void;
  showModalAlert?: Boolean;
}

export const RenderSequentialFields = ({
  catalogList,
  fieldsInfoEdited,
  currentStep = 0,
  onStepChange,
  setFieldsInfoEdited,
  readOnly = false,
  validationErrors = new Set(),
  onNextStep,
  showModalAlert,
}: Props) => {
  const { t } = useTranslation(["response", "common"]);
  const fieldRefs = useRef<Map<string, HTMLElement>>(new Map());
  const [isWarningModalOpen, setIsWarningModalOpen] = useState(false);
  const registerFieldRef = (fieldKey: string, element: HTMLElement | null) => {
    if (element) {
      fieldRefs.current.set(fieldKey, element);
    } else {
      fieldRefs.current.delete(fieldKey);
    }
  };

  useEffect(() => {
    if (showModalAlert) {
      setIsWarningModalOpen(true);
    }
  }, [showModalAlert]);

  const scrollToFirstError = () => {
    const errorFieldKeys = Array.from(validationErrors);
    if (errorFieldKeys.length > 0) {
      const firstErrorField = fieldRefs.current.get(errorFieldKeys[0]);
      if (firstErrorField) {
        firstErrorField.scrollIntoView({
          behavior: "smooth",
          block: "center",
          inline: "nearest",
        });
        const inputElement = firstErrorField.querySelector("input, select, textarea") as HTMLElement;
        if (inputElement && inputElement.focus) {
          setTimeout(() => inputElement.focus(), 300);
        }
      }
    }
  };

  useEffect(() => {
    if (validationErrors.size > 0) {
      setTimeout(scrollToFirstError, 100);
    }
  }, [validationErrors]);

  const createSectionsWithSubSections = (): FieldSection[] => {
    const sortedFields = [...fieldsInfoEdited].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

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

    const sections: FieldSection[] = [];
    sectionMap.forEach((subSectionMap, sectionName) => {
      const subSections: FieldSubSection[] = [];
      subSectionMap.forEach((fields, subSectionName) => {
        subSections.push({
          subSectionName,
          fields,
        });
      });

      sections.push({
        sectionName,
        subSections,
      });
    });

    return sections;
  };

  const sections = createSectionsWithSubSections();

  const getSectionFieldCount = (section: FieldSection): number => {
    return section.subSections.reduce((total, subSection) => total + subSection.fields.length, 0);
  };

  const handleStepChange = (newStep: number) => {
    if (newStep > currentStep && onNextStep) {
      onNextStep();
    } else if (newStep < currentStep && onStepChange) {
      onStepChange(newStep);
    } else if (onStepChange) {
      onStepChange(newStep);
    }
  };

  const renderSection = (section: FieldSection, sectionIndex: number, startIndex: number) => {
    const isFirstStep = sectionIndex === 0;
    const isLastStep = sectionIndex === sections.length - 1;
    const sectionFieldCount = getSectionFieldCount(section);

    const allFields = section.subSections.flatMap((subSection) =>
      subSection.fields.map((field) => ({
        field,
        subSectionName: subSection.subSectionName,
        isGeneralSubSection: subSection.subSectionName === t("common.General"),
      })),
    );

    // Ordenar por el orden del campo para mantener la secuencia original
    const feedbackFields = allFields.filter((fieldInfo) => fieldInfo.field.fieldVariation === FieldVariationTypeEnum.FeedbackText);
    const nonFeedbackFields = allFields.filter((fieldInfo) => fieldInfo.field.fieldVariation !== FieldVariationTypeEnum.FeedbackText);

    // Ordena los campos que no son de feedback
    nonFeedbackFields.sort((a, b) => (a.field.order ?? 0) - (b.field.order ?? 0));

    // Inicia un contador separado para la numeración de los campos
    let numberedFieldCounter = startIndex;

    const renderGroups: Array<{
      type: "direct" | "subsection";
      subSectionName?: string;
      fields: Array<{ field: StaticFieldDTO; globalIndex: number }>;
    }> = [];

    let currentGroup: (typeof renderGroups)[0] | null = null;

    nonFeedbackFields.forEach((fieldInfo) => {
      const isRichTextStatic = fieldInfo.field.fieldVariation === FieldVariationTypeEnum.RichTextStatic;
      const globalIndex = isRichTextStatic ? -1 : numberedFieldCounter++;
      const fieldWithIndex = { field: fieldInfo.field, globalIndex };

      if (fieldInfo.isGeneralSubSection) {
        if (currentGroup?.type !== "direct") {
          currentGroup = {
            type: "direct",
            fields: [fieldWithIndex],
          };
          renderGroups.push(currentGroup);
        } else {
          currentGroup.fields.push(fieldWithIndex);
        }
      } else {
        if (currentGroup?.type !== "subsection" || currentGroup.subSectionName !== fieldInfo.subSectionName) {
          currentGroup = {
            type: "subsection",
            subSectionName: fieldInfo.subSectionName,
            fields: [fieldWithIndex],
          };
          renderGroups.push(currentGroup);
        } else {
          currentGroup.fields.push(fieldWithIndex);
        }
      }
    });

    return (
      <div className="space-y-9 w-full max-w-none p-8">
        {/* Header de la sección */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-foreground mb-2">{section.sectionName}</h2>
          <p className="text-foreground-600">
            {t("CrearAsset.SeccionCon", {
              count: sectionFieldCount,
              plural: sectionFieldCount !== 1 ? "s" : "",
            })}
          </p>
          <div className="w-full h-px bg-gradient-to-r from-primary-200 to-transparent mt-4"></div>
        </div>
        {/* Label especial para sección Instrucciones */}
        {section.sectionName === "Instrucciones" && (
          <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg border-l-4 border-blue-500">
            <p className="text-blue-800 dark:text-blue-200 font-medium text-lg">Marca tu nivel de satisfacción en cada una de las preguntas:</p>
          </div>
        )}
        {/* Renderizar grupos en orden */}{" "}
        {renderGroups.map((group, groupIndex) => {
          if (group.type === "direct") {
            // COMMENT: Renderizar campos directos (sin card)

            return (
              <div key={`direct-${groupIndex}`} className="space-y-4">
                {group.fields.map(({ field, globalIndex }) => renderField(field, globalIndex))}
              </div>
            );
          } else {
            // COMMENT: Renderizar subsección como card
            return (
              <Card
                key={`subsection-${groupIndex}`}
                className="w-full border-1 shadow-xs hover:shadow-xs transition-all duration-500 hover:scale-[1.01] ring-1 hover:ring-primary-500/30 bg-white dark:bg-[#18191a] ring-slate-200/20 dark:ring-slate-700/30"
              >
                <div className="p-9">
                  {/* Header de la subsección */}
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold text-foreground-700 mb-3 flex items-center">
                      <div className="w-1 h-6 bg-primary-400 rounded-full mr-3"></div>
                      {group.subSectionName}
                    </h3>
                    <div className="w-1/2 h-px bg-gradient-to-r from-primary-100 to-transparent ml-4"></div>
                  </div>
                  {/* Campos de la subsección */}
                  <div className="space-y-4">{group.fields.map(({ field, globalIndex }) => renderField(field, globalIndex))}</div>
                </div>
              </Card>
            );
          }
        })}
        {feedbackFields.length > 0 && (
          <div className="space-y-4">
            {nonFeedbackFields.length > 0 && <div className="h-px w-full bg-divider my-8" />}
            {feedbackFields.map((fieldInfo) => renderField(fieldInfo.field, -1, true))}
          </div>
        )}
        {/* Botones de navegación */}
        {sections.length > 1 && onStepChange && (
          <div className="flex justify-between items-center pt-8 mt-8 border-t border-divider">
            {/* Botón Anterior */}
            <div className="flex-1">
              {!isFirstStep && (
                <Button
                  variant="bordered"
                  color="primary"
                  onPress={() => handleStepChange(currentStep - 1)}
                  startContent={
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                    </svg>
                  }
                  className="font-medium"
                >
                  {t("CrearAsset.Anterior")}
                </Button>
              )}
            </div>
            {/* Indicador de progreso central */}
            <div className="flex-shrink-0 mx-6">
              <div className="flex items-center space-x-2 bg-content2/50 rounded-full px-4 py-2">
                <div className="w-2 h-2 bg-primary rounded-full"></div>
                <span className="text-sm text-foreground-600 font-medium">{t("CrearAsset.SeccionDe", { current: sectionIndex + 1, total: sections.length })}</span>
              </div>
            </div>{" "}
            {/* Botón Siguiente o mensaje final */}
            <div className="flex-1 flex justify-end">
              {!isLastStep ? (
                <Button
                  color="primary"
                  onPress={() => handleStepChange(currentStep + 1)}
                  endContent={
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  }
                  className="font-medium"
                >
                  {t("CrearAsset.Siguiente")}
                </Button>
              ) : (
                <div className="flex items-center space-x-2 text-success-600 bg-success-50 dark:bg-success-900/20 rounded-lg px-4 py-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4" />
                  </svg>
                  <span className="text-sm font-medium">{t("CrearAsset.UltimaSeccionCompletada")}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderField = (field: StaticFieldDTO, globalIndex: number, isFeedbackField: boolean = false) => {
    const fieldKey = field.id || field.name;
    const hasError = validationErrors.has(fieldKey);
    const isTextArea = field.type === FieldTypeEnum.String && field.fieldVariation !== FieldVariationTypeEnum.RichText && field.fieldVariation !== FieldVariationTypeEnum.RichTextStatic;
    const isRichText = field.type === FieldTypeEnum.String && field.fieldVariation === FieldVariationTypeEnum.RichText;
    const isRichTextEstatic = field.type === FieldTypeEnum.String && field.fieldVariation === FieldVariationTypeEnum.RichTextStatic;
    const isFeedbackFieldFinal = isFeedbackField || field.fieldVariation === FieldVariationTypeEnum.FeedbackText;

    const updateFieldValue = (newValue: string) => {
      if (!readOnly) {
        setFieldsInfoEdited((prev) => prev.map((f) => (f.id === field.id ? { ...f, value: newValue, fieldVariation: field.fieldVariation, isEdited: true } : f)));
      }
    };

    return (
      <Card
        key={field.id || globalIndex}
        ref={(el) => registerFieldRef(fieldKey, el)}
        className={`w-full transition-all duration-300 ${hasError
          ? "bg-danger-50 dark:bg-danger-950/20 ring-danger-300 dark:ring-danger-300 ring-1"
          : isFeedbackFieldFinal
            ? "bg-gradient-to-br from-blue-100/60 to-sky-100/70 dark:from-blue-950/30 dark:to-sky-950/30 ring-1 ring-blue-300/70 dark:ring-blue-700 border-l-4 border-blue-500 dark:border-blue-500"
            : field.subSection || field.fieldVariation == FieldVariationTypeEnum.RichTextStatic
              ? "shadow-none bg-white dark:bg-[#18191a] ring-slate-200/20 dark:ring-slate-700/30"
              : "hover:scale-[1.02] hover:ring-primary-500/30 bg-white dark:bg-[#18191a] ring-slate-200/20 dark:ring-slate-700/30"
          }`}
      >
        <div className={`p-4 ${isFeedbackFieldFinal ? "relative" : ""}`}>
          {/* Renderizado de input FieldVariationTypeEnum.UniqueSelectionList */}

          {field.fieldVariation === FieldVariationTypeEnum.UniqueSelectionList ? (
            <div className="flex gap-4">
              {/* Columna izquierda: Pregunta */}

              <div className="w-1/2">
                <div className="flex items-start space-x-4">
                  {!isFeedbackFieldFinal && !isRichTextEstatic && globalIndex !== -1 && (
                    <div className="flex-shrink-0">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center shadow-lg transition-colors duration-300 ${hasError ? "bg-gradient-to-br from-danger-500 to-danger-600" : "bg-gradient-to-br from-primary-500 to-primary-600"
                          }`}
                        aria-hidden="true"
                      >
                        <span className="text-white font-semibold text-sm">{globalIndex + 1}</span>
                      </div>
                    </div>
                  )}
                  <div className="flex-1">
                    <h3
                      className={`text-lg font-semibold transition-colors duration-300 ${hasError ? "text-danger-700 dark:text-danger-400" : isFeedbackFieldFinal ? "text-blue-800 dark:text-blue-200" : "text-foreground"
                        }`}
                      id={`field-label-${field.id || globalIndex}`}
                    >
                      {field.name}
                      {field.isRequired && (
                        <>
                          <span className="text-danger-400 ml-1 text-lg">*</span>
                          <span className="text-danger-400 ml-1 text-xs font-normal">{t("CrearAsset.CampoRequerido")}</span>
                        </>
                      )}
                    </h3>
                  </div>
                </div>
              </div>
              {/* Columna derecha: Input */}
              <div className="w-1/2">
                <div
                  role="group"
                  aria-labelledby={`field-label-${field.id || globalIndex}`}
                  aria-describedby={field.catalogId ? `field-description-${field.id || globalIndex}` : undefined}
                >
                  {(isRichText || isRichTextEstatic) ? (
                    <InputRichText
                      sValue={isRichText ? field.value : field.staticValue}
                      onValueChange={isRichText ? updateFieldValue : undefined}
                      sLabel=""
                      isRequired={field.isRequired}
                      isEditable={isRichText ? !readOnly : false}
                      showToolbar={isRichText ? !readOnly : false}
                      sId={""}
                    />
                  ) : isTextArea ? (
                    <GenericTextArea
                      value={field.value}
                      onValueChange={updateFieldValue}
                      placeholder={isFeedbackFieldFinal ? t("CrearAsset.PlaceholderFeedback") : ""}
                      isRequired={field.isRequired}
                      isReadOnly={readOnly}
                      minRows={isFeedbackFieldFinal ? 4 : 2}
                      maxRows={isFeedbackFieldFinal ? 10 : 6}
                      maxLength={isFeedbackFieldFinal ? 2000 : 1000}
                      showCounter={true}
                      className={
                        isFeedbackFieldFinal ? "border-blue-400 dark:border-blue-600 focus:border-blue-600 dark:focus:border-blue-400 bg-blue-100/40 dark:bg-blue-950/20" : ""
                      }
                    />
                  ) : (
                    <GenericInput
                      fieldOrigin={field}
                      fieldsInfoEdited={fieldsInfoEdited}
                      setFieldsInfoEdited={readOnly ? () => { } : setFieldsInfoEdited}
                      catalog={field.type === FieldTypeEnum.CustomCatalog ? catalogList.find((c) => c.id === field.catalogId) : undefined}
                      isEditable={!readOnly}
                      aria-required={field.isRequired}
                      aria-describedby={field.catalogId ? `field-description-${field.id || globalIndex}` : undefined}
                    />
                  )}
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Renderizado de input Normal */}

              <div className="flex items-start space-x-4">
                {!isFeedbackFieldFinal && !isRichTextEstatic && globalIndex !== -1 && (
                  <div className="flex-shrink-0">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shadow-lg transition-colors duration-300 ${hasError ? "bg-gradient-to-br from-danger-500 to-danger-600" : "bg-gradient-to-br from-primary-500 to-primary-600"
                        }`}
                      aria-hidden="true"
                    >
                      <span className="text-white font-semibold text-sm">{globalIndex + 1}</span>
                    </div>
                  </div>
                )}
                <div className="flex-1">
                  <h3
                    className={`text-lg font-semibold transition-colors duration-300 ${hasError ? "text-danger-700 dark:text-danger-400" : isFeedbackFieldFinal ? "text-blue-800 dark:text-blue-200" : "text-foreground"
                      }`}
                    id={`field-label-${field.id || globalIndex}`}
                  >
                    {field.name}
                    {field.isRequired && (
                      <>
                        <span className="text-danger-400 ml-1 text-lg">*</span>
                        <span className="text-danger-400 ml-1 text-xs font-normal">{t("CrearAsset.CampoRequerido")}</span>
                      </>
                    )}
                  </h3>
                </div>
              </div>
              <div
                className={`w-full ${isTextArea || isRichText ? "mt-4" : "mt-3"}`}
                role="group"
                aria-labelledby={`field-label-${field.id || globalIndex}`}
                aria-describedby={field.catalogId ? `field-description-${field.id || globalIndex}` : undefined}
              >
                {(isRichText || isRichTextEstatic) ? (
                  <InputRichText
                    sValue={isRichText ? field.value : field.staticValue}
                    onValueChange={isRichText ? updateFieldValue : undefined}
                    sLabel=""
                    isRequired={field.isRequired}
                    isEditable={isRichText ? !readOnly : false}
                    showToolbar={isRichText ? !readOnly : false}
                    sId={""}
                  />
                ) : isTextArea ? (
                  <GenericTextArea
                    value={field.value}
                    onValueChange={updateFieldValue}
                    placeholder={isFeedbackFieldFinal ? "" : ""}
                    isRequired={field.isRequired}
                    isReadOnly={readOnly}
                    minRows={isFeedbackFieldFinal ? 4 : 2}
                    maxRows={isFeedbackFieldFinal ? 10 : 6}
                    maxLength={isFeedbackFieldFinal ? 2000 : 1000}
                    showCounter={true}
                    className={
                      isFeedbackFieldFinal ? "border-blue-400 dark:border-blue-600 focus:border-blue-600 dark:focus:border-blue-400 bg-blue-100/40 dark:bg-blue-950/20" : ""
                    }
                  />
                ) : (
                  <GenericInput
                    fieldOrigin={field}
                    fieldsInfoEdited={fieldsInfoEdited}
                    setFieldsInfoEdited={readOnly ? () => { } : setFieldsInfoEdited}
                    catalog={field.type === FieldTypeEnum.CustomCatalog ? catalogList.find((c) => c.id === field.catalogId) : undefined}
                    isEditable={!readOnly}
                    aria-required={field.isRequired}
                    aria-describedby={field.catalogId ? `field-description-${field.id || globalIndex}` : undefined}
                  />
                )}
              </div>
            </>
          )}
        </div>
      </Card>
    );
  };

  // SI NO HAY CAMPOS, MOSTRAR MENSAJE
  if (fieldsInfoEdited.length === 0) {
    return (
      <>
        <Card className="w-full flex items-center justify-center py-16 bg-content rounded-xl shadow-inner" role="status" aria-label={t("CrearAsset.SinCampos")}>
          <div className="text-center max-w-md px-4">
            <p className="text-lg font-semibold text-gray-800 dark:text-gray-200">{t("CrearAsset.SinCampos")}</p>
          </div>
        </Card>
        <GenericModal
          isOpen={isWarningModalOpen}
          onOpenChange={setIsWarningModalOpen}
          title={
            <div className="flex items-center gap-3">
              {/* Ícono de advertencia con gradiente azul/púrpura */}
              <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl">
                <Icon icon="mdi:alert" className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="font-bold text-xl text-slate-800 dark:text-slate-100">{t("response:feedback.advertencia")}</h2>
              </div>
            </div>
          }
          body={
            <div className="space-y-6">
              {/* Mensaje principal */}
              <p className="text-center text-slate-600 dark:text-slate-300 text-base font-medium">{t("response:feedback.messageinitial")}</p>
              <br />
              <div className="flex items-center gap-3 mb-4">
                <div className="h-px bg-gradient-to-r from-transparent via-slate-300 dark:via-slate-600 to-transparent flex-1" />
                <div className="h-px bg-gradient-to-r from-transparent via-slate-300 dark:via-slate-600 to-transparent flex-1" />
              </div>
            </div>
          }
          footer={
            <div className="flex justify-center">
              <Button
                color="primary"
                onPress={() => setIsWarningModalOpen(false)}
                className="px-6 py-2 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 text-white font-medium shadow-md hover:shadow-lg transition-all duration-200"
              >
                {t("response:feedback.confirmar")}
              </Button>
            </div>
          }
        />
      </>
    );
  }

  // SI SOLO HAY UNA SECCION MOSTRARLA COMO "GENERAL"
  if (sections.length === 1) {
    return (
      <>
        <div className="space-y-6 w-full max-w-none" role="group" aria-label={t("CrearAsset.CamposDelFormulario")}>
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-foreground mb-2">
              {sections[0].sectionName === t("common.General") ? t("CrearAsset.CamposDelFormulario") : sections[0].sectionName}
            </h2>
            <div className="w-full h-px bg-gradient-to-r from-primary-200 to-transparent"></div>
          </div>
          {renderSection(sections[0], 0, 0)}
        </div>

        <GenericModal
          isOpen={isWarningModalOpen}
          onOpenChange={setIsWarningModalOpen}
          title={
            <div className="flex items-center gap-3">
              {/* Ícono de advertencia con gradiente azul/púrpura */}
              <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl">
                <Icon icon="mdi:alert" className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="font-bold text-xl text-slate-800 dark:text-slate-100">{t("response:feedback.advertencia")}</h2>
              </div>
            </div>
          }
          body={
            <div className="space-y-6">
              {/* Mensaje principal */}
              <p className="text-center text-slate-600 dark:text-slate-300 text-base font-medium">{t("response:feedback.messageinitial")}</p>
              <br />
              <div className="flex items-center gap-3 mb-4">
                <div className="h-px bg-gradient-to-r from-transparent via-slate-300 dark:via-slate-600 to-transparent flex-1" />
                <div className="h-px bg-gradient-to-r from-transparent via-slate-300 dark:via-slate-600 to-transparent flex-1" />
              </div>
            </div>
          }
          footer={
            <div className="flex justify-center">
              <Button
                color="primary"
                onPress={() => setIsWarningModalOpen(false)}
                className="px-6 py-2 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 text-white font-medium shadow-md hover:shadow-lg transition-all duration-200"
              >
                {t("response:feedback.confirmar")}
              </Button>
            </div>
          }
        />
      </>
    );
  }

  const validCurrentStep = Math.max(0, Math.min(currentStep, sections.length - 1));

  const startIndex = sections.slice(0, validCurrentStep).reduce((acc, s) => {
    // Aquí es crucial contar solo los campos que no son de feedback
    const nonFeedbackFieldsCount = s.subSections.flatMap((sub) => sub.fields).filter((f) => f.fieldVariation !== FieldVariationTypeEnum.FeedbackText).length;
    return acc + nonFeedbackFieldsCount;
  }, 0);

  // COMMENT: MOSTRAR LA SECCIÓN ACTUAL CUANDO EXISTEN VARIAS SECCIONES
  return (
    <>
      <div className="w-full max-w-none" role="group" aria-label={t("CrearAsset.SeccionesDelFormulario")}>
        <div className="pt-4">{renderSection(sections[validCurrentStep], validCurrentStep, startIndex)}</div>
      </div>
      <GenericModal
        isOpen={isWarningModalOpen}
        onOpenChange={setIsWarningModalOpen}
        title={
          <div className="flex items-center gap-3">
            {/* Ícono de advertencia con gradiente azul/púrpura */}
            <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl">
              <Icon icon="mdi:alert" className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-xl text-slate-800 dark:text-slate-100">{t("response:feedback.advertencia")}</h2>
            </div>
          </div>
        }
        body={
          <div className="space-y-6">
            {/* Mensaje principal */}
            <p className="text-center text-slate-600 dark:text-slate-300 text-base font-medium">{t("response:feedback.messageinitial")}</p>
            <br />
            <div className="flex items-center gap-3 mb-4">
              <div className="h-px bg-gradient-to-r from-transparent via-slate-300 dark:via-slate-600 to-transparent flex-1" />
              <div className="h-px bg-gradient-to-r from-transparent via-slate-300 dark:via-slate-600 to-transparent flex-1" />
            </div>
          </div>
        }
        footer={
          <div className="flex justify-center">
            <Button
              color="primary"
              onPress={() => setIsWarningModalOpen(false)}
              className="px-6 py-2 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 text-white font-medium shadow-md hover:shadow-lg transition-all duration-200"
            >
              {t("response:feedback.confirmar")}
            </Button>
          </div>
        }
      />
    </>
  );
};
