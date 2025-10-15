import chroma from "chroma-js";
import React, { useEffect, useState } from "react";
import CreatableSelect from "react-select/creatable";
import { SelectOption } from "shared/interfaces/DatatypeInterfaces";
import { StylesConfig } from "react-select";
import { useTranslation } from "react-i18next";

interface CreatableSelectProps {
  value: SelectOption | null;
  onChange: (option: SelectOption | null) => void;
  options: SelectOption[];
  placeholder?: string;
  isClearable?: boolean;
  isSearchable?: boolean;
  isRequired?: boolean;
  disableColorFeatures?: boolean;
  label?: string;
  showColorDot?: boolean;
  usePortal?: boolean;
  isInvalid?: boolean;
  errorMessage?: string;
  isDisabled?: boolean;
  onCreateOption?: (inputValue: string) => void;
  isLoading?: boolean;
  createOptionPosition?: "first" | "last";
  formatCreateLabel?: (inputValue: string) => string;
  isValidNewOption?: (inputValue: string, selectValue: SelectOption[], selectOptions: SelectOption[]) => boolean;
  getNewOptionData?: (inputValue: string, optionLabel: React.ReactNode) => SelectOption;
}

const defaultCreateOption = (label: string): SelectOption => ({
  label,
  value: label.toLowerCase().replace(/\W/g, ""),
});

export const selectColourStyles = (isDarkMode: boolean, disableColorFeatures = false, showColorDot = true, hasError = false): StylesConfig<SelectOption> => ({
  control: (styles) => ({
    ...styles,
    backgroundColor: isDarkMode ? "#27272a" : "#ffffff",
    borderColor: hasError ? "#ef4444" : isDarkMode ? "#35353b" : "#d1d5db",
    borderWidth: hasError ? "2px" : "1px",
    boxShadow: hasError ? `0 0 0 1px #ef4444` : "none",
    minHeight: "40px",
    borderRadius: "12px",
    "&:hover": {
      borderColor: hasError ? "#ef4444" : isDarkMode ? "#6b7280" : "#9ca3af",
    },
    "&:focus-within": {
      borderColor: hasError ? "#ef4444" : isDarkMode ? "#6b7280" : "#6b7280",
      boxShadow: hasError ? `0 0 0 1px #ef4444` : `0 0 0 1px #6b7280`,
    },
  }),
  menu: (styles) => ({
    ...styles,
    zIndex: 3000,
    backgroundColor: isDarkMode ? "#1f2937" : "#ffffff",
  }),
  menuPortal: (base) => ({ ...base, zIndex: 3000 }),
  option: (styles, { data, isDisabled, isFocused, isSelected }) => {
    // Estilos si el color está deshabilitado
    if (disableColorFeatures || !showColorDot) {
      return {
        ...styles,
        backgroundColor: isDisabled ? undefined : isSelected ? (isDarkMode ? "#4b5563" : "#d1d5db") : isFocused ? (isDarkMode ? "#374151" : "#f3f4f6") : undefined,
        color: isDarkMode ? "white" : "black",
        cursor: isDisabled ? "not-allowed" : "default",
        paddingLeft: "12px",
      };
    }

    // Estilos normales
    const baseColor = data.color ? chroma(data.color) : chroma(isDarkMode ? "#4b5563" : "#e5e7eb");
    return {
      ...styles,
      backgroundColor: isDisabled ? undefined : isSelected ? baseColor.css() : isFocused ? baseColor.alpha(0.2).css() : isDarkMode ? "#1f2937" : "#ffffff",
      color: isDisabled ? "#9ca3af" : isSelected ? (chroma.contrast(baseColor, "white") > 2 ? "white" : "black") : isDarkMode ? "#ffffff" : "#000000",
      cursor: isDisabled ? "not-allowed" : "default",
      position: "relative",
      ":active": {
        ...styles[":active"],
        backgroundColor: !isDisabled ? (isSelected ? baseColor.css() : baseColor.alpha(0.3).css()) : undefined,
      },
    };
  },
  singleValue: (styles) => ({
    ...styles,
    color: isDarkMode ? "white" : "black",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  }),
  placeholder: (styles) => ({
    ...styles,
    color: isDarkMode ? "#797981" : "#6b7280",
  }),
  input: (styles) => ({
    ...styles,
    color: isDarkMode ? "white" : "black",
  }),
});

