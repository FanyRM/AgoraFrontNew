import { GenericInputInterface } from "@components/GenericInput";
import { Input } from "@heroui/react";
import { Icon } from "@iconify/react/dist/iconify.js";

export function InputInteger({ sValue, onValueChange, sLabel, placeholder, sId, isRequired, isEditable = true }: GenericInputInterface) {
  return (
    <Input
      value={sValue}
      onValueChange={onValueChange}
      label={sLabel}
      placeholder={placeholder}
      type="number"
      pattern="\d*"
      min="-2147483648"
      max="2147483647"
      id={sId}
      isRequired={isRequired}
      className="h-11"
      endContent={<Icon icon="fluent:number-symbol-square-20-filled" className="h-6 w-6 text-default-400" />}
      isDisabled={!isEditable}
    />
  );
}