import chroma from "chroma-js";
import React, { useEffect, useState } from "react";
import Select from "react-select";
import { SelectOption } from "shared/interfaces/DatatypeInterfaces";
import { StylesConfig } from "react-select";
import { useTranslation } from "react-i18next";

interface MultiColorSelectProps {
  value: SelectOption[] | null;
  onChange: (options: SelectOption[] | null) => void;
  options: SelectOption[];
  placeholder?: string;
  isClearable?: boolean;
  isSearchable?: boolean;
  isRequired?: boolean;
  label?: string;
  showError?: boolean;
  showColorDot?: boolean;
  isReadOnly?: boolean; // NUEVA PROP
}

const colorMap: Record<string, string> = {
  rose: "#ff007f",
  // agregar aqui un color por si llega a fallar
};

const getSafeColor = (color: string | undefined, fallback = "#e5e7eb") => {
  if (!color) return fallback;
  const colorValue = colorMap[color.toLowerCase()] || color;
  try {
    return chroma(colorValue).css();
  } catch (e) {
    return fallback;
  }
};

export const multiSelectColourStyles = (isDarkMode: boolean, hasError = false, isReadOnly = false): StylesConfig<SelectOption, true> => ({
  container: (styles) => ({
    ...styles,
    width: '100%',
  }),
  control: (styles) => ({
    ...styles,
    width: '100%',
    minWidth: '220px',
    backgroundColor: isReadOnly 
      ? (isDarkMode ? "#18191a" : "#f9fafb") 
      : (isDarkMode ? "#27272a" : "#ffffff"),
    borderColor: isReadOnly 
      ? (isDarkMode ? "#374151" : "#e5e7eb")
      : (hasError ? "#f31260" : isDarkMode ? "#4b5563" : "#d1d5db"),
    boxShadow: hasError && !isReadOnly ? "0 0 0 1.05px #f31260" : "none",
    "&:hover": {
      borderColor: isReadOnly 
        ? (isDarkMode ? "#374151" : "#e5e7eb")
        : (hasError ? "#f31260" : isDarkMode ? "#6b7280" : "#9ca3af"),
    },
    borderRadius: "12px",
    minHeight: "47px",
    cursor: isReadOnly ? "default" : "pointer",
  }),
  menu: (styles) => ({
    ...styles,
    zIndex: 3000,
    backgroundColor: isDarkMode ? "#18191a" : "#ffffff",
    width: '100%',
    maxWidth: '95vw',
  }),
  menuPortal: (base) => ({ ...base, zIndex: 3000 }),
  option: (styles, { data, isDisabled, isFocused, isSelected }) => {
    const fallbackColor = isDarkMode ? "#18191a" : "#e5e7eb";
    const baseColor = getSafeColor(data.color, fallbackColor);
    return {
      ...styles,
      backgroundColor: isDisabled
        ? undefined
        : isSelected
          ? baseColor
          : isFocused
            ? chroma(baseColor).alpha(0.2).css()
            : isDarkMode
              ? "#1f2937"
              : "#ffffff",
      color: isDisabled
        ? "#18191a"
        : isSelected
          ? chroma.contrast(chroma(baseColor), "white") > 2
            ? "white"
            : "black"
          : isDarkMode
            ? "#ffffff"
            : "#000000",
      cursor: isDisabled ? "not-allowed" : "default",
      ":active": {
        ...styles[":active"],
        backgroundColor: !isDisabled ? (isSelected ? baseColor : chroma(baseColor).alpha(0.3).css()) : undefined,
      },
    };
  },
  multiValue: (styles, { data }) => {
    const safeColor = getSafeColor(data.color);
    return {
      ...styles,
      backgroundColor: chroma(safeColor).alpha(0.3).css(),
      borderRadius: "4px",
    };
  },
  multiValueLabel: (styles) => ({
    ...styles,
    color: isDarkMode ? "white" : "black",
    fontWeight: 400,
  }),
  multiValueRemove: (styles, { data }) => {
    const safeColor = getSafeColor(data.color);
    return {
      ...styles,
      color: isReadOnly ? "transparent" : safeColor,
      cursor: isReadOnly ? "default" : "pointer",
      ":hover": isReadOnly ? {} : {
        backgroundColor: safeColor,
        color: "white",
      },
    };
  },
  placeholder: (styles) => ({
    ...styles,
    color: isDarkMode ? "#9ca3af" : "#6b7280",
  }),
  input: (styles) => ({
    ...styles,
    color: isDarkMode ? "white" : "black",
  }),
  menuList: (styles) => ({
    ...styles,
    maxHeight: '200px',
    overflow: 'auto',
  }),
});

export const MultiColorSelect: React.FC<MultiColorSelectProps> = ({
  value,
  onChange,
  options,
  isClearable = true,
  isSearchable = true,
  isRequired = false,
  placeholder = null,
  label,
  showError = false,
  showColorDot = true,
  isReadOnly = false,
}) => {
  const { t } = useTranslation(["common"]);
  const [isDarkMode, setIsDarkMode] = useState(false);

  const safeOptions = React.useMemo(() => {
    return options.map((option) => ({
      ...option,
      label: String(option.label || ""),
      value: String(option.value || ""),
    }));
  }, [options]);

  const safeValue = React.useMemo(() => {
    if (!value) return null;
    return value.map((item) => ({
      ...item,
      label: String(item.label || ""),
      value: String(item.value || ""),
    }));
  }, [value]);

  useEffect(() => {
    const checkTheme = () => {
      const theme = localStorage.getItem("heroui-theme");
      const isThemeDark = theme === "dark";

      const hasClassDark = document.documentElement.classList.contains('dark') || document.body.classList.contains('dark');
      setIsDarkMode(isThemeDark || hasClassDark);
    };

    checkTheme();

    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'attributes' &&
          (mutation.attributeName === 'class' || mutation.attributeName === 'data-theme')) {
          checkTheme();
        }
      });
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme']
    });

    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ['class', 'data-theme']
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

  const formatOptionLabel = (option: SelectOption) => (
    <div className="flex items-center">
      {showColorDot && option.color && <div className="w-3 h-3 mr-2 rounded-full" style={{ backgroundColor: getSafeColor(option.color) }} />}
      <span>{option.label}</span>
    </div>
  );

  const [wasTouched, setWasTouched] = useState(false);
  const hasError = (showError && isRequired && (!value || value.length === 0));

  return (
    <div className="flex flex-col gap-1 w-full">
      {label && (
        <label className={`text-sm ${hasError && wasTouched ? "text-danger" : "text-foreground"}`}>
          {label}
          {isRequired && <span className="text-danger ml-1">*</span>}
        </label>
      )}
      <Select<SelectOption, true>
        value={safeValue}
        onBlur={() => !isReadOnly && setWasTouched(true)}
        onChange={isReadOnly ? undefined : (selected) => { setWasTouched(true); onChange(selected ? [...selected] : null) }}
        options={safeOptions}
        styles={multiSelectColourStyles(isDarkMode, hasError && wasTouched, isReadOnly)}
        placeholder={!placeholder ? t("Comunes.Seleccionar") : placeholder}
        isClearable={isReadOnly ? false : isClearable}
        isSearchable={isReadOnly ? false : isSearchable}
        isDisabled={isReadOnly}
        menuPortalTarget={document.body}
        isMulti={true}
        required={isRequired}
        formatOptionLabel={formatOptionLabel}
        className="react-select-container"
        classNamePrefix="react-select"
      />
      {hasError && wasTouched && !isReadOnly && (
        <span className="text-xs text-danger"> {t("Comunes.Campos.EsRequerido")}</span>
      )}
    </div>
  );
};