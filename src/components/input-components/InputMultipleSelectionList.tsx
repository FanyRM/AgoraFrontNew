import { Checkbox } from "@heroui/react";
import { useId } from "react";
import { GenericInputInterface } from "../GenericInput";

interface InputMultipleSelectionListProps extends GenericInputInterface {
    options: { value: string; label: string }[];
    showExtraInfo?: boolean;
    name?: string;
}

export function InputMultipleSelectionList({
    sValue,
    onValueChange,
    options,
    isEditable = true,
    name,
}: InputMultipleSelectionListProps) {
    const uniqueId = useId();
    const checkboxGroupName = name || uniqueId;

    const selectedValues = sValue
        ? typeof sValue === "string"
            ? sValue.split(",").filter((val) => val.trim() !== "")
            : Array.isArray(sValue)
                ? sValue
                : []
        : [];

    const handleCheckboxChange = (value: string, isChecked: boolean) => {
        let newSelectedValues: string[];

        if (isChecked) {
            newSelectedValues = [...selectedValues, value];
        } else {
            newSelectedValues = selectedValues.filter((val) => val !== value);
        }
        const newValue = newSelectedValues.join(",");
        onValueChange?.(newValue);
    };

    return (
        <div className="w-full space-y-2 mt-4">
            <div className="w-full flex flex-col space-y-1 ml-12">
                {options.map((opt) => (
                    <Checkbox
                        key={opt.value}
                        id={`${uniqueId}-opt-${opt.value}`}
                        name={checkboxGroupName}
                        value={opt.value}
                        isSelected={selectedValues.includes(opt.value)}
                        onValueChange={(isChecked) =>
                            handleCheckboxChange(opt.value, isChecked)
                        }
                        isDisabled={!isEditable}
                        className="accent-blue-600"
                    >
                        <span className="text-sm">{opt.label}</span>
                    </Checkbox>
                ))}
            </div>
        </div>
    );
}

