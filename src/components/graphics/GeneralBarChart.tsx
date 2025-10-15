import { useMemo } from "react";
import ReactECharts from "echarts-for-react";
import { useTranslation } from "react-i18next";
import { getLaunchTypeColor, LaunchType } from "@modules/forms/types/FormTypes";
import { getColorHex } from "@modules/forms/components/MetricsHelper";

interface GeneralBarChartProps {
  anonymousTotal: number;
  openTotal: number;
  assignedTotal: number;
  assignedWithFeedbackTotal: number;
  isDarkMode: boolean;
}

export function GeneralBarChart({ anonymousTotal, openTotal, assignedTotal, assignedWithFeedbackTotal, isDarkMode }: GeneralBarChartProps) {
  const { t } = useTranslation("metrics", { useSuspense: false });
  
  const getChartColors = (isDark: boolean) => {
    const anonymousColor = getColorHex(getLaunchTypeColor(LaunchType.Anonymous), isDark);
    const publicColor = getColorHex(getLaunchTypeColor(LaunchType.Open), isDark);
    const assignedColor = getColorHex(getLaunchTypeColor(LaunchType.WithAssignments), isDark);
    const assignedWithDelayColor = getColorHex(getLaunchTypeColor(LaunchType.AssignedWithFeedback), isDark);
    
    return {
      anonymous: anonymousColor,
      public: publicColor,
      assigned: assignedColor,
      assignedWithDelay: assignedWithDelayColor,
      textPrimary: isDark ? "#F9FAFB" : "#1F2937",
      textSecondary: isDark ? "#D1D5DB" : "#6B7280",
      gridLines: isDark ? "#374151" : "#F3F4F6",
      tooltipBg: isDark ? "rgba(31, 41, 55, 0.95)" : "rgba(255, 255, 255, 0.95)",
    };
  };

  const chartOption = useMemo(() => {
    const colors = getChartColors(isDarkMode);
    const data = [
      { name: t("metrics.anonymous"), value: anonymousTotal, color: colors.anonymous },
      { name: t("metrics.public"), value: openTotal, color: colors.public },
      { name: t("metrics.assigned"), value: assignedTotal, color: colors.assigned },
      { name: t("metrics.assignedWithDelay"), value: assignedWithFeedbackTotal, color: colors.assignedWithDelay },
    ];

    return {
      backgroundColor: "transparent",
      title: {
        text: t("metrics.generalProgress"),
        left: "center",
        top: 20,
        textStyle: {
          fontSize: 16,
          fontWeight: "bold",
          color: colors.textPrimary,
        },
      },
      tooltip: {
        trigger: "axis",
        backgroundColor: colors.tooltipBg,
        borderWidth: 0,
        borderRadius: 8,
        boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
        textStyle: {
          color: colors.textPrimary,
          fontSize: 12,
        },
        axisPointer: {
          type: "shadow",
          shadowStyle: {
            color: "rgba(0,0,0,0.1)",
          },
        },
      },
      grid: {
        left: "10%",
        right: "10%",
        bottom: "10%",
        top: "20%",
        containLabel: true,
      },
      xAxis: {
        type: "category",
        data: data.map((item) => item.name),
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: {
          fontSize: 10,
          color: colors.textPrimary,
          fontWeight: "500",
          rotate: 0,
          margin: 10,
          interval: 0,
        },
      },
      yAxis: {
        type: "value",
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: {
          fontSize: 11,
          color: colors.textSecondary,
        },
        splitLine: {
          lineStyle: {
            color: colors.gridLines,
            width: 1,
          },
        },
      },
      series: [
        {
          type: "bar",
          barWidth: "60%",
          data: data.map((item) => ({
            value: item.value,
            itemStyle: {
              color: {
                type: "linear",
                x: 0,
                y: 1,
                x2: 0,
                y2: 0,
                colorStops: [
                  { offset: 0, color: item.color },
                  { offset: 1, color: item.color + "CC" },
                ],
              },
              borderRadius: [6, 6, 0, 0],
              shadowBlur: 12,
              shadowColor: item.color + "30",
              shadowOffsetY: 4,
            },
          })),
          label: {
            show: true,
            position: "top",
            fontSize: 12,
            fontWeight: "bold",
            color: colors.textPrimary,
          },
          animationDelay: function (idx: number) {
            return idx * 150;
          },
          animationDuration: 1200,
          animationEasing: "elasticOut",
        },
      ],
      animationDuration: 1000,
      animationEasing: "cubicOut",
    };
  }, [anonymousTotal, openTotal, assignedTotal, assignedWithFeedbackTotal, isDarkMode, t]);

  return <ReactECharts option={chartOption} style={{ height: "450px" }} />;
}