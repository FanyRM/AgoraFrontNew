import { GenericInputInterface } from "@components/GenericInput";
import { Input } from "@heroui/react";
import { Icon } from "@iconify/react/dist/iconify.js";

export function InputDecimal({ sValue, onValueChange, sLabel, placeholder, sId, isRequired, isEditable = true }: GenericInputInterface) {
  return (
    <Input
      value={sValue}
      onValueChange={onValueChange}
      label={sLabel}
      labelPlacement="inside"
      placeholder={placeholder}
      type="number"
      step="0.1"
      min="-7.9228e28"
      max="7.9228e28"
      id={sId}
      isRequired={isRequired}
      className="h-11"
      endContent={<Icon icon="mdi:calculator" className="h-6 w-6 text-default-400" />}
      isDisabled={!isEditable}
    />
  );
}