export const GenericCreatableSelect: React.FC<CreatableSelectProps> = ({
  value,
  onChange,
  options,
  isClearable = true,
  isSearchable = true,
  isRequired = true,
  placeholder = null,
  disableColorFeatures = false,
  label,
  showColorDot = true,
  usePortal = true,
  isInvalid = false,
  errorMessage,
  isDisabled = false,
  onCreateOption,
  isLoading = false,
  createOptionPosition = "last",
  formatCreateLabel,
  getNewOptionData,
}) => {
  const { t } = useTranslation(["common"]);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [internalOptions, setInternalOptions] = useState(options);

  useEffect(() => {
    setInternalOptions(options);
  }, [options]);

  useEffect(() => {
    const checkTheme = () => {
      const theme = localStorage.getItem("heroui-theme");
      const isThemeDark = theme === "dark";

      const hasClassDark = document.documentElement.classList.contains("dark") || document.body.classList.contains("dark");

      setIsDarkMode(isThemeDark || hasClassDark);
    };
    checkTheme();
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === "attributes" && (mutation.attributeName === "class" || mutation.attributeName === "data-theme")) {
          checkTheme();
        }
      });
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });
    const handleThemeChange = () => checkTheme();
    window.addEventListener("themeChanged", handleThemeChange);

    window.addEventListener("storage", checkTheme);
    return () => {
      observer.disconnect();
      window.removeEventListener("themeChanged", handleThemeChange);
      window.removeEventListener("storage", checkTheme);
    };
  }, []);

  // Procesar opciones si están deshabilitadas las características de color
  const processedOptions = disableColorFeatures ? internalOptions.map((opt) => ({ ...opt, color: undefined })) : internalOptions;

  const formatOptionLabel = (data: SelectOption) => (
    <div className="flex items-center gap-2">
      {!disableColorFeatures && showColorDot && data.color && <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: data.color }} />}
      <span>{data.label}</span>
    </div>
  );

  const handleCreate = (inputValue: string) => {
    if (onCreateOption) {
      onCreateOption(inputValue);
    } else {
      const newOption = getNewOptionData ? getNewOptionData(inputValue, inputValue) : defaultCreateOption(inputValue);
      setInternalOptions((prev) => [...prev, newOption]);
      onChange(newOption);
    }
  };

  const [wasTouched, setWasTouched] = useState(false);
  const hasError = isInvalid && isRequired && wasTouched;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className={`text-sm ${hasError ? "text-red-500" : "text-foreground"}`}>
          {label}
          {isRequired && <span className="text-danger ml-1">*</span>}
        </label>
      )}

      <CreatableSelect<SelectOption>
        value={value}
        onChange={onChange}
        onBlur={() => setWasTouched(true)}
        onCreateOption={handleCreate}
        options={processedOptions}
        styles={selectColourStyles(isDarkMode, disableColorFeatures, showColorDot, isInvalid)}
        placeholder={!placeholder ? t("Comunes.Seleccionar") : placeholder}
        isClearable={isClearable}
        isSearchable={isSearchable}
        isDisabled={isDisabled || isLoading}
        isLoading={isLoading}
        menuPortalTarget={usePortal ? document.body : undefined}
        required={isRequired}
        className="react-select-container"
        classNamePrefix="react-select"
        formatOptionLabel={formatOptionLabel}
        createOptionPosition={createOptionPosition}
        formatCreateLabel={formatCreateLabel || ((inputValue: string) => `Crear "${inputValue}"`)}
        getNewOptionData={getNewOptionData}
      />
      {hasError && errorMessage && <p className="text-red-500 text-sm mt-1">{errorMessage}</p>}
    </div>
  );
};
