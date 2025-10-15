export const listColors = [
  { value: "purple", label: "Purple" },
  { value: "blue", label: "Blue" },
  { value: "indigo", label: "Indigo" },
  { value: "teal", label: "Teal" },
  { value: "green", label: "Green" },
  { value: "orange", label: "Orange" },
  { value: "yellow", label: "Yellow" },
  { value: "red", label: "Red" },
  { value: "rose", label: "Rose" },
  { value: "gray", label: "Gray" },
  { value: "orangeligh", label: "Orange Light" },
  { value: "redligh", label: "Red Light" },
  { value: "GrisCarbón", label: "GrisCarbón" },
  { value: "RosaCoral", label: "RosaCoral" },
];

export const colorTranslationKeys: Record<ColorVariant, string> = {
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
  orangeligh: "common:Comunes.Colores.orangeligh",
  redligh: "common:Comunes.Colores.redligh",
  GrisCarbón: "common:Comunes.Colores.anonimo",
  RosaCoral: "common:Comunes.Colores.asignadoFeedback",
};

export type ColorVariant = "purple" | "blue" | "indigo" | "teal" | "green" | "orange" | "yellow" | "red" | "rose" | "gray" | "orangeligh" | "redligh" | "GrisCarbón" | "RosaCoral";

export const ColorVariants: Record<ColorVariant, string> = {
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
  orangeligh: "bg-orange-300 text-orange-700 dark:bg-orange-800 dark:text-orange-200",
  redligh: "bg-red-300 text-red-700 dark:bg-red-800 dark:text-red-200",
  GrisCarbón: "bg-gray-500 text-gray-100 dark:bg-gray-700 dark:text-gray-200",
  RosaCoral: "bg-pink-500 text-pink-800 dark:bg-pink-700 dark:text-pink-300",
};

export const colorHexMap: Record<ColorVariant, string> = {
  purple: "#a78bfa",
  blue: "#60a5fa",
  indigo: "#818cf8",
  teal: "#5eead4",
  green: "#4ade80",
  orange: "#fb923c",
  yellow: "#facc15",
  red: "#E4080A",
  rose: "#fb7185",
  gray: "#9ca3af",
  orangeligh: "#F09F02",
  redligh: "#F04B2B",
  GrisCarbón: "#6B7280",
  RosaCoral: "#F43F5E",
};