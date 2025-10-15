import React, { useEffect, useState } from "react";
import Select from "react-select";
import { useTranslation } from "react-i18next";
import { StylesConfig } from "react-select";
import { Icon } from "@iconify/react";
import { SelectOption } from "shared/interfaces/DatatypeInterfaces";
import chroma from "chroma-js";

const selectIconStyles = (isDarkMode: boolean): StylesConfig<SelectOption> => ({
  control: (styles) => ({
    ...styles,
    backgroundColor: isDarkMode ? "#27272a" : "#ffffff",
    borderColor: isDarkMode ? "#4b5563" : "#d1d5db",
    boxShadow: "none",
    minHeight: "40px",
    borderRadius: "12px",
    "&:hover": {
      borderColor: isDarkMode ? "#6b7280" : "#9ca3af",
    },
    color: isDarkMode ? "white" : "black",
  }),
  menu: (styles) => ({
    ...styles,
    zIndex: 3000,
    backgroundColor: isDarkMode ? "#1f2937" : "#ffffff",
  }),
  menuPortal: (base) => ({ ...base, zIndex: 3000 }),
  option: (styles, { data, isDisabled, isFocused, isSelected }) => {
    const baseColor = data.color ? chroma(data.color) : chroma(isDarkMode ? "#4b5563" : "#e5e7eb");
    return {
      ...styles,
      display: "flex",
      alignItems: "center",
      gap: "0.5rem",
      backgroundColor: isDisabled ? undefined : isSelected ? baseColor.css() : isFocused ? baseColor.alpha(0.2).css() : isDarkMode ? "#1f2937" : "#ffffff",
      color: isDisabled ? "#9ca3af" : isSelected ? (chroma.contrast(baseColor, "white") > 2 ? "white" : "black") : isDarkMode ? "#ffffff" : "#000000",
      cursor: isDisabled ? "not-allowed" : "default",
      ":active": {
        ...styles[":active"],
        backgroundColor: !isDisabled ? (isSelected ? baseColor.css() : baseColor.alpha(0.3).css()) : undefined,
      },
    };
  },
  singleValue: (styles) => ({
    ...styles,
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    color: isDarkMode ? "white" : "black",
  }),
  placeholder: (styles) => ({
    ...styles,
    color: isDarkMode ? "#9ca3af" : "#6b7280",
  }),
  input: (styles) => ({
    ...styles,
    color: isDarkMode ? "white" : "black",
  }),
});

interface IconSelectProps {
  value: SelectOption | null;
  onChange: (option: SelectOption | null) => void;
  options: SelectOption[];
  placeholder?: string;
  isClearable?: boolean;
  isSearchable?: boolean;
  isRequired?: boolean;
  label?: string;
  disableColorFeatures?: boolean;
}

export const IconSelect: React.FC<IconSelectProps> = ({
  value,
  onChange,
  options,
  placeholder,
  isClearable = true,
  isSearchable = true,
  isRequired = true,
  label,
  disableColorFeatures = false,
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

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label className="text-sm mb-1 text-foreground">
          {label}
          {isRequired && <span className="text-danger ml-1">*</span>}
        </label>
      )}

      <Select<SelectOption>
        value={value}
        onChange={onChange}
        options={disableColorFeatures ? options.map((opt) => ({ ...opt, color: undefined })) : options}
        placeholder={placeholder || t("Comunes.SeleccionarOpcion")}
        styles={selectIconStyles(isDarkMode)}
        isClearable={isClearable}
        isSearchable={isSearchable}
        menuPortalTarget={document.body}
        required={isRequired}
        className="react-select-container"
        classNamePrefix="react-select"
        formatOptionLabel={(data) => (
          <div className="flex items-center gap-2">
            {data.icon && <Icon icon={data.icon} width={18} height={18} />}
            {data.label}
          </div>
        )}
      />
    </div>
  );
};
