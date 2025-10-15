import chroma from "chroma-js";
import React, { useEffect, useState } from "react";
import Select from "react-select";
import { SelectOption } from "shared/interfaces/DatatypeInterfaces";
import { StylesConfig } from "react-select";
import { useTranslation } from "react-i18next";

interface ColorSelectProps {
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
}

export const selectColourStyles = (isDarkMode: boolean, disableColorFeatures = false, showColorDot = true, hasError = false, isDisabled = false): StylesConfig<SelectOption> => ({
  control: (styles) => ({
    ...styles,
    backgroundColor: isDisabled ? (isDarkMode ? "#191919ff" : "#F3F4F6") : isDarkMode ? "#27272a" : "#ffffff", // Colores normales

    borderColor: hasError ? "#ef4444" : isDisabled ? (isDarkMode ? "#2f3030ff" : "#D1D5DB") : isDarkMode ? "#161617ff" : "#d1d5db",

    borderWidth: hasError ? "2px" : "1px",
    boxShadow: hasError ? `0 0 0 1px #ef4444` : "none",
    minHeight: "40px",
    borderRadius: "12px",

    "&:hover": {
      borderColor: hasError ? "#ef4444" : isDisabled ? (isDarkMode ? "#4B5563" : "#D1D5DB") : isDarkMode ? "#6b7280" : "#9ca3af",
      cursor: isDisabled ? "not-allowed" : "default",
    },
    "&:focus-within": {
      borderColor: hasError ? "#ef4444" : isDisabled ? (isDarkMode ? "#4B5563" : "#D1D5DB") : isDarkMode ? "#6b7280" : "#6b7280",
      boxShadow: hasError ? `0 0 0 1px #ef4444` : isDisabled ? "none" : `0 0 0 1px #6b7280`,
    },
  }),
  menu: (styles) => ({
    ...styles,
    zIndex: 3000,
    backgroundColor: isDarkMode ? "#1f2937" : "#ffffff",
  }),
  menuPortal: (base) => ({ ...base, zIndex: 3000 }),
  option: (styles, { data, isDisabled: isOptionDisabled, isFocused, isSelected }) => {
    if (disableColorFeatures || !showColorDot) {
      return {
        ...styles,
        backgroundColor: isOptionDisabled ? undefined : isSelected ? (isDarkMode ? "#4b5563" : "#d1d5db") : isFocused ? (isDarkMode ? "#374151" : "#f3f4f6") : undefined,
        color: isOptionDisabled ? (isDarkMode ? "#6B7280" : "#9CA3AF") : isDarkMode ? "white" : "black",
        cursor: isOptionDisabled ? "not-allowed" : "default",
        paddingLeft: "12px",
      };
    }
    // Estilos con color
    const baseColor = data.color ? chroma(data.color) : chroma(isDarkMode ? "#4b5563" : "#e5e7eb");
    return {
      ...styles,
      backgroundColor: isOptionDisabled ? undefined : isSelected ? baseColor.css() : isFocused ? baseColor.alpha(0.2).css() : isDarkMode ? "#1f2937" : "#ffffff",
      color: isOptionDisabled
        ? isDarkMode
          ? "#6B7280"
          : "#9CA3AF"
        : isSelected
          ? chroma.contrast(baseColor, "white") > 2
            ? "white"
            : "black"
          : isDarkMode
            ? "#ffffff"
            : "#000000",
      cursor: isOptionDisabled ? "not-allowed" : "default",
      position: "relative",
      ":active": {
        ...styles[":active"],
        backgroundColor: !isOptionDisabled ? (isSelected ? baseColor.css() : baseColor.alpha(0.3).css()) : undefined,
      },
    };
  },
  singleValue: (styles) => ({
    ...styles,
    color: isDisabled ? (isDarkMode ? "#9CA3AF" : "#6B7280") : isDarkMode ? "white" : "black",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  }),
  placeholder: (styles) => ({
    ...styles,
    color: isDisabled ? (isDarkMode ? "#6B7280" : "#9CA3AF") : isDarkMode ? "#797981" : "#6b7280",
  }),
  input: (styles) => ({
    ...styles,
    color: isDarkMode ? "white" : "black",
  }),
});

export const GenericSelect: React.FC<ColorSelectProps> = ({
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
}) => {
  const { t } = useTranslation(["common"]);
  const [isDarkMode, setIsDarkMode] = useState(false);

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
  const processedOptions = disableColorFeatures ? options.map((opt) => ({ ...opt, color: undefined })) : options;

  const formatOptionLabel = (data: SelectOption) => (
    <div className="flex items-center gap-2">
      {!disableColorFeatures && showColorDot && data.color && <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: data.color }} />}
      <span>{data.label}</span>
    </div>
  );

  const [wasTouched, setWasTouched] = useState<boolean>(false);
  const hasError = isInvalid && isRequired && wasTouched;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className={`text-sm ${hasError ? "text-red-500" : "text-foreground"}`}>
          {label}
          {isRequired && <span className="text-danger ml-1">*</span>}
        </label>
      )}
      <Select<SelectOption>
        value={value}
        onChange={onChange}
        onBlur={() => setWasTouched(true)}
        options={processedOptions}
        styles={selectColourStyles(isDarkMode, disableColorFeatures, showColorDot, isInvalid, isDisabled)}
        placeholder={!placeholder ? t("Comunes.ConfirmActionModal.MotivoPlaceholder") : placeholder}
        isClearable={isClearable}
        isSearchable={isSearchable}
        menuPortalTarget={usePortal ? document.body : undefined}
        required={isRequired}
        className="react-select-container"
        classNamePrefix="react-select"
        formatOptionLabel={formatOptionLabel}
        isDisabled={isDisabled}
      />
      {hasError && errorMessage && <p className="text-red-500 text-sm mt-1">{errorMessage}</p>}
    </div>
  );
};
