import { ColorVariant } from "shared/interfaces/ColorInterfaces";
import { LaunchType } from "../types/FormTypes";

export const metricsConfig = [
  {
    key: "anonymous" as const,
    launchType: LaunchType.Anonymous,
    translationKey: "metrics.anonymous",
    icon: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z",
  },
  {
    key: "open" as const,
    launchType: LaunchType.Open,
    translationKey: "metrics.public",
    icon: "M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064",
  },
  {
    key: "assigned" as const,
    launchType: LaunchType.WithAssignments,
    translationKey: "metrics.assigned",
    icon: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
    expandable: true,
  },
  {
    key: "delayed" as const,
    launchType: LaunchType.AssignedWithFeedback,
    translationKey: "metrics.assignedWithDelay",
    icon: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z",
    expandable: true,
  },
];

export const getColorClasses = (colorVariant: ColorVariant) => {
  switch (colorVariant) {
    case "purple":
      return {
        gradient: "bg-gradient-to-br from-purple-50 to-violet-50 dark:from-purple-900/30 dark:to-violet-900/30",
        border: "border-purple-200/60 dark:border-purple-700/60",
        shadow: "hover:shadow-purple-200/50 dark:hover:shadow-purple-900/30",
        ring: "ring-purple-400 dark:ring-purple-500",
        button: "bg-gradient-to-br from-purple-500 to-violet-600",
        text: "text-purple-900 dark:text-purple-200",
        textSecondary: "text-purple-600 dark:text-purple-400",
        textTertiary: "text-purple-500 dark:text-purple-400",
        textBold: "text-purple-700 dark:text-purple-300",
        indicator: "bg-purple-400 dark:bg-purple-500",
        decoration: "from-purple-200/30 to-transparent dark:from-purple-700/30",
      };
    case "green":
      return {
        gradient: "bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-900/30 dark:to-green-900/30",
        border: "border-emerald-200/60 dark:border-emerald-700/60",
        shadow: "hover:shadow-emerald-200/50 dark:hover:shadow-emerald-900/30",
        ring: "ring-emerald-400 dark:ring-emerald-500",
        button: "bg-gradient-to-br from-emerald-500 to-green-600",
        text: "text-emerald-900 dark:text-emerald-200",
        textSecondary: "text-emerald-600 dark:text-emerald-400",
        textTertiary: "text-emerald-500 dark:text-emerald-400",
        textBold: "text-emerald-700 dark:text-emerald-300",
        indicator: "bg-emerald-400 dark:bg-emerald-500",
        decoration: "from-emerald-200/30 to-transparent dark:from-emerald-700/30",
      };
    case "GrisCarbón":
      return {
        gradient: "bg-gradient-to-br from-gray-50 to-slate-50 dark:from-gray-900/30 dark:to-slate-900/30",
        border: "border-gray-200/60 dark:border-gray-700/60",
        shadow: "hover:shadow-gray-200/50 dark:hover:shadow-gray-900/30",
        ring: "ring-gray-400 dark:ring-gray-500",
        button: "bg-gradient-to-br from-gray-500 to-slate-600",
        text: "text-gray-900 dark:text-gray-200",
        textSecondary: "text-gray-600 dark:text-gray-400",
        textTertiary: "text-gray-500 dark:text-gray-400",
        textBold: "text-gray-700 dark:text-gray-300",
        indicator: "bg-gray-400 dark:bg-gray-500",
        decoration: "from-gray-200/30 to-transparent dark:from-gray-700/30",
      };
    case "RosaCoral":
      return {
        gradient: "bg-gradient-to-br from-pink-50 to-rose-50 dark:from-pink-900/30 dark:to-rose-900/30",
        border: "border-pink-200/60 dark:border-pink-700/60",
        shadow: "hover:shadow-pink-200/50 dark:hover:shadow-pink-900/30",
        ring: "ring-pink-400 dark:ring-pink-500",
        button: "bg-gradient-to-br from-pink-500 to-rose-600",
        text: "text-pink-900 dark:text-pink-200",
        textSecondary: "text-pink-600 dark:text-pink-400",
        textTertiary: "text-pink-500 dark:text-pink-400",
        textBold: "text-pink-700 dark:text-pink-300",
        indicator: "bg-pink-400 dark:bg-pink-500",
        decoration: "from-pink-200/30 to-transparent dark:from-pink-700/30",
      };
    default:
      return {
        gradient: "bg-gradient-to-br from-gray-50 to-slate-50 dark:from-gray-900/30 dark:to-slate-900/30",
        border: "border-gray-200/60 dark:border-gray-700/60",
        shadow: "hover:shadow-gray-200/50 dark:hover:shadow-gray-900/30",
        ring: "ring-gray-400 dark:ring-gray-500",
        button: "bg-gradient-to-br from-gray-500 to-slate-600",
        text: "text-gray-900 dark:text-gray-200",
        textSecondary: "text-gray-600 dark:text-gray-400",
        textTertiary: "text-gray-500 dark:text-gray-400",
        textBold: "text-gray-700 dark:text-gray-300",
        indicator: "bg-gray-400 dark:bg-gray-500",
        decoration: "from-gray-200/30 to-transparent dark:from-gray-700/30",
      };
  }
};

export const colorHexMapLight: Record<ColorVariant, string> = {
  purple: "#c084fc",
  blue: "#60a5fa",
  indigo: "#818cf8",
  teal: "#2dd4bf",
  green: "#4ade80",
  orange: "#fb923c",
  yellow: "#facc15",
  red: "#f87171",
  rose: "#fb7185",
  gray: "#9ca3af",
  orangeligh: "#fed7aa",
  redligh: "#fca5a5",
  GrisCarbón: "#6b7280",
  RosaCoral: "#ec4899",
};

export const colorHexMapDark: Record<ColorVariant, string> = {
  purple: "#7c3aed",
  blue: "#1d4ed8",
  indigo: "#4338ca",
  teal: "#0f766e",
  green: "#15803d",
  orange: "#c2410c",
  yellow: "#a16207",
  red: "#dc2626",
  rose: "#be185d",
  gray: "#374151",
  orangeligh: "#c2410c",
  redligh: "#dc2626",
  GrisCarbón: "#374151",
  RosaCoral: "#be185d",
};

export const getColorHex = (colorVariant: ColorVariant, isDarkMode: boolean): string => {
  return isDarkMode ? colorHexMapDark[colorVariant] : colorHexMapLight[colorVariant];
};
