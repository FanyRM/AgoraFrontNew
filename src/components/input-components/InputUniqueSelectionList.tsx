import { useId } from "react";
import { GenericInputInterface } from "../GenericInput";

interface InputUniqueSelectionListProps extends GenericInputInterface {
    options: { value: string; label: string }[];
    showExtraInfo?: boolean;
    name?: string;
}

export function InputUniqueSelectionList({
    sValue,
    onValueChange,
    options,
    //isRequired,
    isEditable,
    //showExtraInfo = false,
    name,
}: InputUniqueSelectionListProps) {
    const uniqueId = useId();
    const radioGroupName = name || uniqueId;

    return (
        <div className="w-full">
            {/* Header con labels */}
            <div className="w-full flex">
                {options.map((opt) => (
                    <div
                        key={`header-${opt.value}`}
                        className="flex-1 px-2 py-2 text-center"
                    >
                        <label
                            htmlFor={`${uniqueId}-opt-${opt.value}`}
                            className="text-xs font-semibold cursor-pointer select-none"
                        >
                            {opt.label}
                        </label>
                    </div>
                ))}
            </div>

            {/* Radio buttons */}
            <div className="w-full flex">
                {options.map((opt) => (
                    <div
                        key={opt.value}
                        className="flex-1 flex justify-center py-2"
                    >
                        <input
                            id={`${uniqueId}-opt-${opt.value}`}
                            type="radio"
                            name={radioGroupName}
                            value={opt.value}
                            checked={sValue === opt.value}
                            onChange={(e) => onValueChange?.(e.target.value)}
                            disabled={!isEditable}
                            className="w-5 h-5 accent-blue-600 cursor-pointer"
                        />
                    </div>
                ))}
            </div>
        </div>
    );
}
