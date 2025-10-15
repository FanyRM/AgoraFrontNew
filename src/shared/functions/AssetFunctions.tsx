import { FieldTypeEnum, FieldTypeOrder, StaticFieldDTO } from "shared/interfaces/CustomFieldInterfaces";

export const getFieldTypeColors = (fieldType: FieldTypeEnum) => {
  switch (fieldType) {
    case FieldTypeEnum.String:
      return {
        gradient: "bg-gradient-to-b from-primary-400 to-primary-600",
        badgeBg: "bg-primary-100 dark:bg-primary-100/20",
        badgeText: "text-primary-700 dark:text-primary-300",
      };
    case FieldTypeEnum.Date:
    case FieldTypeEnum.Datetime:
      return {
        gradient: "bg-gradient-to-b from-success-400 to-success-600",
        badgeBg: "bg-success-100 dark:bg-success-100/20",
        badgeText: "text-success-700 dark:text-success-300",
      };
    case FieldTypeEnum.Image:
      return {
        gradient: "bg-gradient-to-b from-purple-400 to-purple-600",
        badgeBg: "bg-purple-100 dark:bg-purple-700/20",
        badgeText: "text-purple-700 dark:text-purple-500",
      };
    case FieldTypeEnum.Archive:
      return {
        gradient: "bg-gradient-to-b from-warning-400 to-warning-600",
        badgeBg: "bg-warning-100 dark:bg-warning-100/20",
        badgeText: "text-warning-700 dark:text-warning-300",
      };
    case FieldTypeEnum.Integer:
      return {
        gradient: "bg-gradient-to-b from-cyan-400 to-cyan-800",
        badgeBg: "bg-cyan-100 dark:bg-cyan-800/20",
        badgeText: "text-cyan-700 dark:text-cyan-400",
      };
    case FieldTypeEnum.Decimal:
      return {
        gradient: "bg-gradient-to-b from-teal-400 to-teal-600",
        badgeBg: "bg-teal-100 dark:bg-teal-600/20",
        badgeText: "text-teal-700 dark:text-teal-300",
      };
    case FieldTypeEnum.Float:
      return {
        gradient: "bg-gradient-to-b from-emerald-400 to-emerald-600",
        badgeBg: "bg-emerald-100 dark:bg-emerald-100/20",
        badgeText: "text-emerald-700 dark:text-emerald-300",
      };
    case FieldTypeEnum.Boolean:
      return {
        gradient: "bg-gradient-to-b from-pink-400 to-pink-600",
        badgeBg: "bg-pink-100 dark:bg-pink-600/20",
        badgeText: "text-pink-700 dark:text-pink-300",
      };
    case FieldTypeEnum.CustomCatalog:
      return {
        gradient: "bg-gradient-to-b from-indigo-400 to-indigo-600",
        badgeBg: "bg-indigo-100 dark:bg-indigo-100/20",
        badgeText: "text-indigo-700 dark:text-indigo-300",
      };
    default:
      return {
        gradient: "bg-gradient-to-b from-secondary-400 to-secondary-600",
        badgeBg: "bg-secondary-100 dark:bg-secondary-100/20",
        badgeText: "text-secondary-700 dark:text-secondary-300",
      };
  }
};

export const sortFieldsByTypeOrder = (a: StaticFieldDTO, b: StaticFieldDTO): number => {
  const positionA = FieldTypeOrder.findIndex(({ type }) => type === a.type);
  const positionB = FieldTypeOrder.findIndex(({ type }) => type === b.type);

  const defaultPosition = 99;

  return (positionA !== -1 ? positionA : defaultPosition) - (positionB !== -1 ? positionB : defaultPosition);
};
