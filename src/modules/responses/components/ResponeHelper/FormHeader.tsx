import { FormInfoDTO, LaunchType } from "@modules/forms/types/FormTypes";
import { Metadata } from "@modules/forms/types/FormInterfaces";
import { ThemeSwitch } from "@components/theme-switch";
import { useTranslation } from "react-i18next";
import { Chip } from "@heroui/react";
import { FormHelpers } from "./FormHelper";
import { LanguageMenu } from "@layout/DashboardLanguage";

// ============ FORM HEADER COMPONENT ============
interface FormHeaderProps {
  schemaInfo?: FormInfoDTO;
  launchType: LaunchType | null;
  timeRemaining: string;
  isFormOpen: boolean;
  formMetadata?: Metadata[];
}

export function FormHeader({ schemaInfo, launchType, formMetadata = [] }: FormHeaderProps) {
  const { t } = useTranslation("response");

  return (
    <div className="bg-white dark:bg-[#18191a] border-b border-gray-200 dark:border-slate-700 sticky top-0 z-40">
      <div className="max-w-4xl mx-auto px-6 py-4">
        {/* Main header row */}
        <div className="flex items-center justify-between">
          {/* Left side - Form info */}
          <div className="flex items-center space-x-3 min-w-0 flex-1">
            <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center shadow-sm">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="text-lg font-semibold text-gray-900 dark:text-white truncate">{schemaInfo?.formName || t("form.form")}</h1>
              <div className="flex items-center space-x-2 mt-0.5">
                <span className="text-sm text-gray-600 dark:text-slate-300">{FormHelpers.getFormTypeTitle(launchType, t)}</span>
                <Chip color={FormHelpers.getChipColor(launchType)} variant="flat" size="sm" className="text-xs font-medium h-6">
                  {FormHelpers.getChipText(launchType, t)}
                </Chip>
              </div>
            </div>
          </div>

          {formMetadata && formMetadata.length > 0 && (
            <div className="hidden md:flex items-center mx-4 flex-shrink-0">
              <div className="bg-gray-50 dark:bg-[#18191a] rounded-lg px-3 py-2 border border-gray-200 dark:border-slate-700">
                <div className="flex items-center space-x-1 mb-1">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span className="text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wide">Informacion asignado</span>
                </div>
                <div className="flex items-center space-x-3">
                  {formMetadata.slice(0, 3).map((metadata, index) => (
                    <div key={`${metadata.key}-${index}`} className="text-center">
                      <div className="text-xs text-gray-500 dark:text-slate-400 font-medium">{metadata.key}</div>
                      <div className="text-xs font-semibold text-gray-800 dark:text-slate-200 max-w-16 truncate">{metadata.value}</div>
                    </div>
                  ))}
                  {formMetadata.length > 3 && (
                    <div className="text-center">
                      <div className="w-5 h-5 bg-gray-300 dark:bg-slate-600 rounded-full flex items-center justify-center">
                        <span className="text-xs font-medium text-gray-600 dark:text-slate-300">+{formMetadata.length - 3}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center gap-2">
            <ThemeSwitch />

            <LanguageMenu />
          </div>
        </div>

        {formMetadata && formMetadata.length > 0 && (
          <div className="md:hidden mt-3 pt-3 border-t border-gray-100 dark:border-slate-700">
            <div className="flex items-center mb-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
              <span className="text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wide">{t("form.metadata") || "Metadata"}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {formMetadata.map((metadata, index) => (
                <div key={`${metadata.key}-${index}`} className="bg-gray-50 dark:bg-slate-800 rounded-lg p-2 border border-gray-200 dark:border-slate-700">
                  <div className="text-xs text-gray-500 dark:text-slate-400 font-medium mb-1">{metadata.key}</div>
                  <div className="text-sm font-semibold text-gray-800 dark:text-slate-200 truncate">{metadata.value}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
