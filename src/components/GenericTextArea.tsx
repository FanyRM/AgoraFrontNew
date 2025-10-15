import React, { useState, useEffect, useCallback } from "react";
import { Textarea } from "@heroui/react";
import { t } from "i18next";

interface GenericTextAreaProps {
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onValueChange?: (value: string) => void;
  onValidationChange?: (isValid: boolean, errorMessage: string) => void;
  label?: string;
  placeholder?: string;
  id?: string;
  isRequired?: boolean;
  isReadOnly?: boolean;
  minRows?: number;
  maxRows?: number;
  maxLength?: number;
  minLength?: number;
  className?: string;
  description?: string;
  showCounter?: boolean;
  isInvalid?: boolean;
  errorMessage?: string;
  validationRules?: {
    required?: boolean;
    minLength?: number;
    maxLength?: number;
    pattern?: RegExp;
    customValidator?: (value: string) => string | null;
  };
}

export function GenericTextArea({
  value = "",
  onChange,
  onValueChange,
  onValidationChange,
  label = "",
  placeholder = "",
  id = "",
  isRequired = false,
  isReadOnly = false,
  minRows = 4,
  maxRows = 8,
  maxLength,
  className = "w-full",
  description = "",
  showCounter = false,
  isInvalid = false,
  errorMessage,
  validationRules,
}: GenericTextAreaProps) {
  const [internalValue, setInternalValue] = useState<string>(value);
  const [internalError, setInternalError] = useState<string>("");
  const [internalIsInvalid, setInternalIsInvalid] = useState<boolean>(false);

  const currentValue = value !== undefined ? value : internalValue;
  const currentIsInvalid = isInvalid || internalIsInvalid;
  const currentErrorMessage = errorMessage || internalError;

  useEffect(() => {
    if (value !== undefined) {
      setInternalValue(value);
    }
  }, [value]);

  const validateValue = useCallback(
    (inputValue: string): string => {
      if (!validationRules) return "";

      if (validationRules.required && !inputValue.trim()) {
        return t("Comunes.aCampoRequerido");
      }

      if (validationRules.minLength && inputValue.length < validationRules.minLength) {
        return `${t("Comunes.Campo")} ${validationRules.minLength} ${t("Comunes.Cantidad")}`;
      }

      if (validationRules.maxLength && inputValue.length > validationRules.maxLength) {
        return `${t("Comunes.ValidacionExceso")} ${validationRules.maxLength} ${t("Comunes.Cantidad")}`;
      }

      if (validationRules.pattern && !validationRules.pattern.test(inputValue)) {
        return t("Comunes.Formado");
      }

      if (validationRules.customValidator) {
        const customError = validationRules.customValidator(inputValue);
        if (customError) return customError;
      }

      return "";
    },
    [validationRules],
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const newValue = e.target.value;

      // Update internal state if value is uncontrolled
      if (value === undefined) {
        setInternalValue(newValue);
      }

      // Always validate if validation rules exist
      if (validationRules) {
        const error = validateValue(newValue);
        setInternalError(error);
        setInternalIsInvalid(!!error);

        // Notify parent about validation state
        onValidationChange?.(!!!error, error);
      }

      // Call external handlers
      onChange?.(e);
      onValueChange?.(newValue);
    },
    [value, validationRules, validateValue, onChange, onValueChange, onValidationChange],
  );

  const handleBlur = useCallback(() => {
    if (validationRules) {
      const error = validateValue(currentValue);
      setInternalError(error);
      setInternalIsInvalid(!!error);

      // Notify parent about validation state
      onValidationChange?.(!!!error, error);
    }
  }, [validationRules, currentValue, validateValue, onValidationChange]);

  // Calculate counter color
  const getCounterColor = () => {
    if (!maxLength) return "text-gray-400";

    const percentage = currentValue.length / maxLength;
    if (percentage >= 1) return "text-red-500";
    if (percentage >= 0.9) return "text-orange-500";
    return "text-gray-400";
  };

  return (
    <div className={className}>
      <Textarea
        value={currentValue}
        onChange={handleChange}
        onBlur={handleBlur}
        label={label}
        placeholder={placeholder}
        id={id}
        isRequired={isRequired}
        isReadOnly={isReadOnly}
        isInvalid={currentIsInvalid}
        errorMessage={currentErrorMessage}
        description={description}
        minRows={minRows}
        maxRows={maxRows}
        maxLength={maxLength}
        classNames={{
          input: `text-base`,
          inputWrapper: `p-4 bg-white border dark:bg-[#27272a] dark:border-gray-800`,
          label: "text-sm font-medium",
          errorMessage: "text-xs",
          description: "text-xs text-gray-500",
        }}
        endContent={
          showCounter && maxLength ? (
            <div className="flex flex-col items-end gap-1">
              <span className={`text-xs ${getCounterColor()}`}>
                {currentValue.length}/{maxLength}
              </span>
            </div>
          ) : undefined
        }
      />
    </div>
  );
}
