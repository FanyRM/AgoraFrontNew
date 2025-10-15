import { GenericInputInterface } from "@components/GenericInput";
import { Input } from "@heroui/react";
import { Icon } from "@iconify/react/dist/iconify.js";
import { t } from "i18next";

export function InputString({ sValue, onValueChange, sLabel, placeholder, sId, isRequired, isEditable }: GenericInputInterface) {
  if (!isEditable) {
    return (
      <div className="w-full space-y-1">
        <p className="text-sm text-foreground-500 dark:text-foreground-400 font-medium">{sLabel}</p>
        <div className="text-base text-foreground bg-content2 dark:bg-content2/50 p-3 rounded-md">
          {sValue || <span className="italic text-foreground-400">{t("common:Comunes.SinInformacion")}</span>}
        </div>
      </div>
    );
  }

  return (
    <Input
      value={sValue}
      onValueChange={onValueChange}
      label={sLabel}
      placeholder={placeholder}
      id={sId}
      isRequired={isRequired}
      className="h-11"
      endContent={<Icon icon="solar:text-field-bold" className="h-6 w-6 text-default-400" />}
    />
  );
}