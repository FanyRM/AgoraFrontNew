import { Button, Tooltip } from "@heroui/react";
import { Icon } from "@iconify/react/dist/iconify.js";
import { useTranslation } from "react-i18next";

type ButtonVariant = "add" | "delete" | "edit" | "image" | "file" | "assignment" | "return" | "download" | "info" | "resource" | "maintenance" | "calendar" | "custom" | "administer" | "default";

interface ActionButtonProps {
  onPress: () => void;
  typeButton?: ButtonVariant;
  tooltipText?: string;
  isDisabled?: boolean;
}

export function ActionButton({ onPress, typeButton = "default", tooltipText, isDisabled = false }: ActionButtonProps) {
  const { t } = useTranslation("common");

  const buttonConfigs = {
    add: {
      tooltip: t("Comunes.Acciones.Agregar"),
      icon: "ic:baseline-add",
      baseStyles: {
        button: "bg-gray-200 dark:bg-[#27272A] text-gray-500 dark:text-[#A1A1AA]",
        icon: "text-current",
      },
      hoverStyles: `
        hover:border-green-600 hover:dark:border-green-500
        hover:shadow-md hover:dark:shadow-md
        hover:bg-green-100 hover:dark:bg-green-900/30
        hover:text-green-700 hover:dark:text-green-400
      `,
    },
    delete: {
      tooltip: t("Comunes.Acciones.Borrar"),
      icon: "solar:trash-bin-2-linear",
      baseStyles: {
        button: "bg-gray-200 dark:bg-[#27272A] text-gray-500 dark:text-[#A1A1AA]",
        icon: "text-current",
      },
      hoverStyles: `
        hover:border-red-600 hover:dark:border-red-500
        hover:shadow-md hover:dark:shadow-md
        hover:bg-red-100 hover:dark:bg-red-900/30
        hover:text-red-600 hover:dark:text-red-400
      `,
    },
    download: {
      tooltip: t("Comunes.Acciones.Download"),
      icon: "famicons:download",
      baseStyles: {
        button: "bg-gray-200 dark:bg-[#27272A] text-gray-500 dark:text-[#A1A1AA]",
        icon: "text-current",
      },
      hoverStyles: `        
        hover:border-green-600 hover:dark:border-green-500
        hover:shadow-md hover:dark:shadow-md
        hover:bg-green-100 hover:dark:bg-green-900/30
        hover:text-green-600 hover:dark:text-green-400
      `,
    },
    edit: {
      tooltip: t("Comunes.Acciones.Editar"),
      icon: "solar:pen-linear",
      baseStyles: {
        button: "bg-gray-200 dark:bg-[#27272A] text-gray-500 dark:text-[#A1A1AA]",
        icon: "text-current",
      },
      hoverStyles: `
        hover:border-blue-600 hover:dark:border-blue-500
        hover:shadow-md hover:dark:shadow-md
        hover:bg-blue-100 hover:dark:bg-blue-900/30
        hover:text-blue-600 hover:dark:text-blue-400
      `,
    },
    image: {
      tooltip: t("Comunes.Acciones.Imagen"),
      icon: "majesticons:image-line",
      baseStyles: {
        button: "bg-gray-200 dark:bg-[#27272A] text-gray-500 dark:text-[#A1A1AA]",
        icon: "text-current",
      },
      hoverStyles: `
        hover:border-blue-600 hover:dark:border-blue-500
        hover:shadow-md hover:dark:shadow-md
        hover:bg-blue-100 hover:dark:bg-blue-900/30
        hover:text-blue-600 hover:dark:text-blue-400
      `,
    },
    assignment: {
      tooltip: t("Comunes.Acciones.Assignment"),
      icon: "ci:file-add",
      baseStyles: {
        button: "bg-gray-200 dark:bg-[#27272A] text-gray-500 dark:text-[#A1A1AA]",
        icon: "text-current",
      },
      hoverStyles: `
        hover:border-blue-600 hover:dark:border-blue-500
        hover:shadow-md hover:dark:shadow-md
        hover:bg-blue-100 hover:dark:bg-blue-900/30
        hover:text-blue-600 hover:dark:text-blue-400
      `,
    },
    return: {
      tooltip: t("Comunes.Acciones.Return"),
      icon: "ci:file-remove",
      baseStyles: {
        button: "bg-gray-200 dark:bg-[#27272A] text-gray-500 dark:text-[#A1A1AA]",
        icon: "text-current",
      },
      hoverStyles: `
        hover:border-blue-600 hover:dark:border-blue-500
        hover:shadow-md hover:dark:shadow-md
        hover:bg-blue-100 hover:dark:bg-blue-900/30
        hover:text-blue-600 hover:dark:text-blue-400
      `,
    },
    file: {
      tooltip: t("Comunes.Acciones.Archivos"),
      icon: "mage:file-2",
      baseStyles: {
        button: "bg-gray-200 dark:bg-[#27272A] text-gray-500 dark:text-[#A1A1AA]",
        icon: "text-current",
      },
      hoverStyles: `
        hover:border-blue-600 hover:dark:border-blue-500
        hover:shadow-md hover:dark:shadow-md
        hover:bg-blue-100 hover:dark:bg-blue-900/30
        hover:text-blue-600 hover:dark:text-blue-400
      `,
    },
    info: {
      tooltip: t("Comunes.Acciones.Informacion"),
      icon: "mdi:file-eye-outline",
      baseStyles: {
        button: "bg-gray-200 dark:bg-[#27272A] text-gray-500 dark:text-[#A1A1AA]",
        icon: "text-current",
      },
      hoverStyles: `
        hover:border-blue-600 hover:dark:border-blue-500
        hover:shadow-md hover:dark:shadow-md
        hover:bg-blue-100 hover:dark:bg-blue-900/30
        hover:text-blue-600 hover:dark:text-blue-400
      `,
    },
    resource: {
      tooltip: t("Comunes.Acciones.VerInformacion"),
      icon: "mdi:cube-outline",
      baseStyles: {
        button: "bg-gray-200 dark:bg-[#27272A] text-gray-500 dark:text-[#A1A1AA]",
        icon: "text-current",
      },
      hoverStyles: `
        hover:border-blue-600 hover:dark:border-blue-500
        hover:shadow-md hover:dark:shadow-md
        hover:bg-blue-100 hover:dark:bg-blue-900/30
        hover:text-blue-600 hover:dark:text-blue-400
      `,
    },
    maintenance: {
      tooltip: t("Comunes.Acciones.RealizarMantenimiento"),
      icon: "mdi:wrench-clock",
      baseStyles: {
        button: "bg-gray-200 dark:bg-[#27272A] text-gray-500 dark:text-[#A1A1AA]",
        icon: "text-current",
      },
      hoverStyles: `
        hover:border-amber-600 hover:dark:border-amber-500
        hover:shadow-md hover:dark:shadow-md
        hover:bg-amber-100 hover:dark:bg-amber-900/30
        hover:text-amber-700 hover:dark:text-amber-400
      `,
    },
    calendar: {
      tooltip: t("Comunes.Acciones.DownloadCalendar"),
      icon: "cuida:calendar-outline",
      baseStyles: {
        button: "bg-gray-200 dark:bg-[#27272A] text-gray-500 dark:text-[#A1A1AA]",
        icon: "text-current",
      },
      hoverStyles: `
        hover:border-amber-600 hover:dark:border-amber-500
        hover:shadow-md hover:dark:shadow-md
        hover:bg-amber-100 hover:dark:bg-amber-900/30
        hover:text-amber-700 hover:dark:text-amber-400
      `,
    },
    custom: {
      tooltip: t("Comunes.Acciones.Custom"),
      icon: "tabler:settings",
      baseStyles: {
        button: "bg-gray-200 dark:bg-[#27272A] text-gray-500 dark:text-[#A1A1AA]",
        icon: "text-current",
      },
      hoverStyles: `
        hover:border-blue-600 hover:dark:border-blue-500
        hover:shadow-md hover:dark:shadow-md
        hover:bg-blue-100 hover:dark:bg-blue-900/30
        hover:text-blue-600 hover:dark:text-blue-400
      `,
    },
    administer: {
      tooltip: t("Comunes.Acciones.Administer"),
      icon: "tabler:settings",
      baseStyles: {
        button: "bg-gray-200 dark:bg-[#27272A] text-gray-500 dark:text-[#A1A1AA]",
        icon: "text-current",
      },
      hoverStyles: `
        hover:border-blue-600 hover:dark:border-blue-500
        hover:shadow-md hover:dark:shadow-md
        hover:bg-blue-100 hover:dark:bg-blue-900/30
        hover:text-blue-600 hover:dark:text-blue-400
      `,
    },
    default: {
      tooltip: "Default",
      icon: "mynaui:click-solid",
      baseStyles: {
        button: "bg-gray-200 dark:bg-[#27272A] text-gray-500 dark:text-[#A1A1AA]",
        icon: "text-current",
      },
      hoverStyles: `
        hover:border-gray-500 hover:dark:border-gray-500
        hover:shadow-md hover:dark:shadow-md
        hover:bg-gray-100 hover:dark:bg-gray-900/30
        hover:text-gray-600 hover:dark:text-gray-400
      `,
    },
  };

  const button = buttonConfigs[typeButton];
  const resolvedTooltipText = tooltipText ?? button.tooltip;

  return (
    <Tooltip
      showArrow
      closeDelay={0}
      delay={0}
      offset={5}
      content={
        <div className="px-1 py-2">
          <div className="text-small">{resolvedTooltipText}</div>
        </div>
      }
    >
      <Button
        disabled={isDisabled}
        isIconOnly
        onPress={onPress}
        className={` 
          disabled:opacity-50
          rounded-xl mr-1 border-2 border-transparent shadow-none
          ${button.baseStyles.button}
          ${!isDisabled ? button.hoverStyles : ""}
          transition-all duration-200 ease-in-out
        `}
        aria-label={resolvedTooltipText}
      >
        <Icon icon={button.icon} className={button.baseStyles.icon} width="24" height="24" />
      </Button>
    </Tooltip>
  );
}
