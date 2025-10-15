import { Chip } from "@heroui/react";
import { useTranslation } from "react-i18next";
import { getRoleColor, roleTranslationKeys } from "./RoleConfig";

interface ChipRoleProps {
  group: string;
}

export const ChipRole = (chipRoleProps: ChipRoleProps) => {
  const { t } = useTranslation(["pageNames", "common"]);

  const colorClasses = getRoleColor(chipRoleProps.group);
  const translatedRole = t(roleTranslationKeys[chipRoleProps.group] || chipRoleProps.group);

  return (
    <Chip size="sm" className={`${colorClasses} rounded gap-1 m-1 truncate max-w-[100px]`}>
      {translatedRole}
    </Chip>
  );
};
