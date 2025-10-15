import { DatePicker } from "@heroui/react";
import { DateValue, parseDate, today } from "@internationalized/date";

interface Props {
  onChange: (val: any) => void;
  sLabel: string;
  isRequired: boolean;
  sValue?: string;
  readOnly?: boolean;
}

export function GenericDatePicker({ onChange, sLabel, isRequired, sValue, readOnly = false, }: Props) {

  const value: DateValue = isValidDateString(sValue)
    ? parseDate(sValue!)
    : today("UTC");

  return (
    <DatePicker
      label={sLabel}
      selectorButtonPlacement="end"
      onChange={onChange}
      isRequired={isRequired}
      isDisabled={readOnly}
      value={value as any}          // Cambié de defaultValue a value
    />
  );
}

function isValidDateString(val?: string): boolean {
  return !!val && /^\d{4}-\d{2}-\d{2}$/.test(val);
}

