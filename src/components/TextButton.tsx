import { Button } from "@heroui/react";
import { Icon } from "@iconify/react/dist/iconify.js";
import { useTranslation } from "react-i18next";

type ColorVariant = "default" | "primary" | "secondary" | "success" | "warning" | "danger";
type TypeButton = "add" | "delete" | "edit" | "link" | "custom" | "default" | "confirm" | "save";

interface ActionButtonProps {
  typeButton: TypeButton;
  onPress: () => void;
  CustomText?: string;
  CustomColor?: string;
  CutomIcon?: string;
  isDisabled?: boolean;
  className?: string;
}


export function TextButton({ onPress, typeButton, CustomText, CutomIcon, CustomColor, isDisabled, className }: ActionButtonProps) {
  const { t } = useTranslation("common");

  // Configuración de los botones
  const buttonConfigs: Record<Exclude<TypeButton, "custom">, { color: ColorVariant; text: string; icon: string }> = {
    add: {
      color: "success",
      text: t("Comunes.Acciones.Agregar"),
      icon: "ic:baseline-add",
    },
    save: {
      color: "success",
      text: t("Comunes.Acciones.Guardar"),
      icon: "ic:baseline-add",
    },
    confirm: {
      color: "success",
      text: t("Comunes.Acciones.Confirmar"),
      icon: "line-md:circle-to-confirm-circle-twotone-transition",
    },
    delete: {
      color: "danger",
      text: t("Comunes.Acciones.Borrar"),
      icon: "solar:trash-bin-2-linear",
    },
    edit: {
      color: "primary",
      text: t("Comunes.Acciones.Editar"),
      icon: "solar:pen-linear",
    },
    link: {
      color: "primary",
      text: "Link",
      icon: "mdi-light:link-variant",
    },
    default: {
      color: "default",
      text: "Default",
      icon: "mynaui:click-solid",
    },
  };

  // Si el tipo de botón es "custom", se retorna un botón personalizado con los colores y el icono personalizados
  if (typeButton === "custom") {
    return (
      <Button
        className={`rounded-lg text-white ${CustomColor ?? "bg-gray-200 dark:bg-[#27272A]"} last:mr-0 mr-2`}
        onPress={onPress}
        endContent={CutomIcon ? <Icon icon={CutomIcon} width="20" height="20" /> : null}
      >
        {CustomText ?? "Custom"}
      </Button>
    );
  }

  const button = buttonConfigs[typeButton];

  return (
    <Button
      color={button.color}
      isDisabled={isDisabled}
      className={`rounded-lg text-white last:mr-0 mr-2 ${className ?? ""}`}
      onPress={onPress}
      endContent={<Icon icon={button.icon} width="20" height="20" />}
    >
      {/* Si se envia el texto personalizado, se muestra en el botón si no se muestra el texto por defecto */}
      {CustomText ?? button.text}
    </Button>
  );
}
