import { FormStatusCountDTO } from "@modules/forms/types/FormTypes";
import { FormStatus } from "@modules/responses/types/ResponseTypes";
import ReactECharts from "echarts-for-react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";

interface DonutChartData {
  value: number;
  name: string;
  itemStyle: { color: string };
}

interface DonutChartProps {
  statusCounts: FormStatusCountDTO[] | undefined;
  title: string;
  isDarkMode: boolean;
  type: "assigned" | "delayed";
  height?: string;
}

export function DonutChart({ statusCounts, title, isDarkMode, type, height = "350px" }: DonutChartProps) {
  const { t } = useTranslation("metrics", { useSuspense: false });

  const getStatusCount = (status: FormStatus): number => {
    if (!statusCounts) return 0;
    const statusData = statusCounts.find((item) => item.formStatus === status);
    return statusData ? statusData.countFormStatus : 0;
  };

  const getChartColors = (isDark: boolean) => ({
    textPrimary: isDark ? "#F9FAFB" : "#1F2937",
    textSecondary: isDark ? "#D1D5DB" : "#6B7280",
    tooltipBg: isDark ? "rgba(31, 41, 55, 0.95)" : "rgba(255, 255, 255, 0.95)",
  });

  const chartData = useMemo((): DonutChartData[] => {
    const baseData = [
      {
        value: getStatusCount(FormStatus.Assigned),
        name: t("metrics.status.notStarted"),
        itemStyle: {
          color: isDarkMode ? "#EAB308" : "#FBBF24",
        },
      },
      {
        value: getStatusCount(FormStatus.InProgress),
        name: t("metrics.status.inProcess"),
        itemStyle: {
          color: isDarkMode ? "#EA580C" : "#FB923C",
        },
      },
      {
        value: getStatusCount(FormStatus.Completed),
        name: t("metrics.status.completed"),
        itemStyle: {
          color: isDarkMode ? "#16A34A" : "#34D399",
        },
      },
      {
        value: getStatusCount(FormStatus.CompletedOutOfTime),
        name: t("metrics.status.completedOutOfTime"),
        itemStyle: {
          color: isDarkMode ? "#DC2626" : "#F87171",
        },
      },
    ];

    if (type === "delayed") {
      baseData.splice(3, 0, {
        value: getStatusCount(FormStatus.Feedback),
        name: t("metrics.status.inFeedback"),
        itemStyle: {
          color: isDarkMode ? "#2563EB" : "#60A5FA",
        },
      });
    }

    // Calcula la suma total de los valores
    const totalValue = baseData.reduce((sum, item) => sum + item.value, 0);

    // Si el total es 0, retorna los datos completos (con todos los 0) para que se muestren
    // Si no, filtra los elementos con valor 0 para no mostrarlos
    return totalValue === 0 ? baseData : baseData.filter((item) => item.value > 0);
  }, [statusCounts, isDarkMode, type, t, getStatusCount]);

  const chartOption = useMemo(() => {
    const colors = getChartColors(isDarkMode);

    return {
      backgroundColor: "transparent",
      title: {
        text: title,
        left: "center",
        top: 0,
        textStyle: {
          fontSize: 16,
          fontWeight: "bold",
          color: colors.textPrimary,
        },
      },
      tooltip: {
        trigger: "item",
        backgroundColor: colors.tooltipBg,
        borderWidth: 0,
        borderRadius: 8,
        boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
        textStyle: {
          color: colors.textPrimary,
          fontSize: 12,
        },
      },
      legend: {
        bottom: "10%",
        left: "center",
        itemWidth: 12,
        itemHeight: 12,
        itemGap: type === "delayed" ? 15 : 20,
        textStyle: {
          fontSize: 11,
          color: colors.textSecondary,
        },
      },
      series: [
        {
          name: type === "assigned" ? t("metrics.assigned") : t("metrics.assignedWithDelay"),
          type: "pie",
          radius: ["40%", "70%"],
          center: ["50%", "45%"],
          avoidLabelOverlap: false,
          padAngle: 5,
          itemStyle: {
            borderRadius: 10,
          },
          label: {
            show: false,
            position: "center",
          },
          emphasis: {
            label: {
              show: false,
              fontSize: 40,
              fontWeight: "bold",
              color: colors.textPrimary,
            },
          },
          labelLine: {
            show: false,
          },
          data: chartData,
        },
      ],
    };
  }, [chartData, title, isDarkMode, type, t]);

  return <ReactECharts key={`${type}-chart-${Date.now()}`} option={chartOption} style={{ height }} />;
}
