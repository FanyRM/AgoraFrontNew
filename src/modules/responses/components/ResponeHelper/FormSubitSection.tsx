import { GenericCard } from "@components/GenericCard";
import { Button } from "@heroui/button";
import { Progress } from "@heroui/react";
import { StaticFieldDTO } from "shared/interfaces/CustomFieldInterfaces";
import { FormHelpers } from "./FormHelper";
import { FormStatus } from "@modules/responses/types/ResponseTypes";

// ============ FORM SUBMIT SECTION COMPONENT ============
interface FormSubmitSectionProps {
  isFormOpen: boolean;
  completionProgress: number;
  fieldsInfoEdited: StaticFieldDTO[];
  onSubmit: () => void;
  t: any;
  isAssignedForm?: boolean;
  onPartialSave?: () => void;
  isSavingPartial?: boolean;
  formStatus?: number;
}

export function FormSubmitSection({
  isFormOpen,
  completionProgress,
  fieldsInfoEdited,
  onSubmit,
  t,
  isAssignedForm = false,
  onPartialSave,
  isSavingPartial = false,
  formStatus,
}: FormSubmitSectionProps) {
  if (!isFormOpen) return null;

  // COMMENT: Se usa funcion de formHelper
  const completedFields = FormHelpers.getCompletedFieldsCount(fieldsInfoEdited);
  const totalFields = fieldsInfoEdited.length;
  const requiredFields = fieldsInfoEdited.filter((f) => f.isRequired).length;

  return (
    <div className="fixed right-2 top-1/2 transform -translate-y-56 z-40 w-40">
      <GenericCard sClassExtra="h-auto">
        <div className="flex flex-col space-y-6">
          {/* Progress Section */}
          <div className="flex flex-col items-center space-y-4">
            <div className="text-center">
              <p className="text-mb font-semibold text-gray-700 dark:text-slate-300 mb-1">
                {t("form.progress")} {Math.round(completionProgress)}%
              </p>
              <p className="text-sm text-gray-600 dark:text-slate-400 mb-3">
                {completedFields}/{totalFields}
              </p>
              <p className="text-xs text-gray-500 dark:text-slate-400">
                {requiredFields} {t("form.requiredFields")}
              </p>
            </div>
            {/* Progress Bar - Vertical */}
            <div className="w-full">
              <Progress
                value={completionProgress}
                size="md"
                color="primary"
                className="w-full"
                aria-label={`${t("form.completionProgress")}: ${Math.round(completionProgress)}%`}
              />
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-gray-200 dark:border-gray-700"></div>

          {/* Guardado Parcial Section - Solo para formularios asignados */}
          {isAssignedForm && onPartialSave && !(formStatus == FormStatus.Feedback) && (
            <>
              <div className="flex flex-col items-center space-y-3">
                <div className="text-center">
                  <p className="text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">{t("form.saveProgress")}</p>
                </div>
                <Button
                  variant="bordered"
                  color="warning"
                  size="sm"
                  onPress={onPartialSave}
                  isLoading={isSavingPartial}
                  className="w-full px-2 py-2 font-medium text-xs"
                  aria-label={t("form.saveProgressButton")}
                  startContent={
                    !isSavingPartial && (
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M17 16v2a2 2 0 01-2 2H5a2 2 0 01-2-2v-7a2 2 0 012-2h2m3-4H9a2 2 0 00-2 2v7a2 2 0 002 2h6a2 2 0 002-2V9a2 2 0 00-2-2h-1m-1 4l-3 3 7-3-4-4z"
                        />
                      </svg>
                    )
                  }
                >
                  {isSavingPartial ? t("form.saving") : t("form.save")}
                </Button>
              </div>
              {/* Divider adicional para separar del botón de envío */}
              <div className="border-t border-gray-200 dark:border-gray-700"></div>
            </>
          )}

          {/* Submit Section */}
          <div className="flex flex-col items-center space-y-4">
            <div className="text-center">
              <p className="text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">{t("form.readyToSubmit")}</p>
              <p className="text-xs text-gray-500 dark:text-slate-400">{completionProgress >= 100 ? t("form.allFieldsCompleted") : t("form.completeAllRequired")}</p>
            </div>

            <Button
              color="primary"
              size="sm"
              onPress={onSubmit}
              className="w-full px-3 py-2 font-medium text-xs"
              aria-label={t("form.submitFormButton")}
              startContent={
                <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              }
            >
              {t("form.submitForm")}
            </Button>
          </div>
        </div>
      </GenericCard>
    </div>
  );
}
