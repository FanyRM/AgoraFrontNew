import { Chip } from "@heroui/react";
import { ReactNode } from "react";
import { useTranslation } from "react-i18next";

type ChipTagProps = {
  children?: ReactNode;
  sColor: ColorVariant;
  display?: "name" | "color";
};

const colorTranslationKeys: Record<ColorVariant, string> = {
  purple: "common:Comunes.Colores.purple",
  blue: "common:Comunes.Colores.blue",
  indigo: "common:Comunes.Colores.indigo",
  teal: "common:Comunes.Colores.teal",
  green: "common:Comunes.Colores.green",
  orange: "common:Comunes.Colores.orange",
  yellow: "common:Comunes.Colores.yellow",
  red: "common:Comunes.Colores.red",
  rose: "common:Comunes.Colores.rose",
  gray: "common:Comunes.Colores.gray",
  generic: "common:Comunes.Colores.generic",
  orangeligh: "common:Comunes.Colores.orangeligh",
  redligh: "common:Comunes.Colores.redligh",
  GrisCarbón: "common:Comunes.Colores.GrisCarbón",
  RosaCoral: "common:Comunes.Colores.RosaCoral",
};

type ColorVariant =
  | "purple"
  | "blue"
  | "indigo"
  | "teal"
  | "green"
  | "orange"
  | "yellow"
  | "red"
  | "rose"
  | "gray"
  | "generic"
  | "orangeligh"
  | "redligh"
  | "GrisCarbón"
  | "RosaCoral";

const ColorVariants: Record<ColorVariant, string> = {
  purple: "bg-violet-400 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
  blue: "bg-blue-400 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  indigo: "bg-indigo-400 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-300",
  teal: "bg-teal-400 text-teal-800 dark:bg-teal-900 dark:text-teal-300",
  green: "bg-green-400 text-green-800 dark:bg-green-900 dark:text-green-300",
  orange: "bg-orange-400 text-orange-800 dark:bg-orange-900 dark:text-orange-300",
  yellow: "bg-yellow-400 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
  red: "bg-red-400 text-red-800 dark:bg-red-900 dark:text-red-300",
  rose: "bg-rose-400 text-rose-800 dark:bg-rose-900 dark:text-rose-300",
  gray: "bg-neutral-400 text-neutral-800 dark:bg-neutral-900 dark:text-neutral-300",
  generic: "bg-indigo-300 text-blue-900 dark:bg-indigo-500 dark:text-violet-200",
  orangeligh: "bg-orange-300 text-orange-700 dark:bg-orange-800 dark:text-orange-200",
  redligh: "bg-red-300 text-red-700 dark:bg-red-800 dark:text-red-200",
  GrisCarbón: "bg-gray-500 text-gray-700 dark:bg-gray-700 dark:text-gray-300",
  RosaCoral: "bg-pink-500 text-pink-200 dark:bg-pink-700 dark:text-pink-300",
};

export function ChipTag({ children, sColor, display = "name" }: ChipTagProps) {
  const { t } = useTranslation(["common"]);
  const translatedColor = t(colorTranslationKeys[sColor]);
  const content = display === "color" ? translatedColor : children;

  return (
    <Chip size="sm" color="success" className={`${ColorVariants[sColor]} rounded gap-1 m-1`} title={display === "name" ? translatedColor : undefined}>
      {content}
    </Chip>
  );
}
