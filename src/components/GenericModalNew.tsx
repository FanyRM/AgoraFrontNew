import { Button } from "@heroui/react";
import { Icon } from "@iconify/react";
import { ReactNode } from "react";
import { GenericModal } from "@components/GenericModal";
import { useTranslation } from "react-i18next";

interface GenericContentModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onCloseChange: () => void;
  title?: string;
  icon?: string;
  children: ReactNode;
  customFooter?: ReactNode; // Nuevo prop para footer personalizado
  hideDefaultFooter?: boolean; // Para ocultar el footer por defecto
}

export function GenericContentModal({
  isOpen,
  onOpenChange,
  onCloseChange,
  title,
  icon,
  children,
  customFooter,
  hideDefaultFooter = false
}: GenericContentModalProps) {
  const { t } = useTranslation(["common"]);

  const modalTitle = title ? (
    <div className="flex items-center">
      {icon && (
        <div className="w-8 h-8 rounded-lg bg-blue-300 flex items-center justify-center mr-3">
          <Icon icon={icon} className="w-4 h-4 text-blue-600" />
        </div>
      )}
      <span className="font-semibold dark:text-white text-gray-800">{title}</span>
    </div>
  ) : undefined;

  const defaultFooter = (
    <div className="flex justify-end">
      <Button
        onClick={onCloseChange}
        color="primary"
        variant="solid"
      >
        {t("common:Comunes.Acciones.Aceptar")}
      </Button>
    </div>
  );

  return (
    <GenericModal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={modalTitle}
      body={
        <div className="space-y-4">
          {children}
        </div>
      }
      footer={customFooter || (hideDefaultFooter ? null : defaultFooter)}
    />
  );
}