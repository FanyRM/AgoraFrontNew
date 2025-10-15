import { GenericInputInterface } from "@components/GenericInput";
import { Input } from "@heroui/react";
import { Icon } from "@iconify/react/dist/iconify.js";

export function InputFloat({ sValue, onValueChange, sLabel, placeholder, sId, isRequired }: GenericInputInterface) {
  return (
    <Input
      value={sValue}
      onValueChange={onValueChange}
      label={sLabel}
      labelPlacement="inside"
      placeholder={placeholder}
      type="number"
      step="any"
      min="-3.4e38"
      max="3.4e38"
      id={sId}
      isRequired={isRequired}
      className="h-11"
      endContent={<Icon icon="fluent-mdl2:decimals" className="h-6 w-6 text-default-400" />}
    />
  );
}