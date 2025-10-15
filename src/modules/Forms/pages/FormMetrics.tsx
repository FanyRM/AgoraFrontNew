import { useEffect, useState, useRef } from "react";
import { GenericCard } from "@components/GenericCard";
import { GenericSelect } from "@components/GenericSelect";
import { useTranslation } from "react-i18next";
import { useMetricAPI } from "@api/endpoints/metrics.api";
import { useFormAPI } from "@api/endpoints/form.api";
import { FormStatusCountDTO, getLaunchTypeColor, MetricsDTO } from "../types/FormTypes";
import { FormStatus } from "@modules/responses/types/ResponseTypes";
import { FormProgrammedDTO } from "../types/FormInterfaces";
import { SelectOption } from "shared/interfaces/DatatypeInterfaces";
import { Icon } from "@iconify/react/dist/iconify.js";
import { GeneralBarChart } from "@components/graphics/GeneralBarChart";
import { getColorClasses, metricsConfig } from "../components/MetricsHelper";
import { DonutChart } from "@components/graphics/DonutChart";

interface FormMetricsProps {
  formId: string;
}

export function FormMetrics({ formId }: FormMetricsProps) {
  const { t } = useTranslation("metrics", { useSuspense: false });

  type SectionType = "assigned" | "delayed" | null;
  const [activeSection, setActiveSection] = useState<SectionType>(null);
  const [metricsData, setMetricsData] = useState<MetricsDTO>();
  const [formsProgrammed, setFormsProgrammed] = useState<FormProgrammedDTO[]>([]);
  const [selectedAssignedFormId, setSelectedAssignedFormId] = useState<string>("");
  const [selectedDelayedFormId, setSelectedDelayedFormId] = useState<string>("");
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  const assignedSectionRef = useRef<HTMLDivElement>(null);
  const delayedSectionRef = useRef<HTMLDivElement>(null);

  const { getMetrics } = useMetricAPI();
  const { getAllFormsProgrammed } = useFormAPI();

  useEffect(() => {
    LoadData();
    LoadFormsProgrammed();
  }, [formId]);

  useEffect(() => {
    const checkDarkMode = () => {
      const darkMode = document.documentElement.classList.contains("dark");
      setIsDarkMode(darkMode);
    };
    checkDarkMode();
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === "attributes" && mutation.attributeName === "class") {
          checkDarkMode();
        }
      });
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (activeSection && !isClosing) {
      const timer = setTimeout(() => {
        const targetRef = activeSection === "assigned" ? assignedSectionRef : delayedSectionRef;
        if (targetRef.current) {
          targetRef.current.scrollIntoView({
            behavior: "smooth",
            block: "start",
            inline: "nearest",
          });
        }
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [activeSection, isClosing]);

  const LoadData = async () => {
    const response = await getMetrics(formId);
    console.log(response.data.response);
    setMetricsData(response.data.response);
  };

  const LoadFormsProgrammed = async () => {
    try {
      const response = await getAllFormsProgrammed(formId);
      setFormsProgrammed(response.data.response);
    } catch (error) {
      console.error("Error loading forms programmed:", error);
    }
  };

  const getUniqueFormsForSection = (details: { formProgrammedId: string; formStatus: number }[] | undefined): SelectOption[] => {
    if (!details) return [{ value: "", label: t("metrics.allLaunches") }];
    const uniqueFormIds = [...new Set(details.map((detail) => detail.formProgrammedId))];
    const options = uniqueFormIds
      .map((formId) => {
        const form = formsProgrammed.find((f) => f.id === formId);
        return form
          ? {
              value: form.id,
              label: `${form.folio} - ${new Date(form.launchDate).toLocaleDateString()}`,
            }
          : null;
      })
      .filter((option) => option !== null) as SelectOption[];
    return [{ value: "", label: t("metrics.allLaunches") }, ...options];
  };

  const getFilteredStatusCount = (
    details: { formProgrammedId: string; formStatus: number }[] | undefined,
    statusCounts: FormStatusCountDTO[] | undefined,
    formProgrammedId?: string,
  ): FormStatusCountDTO[] => {
    if (!details || !statusCounts) return [];
    if (!formProgrammedId) {
      return statusCounts;
    }
    const filteredDetails = details.filter((detail) => detail.formProgrammedId === formProgrammedId);
    const statusCountMap = new Map<number, number>();
    filteredDetails.forEach((detail) => {
      const currentCount = statusCountMap.get(detail.formStatus) || 0;
      statusCountMap.set(detail.formStatus, currentCount + 1);
    });
    return Array.from(statusCountMap.entries()).map(([formStatus, count]) => ({
      formStatus,
      countFormStatus: count,
    }));
  };

  const getStatusCount = (statusCounts: FormStatusCountDTO[] | undefined, status: FormStatus): number => {
    if (!statusCounts) return 0;
    const statusData = statusCounts.find((item) => item.formStatus === status);
    return statusData ? statusData.countFormStatus : 0;
  };

  const getTotalCountForType = (details: { formProgrammedId: string; formStatus: number }[] | undefined, formProgrammedId?: string): number => {
    if (!details) return 0;
    if (!formProgrammedId) {
      return details.length;
    }
    return details.filter((detail) => detail.formProgrammedId === formProgrammedId).length;
  };

  const handleToggleSection = (sectionType: SectionType) => {
    if (activeSection === sectionType) {
      setIsClosing(true);
      setTimeout(() => {
        setActiveSection(null);
        setIsClosing(false);
      }, 300);
    } else {
      setIsClosing(false);
      setActiveSection(sectionType);
    }
  };

  const getMetricValue = (key: string): number => {
    switch (key) {
      case "anonymous":
        return getTotalCountForType(metricsData?.anonymousDetails?.details);
      case "open":
        return getTotalCountForType(metricsData?.openDetails?.details);
      case "assigned":
        return getTotalCountForType(metricsData?.withAssignmentsDetails?.details);
      case "delayed":
        return getTotalCountForType(metricsData?.assignedWithFeedbackDetails?.details);
      default:
        return 0;
    }
  };

  const renderMetricCard = (config: (typeof metricsConfig)[0]) => {
    const colorVariant = getLaunchTypeColor(config.launchType);
    const colors = getColorClasses(colorVariant);
    const value = getMetricValue(config.key);
    const isExpandable = config.expandable;
    const isActive = activeSection === config.key;

    const baseCardClasses = `group rounded-xl p-4 hover:shadow-lg transition-all duration-300 hover:scale-[1.02] border border-opacity-60 relative overflow-hidden`;
    const expandableClasses = isExpandable ? `cursor-pointer ${isActive ? colors.ring + " ring-2 shadow-lg" : ""}` : "";

    return (
      <div
        key={config.key}
        onClick={isExpandable ? () => handleToggleSection(config.key as SectionType) : undefined}
        className={`${baseCardClasses} ${colors.gradient} ${colors.border} ${colors.shadow} ${expandableClasses}`}
      >
        {/* Indicadores visuales para elementos expandibles */}
        {isExpandable && (
          <>
            <div className={`absolute top-2 right-2 w-2 h-2 ${colors.indicator} rounded-full opacity-60 group-hover:opacity-100 transition-opacity duration-200`}></div>
            <div
              className={`absolute bottom-0 right-0 w-8 h-8 bg-gradient-to-tl ${colors.decoration} rounded-tl-full opacity-50 group-hover:opacity-70 transition-opacity duration-200`}
            ></div>
          </>
        )}

        <div className="flex items-center justify-between relative z-10">
          <div className="flex items-center space-x-3">
            <div
              className={`w-10 h-10 ${colors.button} rounded-lg flex items-center justify-center shadow-lg ${isExpandable ? "group-hover:shadow-xl transition-shadow duration-200" : ""}`}
            >
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={config.icon} />
              </svg>
            </div>
            <div>
              <div className={`text-sm font-semibold ${colors.text} flex items-center space-x-1`}>
                <span>{t(config.translationKey)}</span>
                {isExpandable && (
                  <svg
                    className={`w-3 h-3 ${colors.textSecondary} opacity-70 group-hover:opacity-100 transition-all duration-300 ${isActive ? "rotate-180" : ""}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                )}
              </div>
              <div className={`text-xs ${colors.textSecondary} font-medium`}>
                {t("metrics.responses")}
                {isExpandable ? " • Click para detalles" : ""}
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className={`text-2xl font-bold ${colors.textBold}`}>{value}</div>
            <div className={`text-xs ${colors.textTertiary} font-medium uppercase tracking-wide`}>Total</div>
          </div>
        </div>
      </div>
    );
  };

  const anonymousTotal = getTotalCountForType(metricsData?.anonymousDetails?.details);
  const openTotal = getTotalCountForType(metricsData?.openDetails?.details);
  const assignedTotal = getTotalCountForType(metricsData?.withAssignmentsDetails?.details);
  const assignedWithFeedbackTotal = getTotalCountForType(metricsData?.assignedWithFeedbackDetails?.details);

  const filteredAssignedStatusCounts = getFilteredStatusCount(
    metricsData?.withAssignmentsDetails?.details,
    metricsData?.withAssignmentsDetails?.statusCount,
    selectedAssignedFormId || undefined,
  );

  const filteredDelayedStatusCounts = getFilteredStatusCount(
    metricsData?.assignedWithFeedbackDetails?.details,
    metricsData?.assignedWithFeedbackDetails?.statusCount,
    selectedDelayedFormId || undefined,
  );

  const getAssignedChartTitle = () => {
    const selectedForm = formsProgrammed.find((f) => f.id === selectedAssignedFormId);
    return selectedAssignedFormId && selectedForm ? `${t("metrics.assignedDistribution")} - ${selectedForm.folio}` : t("metrics.assignedDistribution");
  };

  const getDelayedChartTitle = () => {
    const selectedForm = formsProgrammed.find((f) => f.id === selectedDelayedFormId);
    return selectedDelayedFormId && selectedForm ? `${t("metrics.delayedDistribution")} - ${selectedForm.folio}` : t("metrics.delayedDistribution");
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <GenericCard>
          <div className="p-3">
            <div className="text-center mb-8">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">{t("metrics.overview")}</h3>
              <div className="w-16 h-1 bg-gradient-to-r from-purple-500 to-blue-500 mx-auto rounded-full"></div>
            </div>
            <div className="space-y-4">{metricsConfig.map(renderMetricCard)}</div>
          </div>
        </GenericCard>

        {/* Gráfica de barras general */}
        <GenericCard>
          <div className="p-3">
            <GeneralBarChart
              anonymousTotal={anonymousTotal}
              openTotal={openTotal}
              assignedTotal={assignedTotal}
              assignedWithFeedbackTotal={assignedWithFeedbackTotal}
              isDarkMode={isDarkMode}
            />
          </div>
        </GenericCard>
      </div>

      {/* Sección expandible - Asignados */}
      {activeSection === "assigned" && (
        <div ref={assignedSectionRef}>
          <GenericCard>
            <div
              className={`transition-all duration-500 ease-in-out ${
                isClosing ? "opacity-0 transform scale-95 max-h-0 overflow-hidden" : "opacity-100 transform scale-100 max-h-screen"
              }`}
            >
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Gráfica de dona */}
                <GenericCard>
                  <div className="p-10">
                    <DonutChart statusCounts={filteredAssignedStatusCounts} title={getAssignedChartTitle()} isDarkMode={isDarkMode} type="assigned" />
                  </div>
                </GenericCard>

                {/* Detalles */}
                <GenericCard>
                  <div className="p-6">
                    {/* Filtro dentro de los detalles */}
                    <div className="mb-6 border-b border-gray-200 dark:border-gray-700 pb-4">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <Icon icon="fluent:filter-20-regular" className="w-5 h-5 text-blue-500" />
                          <h4 className="text-sm font-semibold text-blue-900 dark:text-blue-100">{t("metrics.filterByLaunch")}</h4>
                        </div>
                        <div className="flex-1 max-w-sm">
                          <GenericSelect
                            placeholder={t("metrics.selectLaunch")}
                            options={getUniqueFormsForSection(metricsData?.withAssignmentsDetails?.details)}
                            value={
                              getUniqueFormsForSection(metricsData?.withAssignmentsDetails?.details).find((opt) => opt.value === selectedAssignedFormId) ||
                              getUniqueFormsForSection(metricsData?.withAssignmentsDetails?.details)[0]
                            }
                            onChange={(selectedOption) => {
                              setSelectedAssignedFormId(selectedOption?.value || "");
                            }}
                            disableColorFeatures={true}
                          />
                        </div>
                      </div>
                    </div>
                    <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4 flex items-center">
                      <span className="w-3 h-3 rounded-full bg-blue-500 dark:bg-blue-400 mr-2"></span>
                      {t("metrics.assignedDetails")}
                    </h4>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center p-3 bg-yellow-100 dark:bg-yellow-900 rounded-lg transition-all duration-300 hover:scale-[1.02]">
                        <span className="text-sm font-medium text-yellow-800 dark:text-yellow-300">{t("metrics.status.notStarted")}</span>
                        <span className="text-lg font-bold text-yellow-800 dark:text-yellow-300">{getStatusCount(filteredAssignedStatusCounts, FormStatus.Assigned)}</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-orange-100 dark:bg-orange-900 rounded-lg transition-all duration-300 hover:scale-[1.02]">
                        <span className="text-sm font-medium text-orange-800 dark:text-orange-300">{t("metrics.status.inProcess")}</span>
                        <span className="text-lg font-bold text-orange-800 dark:text-orange-300">{getStatusCount(filteredAssignedStatusCounts, FormStatus.InProgress)}</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-green-100 dark:bg-green-900 rounded-lg transition-all duration-300 hover:scale-[1.02]">
                        <span className="text-sm font-medium text-green-800 dark:text-green-300">{t("metrics.status.completed")}</span>
                        <span className="text-lg font-bold text-green-800 dark:text-green-300">{getStatusCount(filteredAssignedStatusCounts, FormStatus.Completed)}</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-red-100 dark:bg-red-900 rounded-lg transition-all duration-300 hover:scale-[1.02]">
                        <span className="text-sm font-medium text-red-800 dark:text-red-300">{t("metrics.status.completedOutOfTime")}</span>
                        <span className="text-lg font-bold text-red-800 dark:text-red-300">{getStatusCount(filteredAssignedStatusCounts, FormStatus.CompletedOutOfTime)}</span>
                      </div>
                    </div>
                  </div>
                </GenericCard>
              </div>
            </div>
          </GenericCard>
        </div>
      )}

      {/* Sección expandible - Asignados con retraso */}
      {activeSection === "delayed" && (
        <div ref={delayedSectionRef}>
          <GenericCard>
            <div
              className={`transition-all duration-500 ease-in-out ${
                isClosing ? "opacity-0 transform scale-95 max-h-0 overflow-hidden" : "opacity-100 transform scale-100 max-h-screen"
              }`}
            >
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Gráfica de dona */}
                <GenericCard>
                  <div className="p-4">
                    <DonutChart statusCounts={filteredDelayedStatusCounts} title={getDelayedChartTitle()} isDarkMode={isDarkMode} type="delayed" height="400px" />
                  </div>
                </GenericCard>

                {/* Detalles */}
                <GenericCard>
                  <div className="p-3">
                    {/* Filtro dentro de los detalles */}
                    <div className="mb-6 border-b border-gray-200 dark:border-gray-700 pb-4">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <Icon icon="fluent:filter-20-regular" className="w-5 h-5 text-indigo-500" />
                          <h4 className="text-sm font-semibold text-indigo-900 dark:text-indigo-100">{t("metrics.filterByLaunch")}</h4>
                        </div>
                        <div className="flex-1 max-w-sm">
                          <GenericSelect
                            placeholder={t("metrics.selectLaunch")}
                            options={getUniqueFormsForSection(metricsData?.assignedWithFeedbackDetails?.details)}
                            value={
                              getUniqueFormsForSection(metricsData?.assignedWithFeedbackDetails?.details).find((opt) => opt.value === selectedDelayedFormId) ||
                              getUniqueFormsForSection(metricsData?.assignedWithFeedbackDetails?.details)[0]
                            }
                            onChange={(selectedOption) => {
                              setSelectedDelayedFormId(selectedOption?.value || "");
                            }}
                            disableColorFeatures={true}
                          />
                        </div>
                      </div>
                    </div>
                    <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4 flex items-center">
                      <span className="w-3 h-3 rounded-full bg-indigo-500 dark:bg-indigo-400 mr-2"></span>
                      {t("metrics.delayedDetails")}
                    </h4>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center p-3 bg-yellow-100 dark:bg-yellow-900 rounded-lg transition-all duration-300 hover:scale-[1.02]">
                        <span className="text-xs font-medium text-yellow-800 dark:text-yellow-300">{t("metrics.status.notStarted")}</span>
                        <span className="text-lg font-bold text-yellow-800 dark:text-yellow-300">{getStatusCount(filteredDelayedStatusCounts, FormStatus.Assigned)}</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-orange-100 dark:bg-orange-900 rounded-lg transition-all duration-300 hover:scale-[1.02]">
                        <span className="text-xs font-medium text-orange-800 dark:text-orange-300">{t("metrics.status.inProcess")}</span>
                        <span className="text-lg font-bold text-orange-800 dark:text-orange-300">{getStatusCount(filteredDelayedStatusCounts, FormStatus.InProgress)}</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-green-100 dark:bg-green-900 rounded-lg transition-all duration-300 hover:scale-[1.02]">
                        <span className="text-xs font-medium text-green-800 dark:text-green-300">{t("metrics.status.completed")}</span>
                        <span className="text-lg font-bold text-green-800 dark:text-green-300">{getStatusCount(filteredDelayedStatusCounts, FormStatus.Completed)}</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-blue-100 dark:bg-blue-900 rounded-lg transition-all duration-300 hover:scale-[1.02]">
                        <span className="text-xs font-medium text-blue-800 dark:text-blue-300">{t("metrics.status.inFeedback")}</span>
                        <span className="text-lg font-bold text-blue-800 dark:text-blue-300">{getStatusCount(filteredDelayedStatusCounts, FormStatus.Feedback)}</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-red-100 dark:bg-red-900 rounded-lg transition-all duration-300 hover:scale-[1.02]">
                        <span className="text-xs font-medium text-red-800 dark:text-red-300">{t("metrics.status.completedOutOfTime")}</span>
                        <span className="text-lg font-bold text-red-800 dark:text-red-300">{getStatusCount(filteredDelayedStatusCounts, FormStatus.CompletedOutOfTime)}</span>
                      </div>
                    </div>
                  </div>
                </GenericCard>
              </div>
            </div>
          </GenericCard>
        </div>
      )}
    </div>
  );
}
