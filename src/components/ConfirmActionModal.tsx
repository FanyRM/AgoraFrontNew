import { Modal, ModalBody, ModalContent, ModalFooter, ModalHeader, Divider, Input, Button, addToast, Form } from "@heroui/react";
import { ReactNode, useState, cloneElement, isValidElement } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@iconify/react";

interface ConfirmActionModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description: ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  cancelText?: string;
  textToConfirm?: string;
  extraContent?: ReactNode;
  validateExtraContent?: () => { isValid: boolean; errors: Record<string, string> };
}

export function ConfirmActionModal({
  isOpen,
  onOpenChange,
  title,
  description,
  onConfirm,
  onCancel,
  confirmText,
  cancelText,
  textToConfirm,
  extraContent,
  validateExtraContent,
}: ConfirmActionModalProps) {
  const { t } = useTranslation();
  const [inputText, setInputText] = useState("");
  const [showInputError, setShowInputError] = useState(false);
  const [extraContentErrors, setExtraContentErrors] = useState<Record<string, string>>({});
  const [hasExtraContentErrors, setHasExtraContentErrors] = useState(false);

  const validateForm = (): boolean => {
    let isValid = true;
    const newErrors: Record<string, string> = {};

    // Validar campo de confirmación de texto manualmente
    if (textToConfirm && inputText.trim() !== textToConfirm) {
      setShowInputError(true);
      isValid = false;
    } else {
      setShowInputError(false);
    }

    // Validación personalizada para el contenido extra
    if (validateExtraContent) {
      const validation = validateExtraContent();
      if (!validation.isValid) {
        Object.assign(newErrors, validation.errors);
        isValid = false;
      }
    }

    setExtraContentErrors(newErrors);
    setHasExtraContentErrors(!isValid && Object.keys(newErrors).length > 0);

    return isValid;
  };

  const handleConfirm = () => {
    if (!validateForm()) {
      addToast({
        title: t("common:Comunes.Respuestas.InformacionSistema"),
        description: t("common:Comunes.Modal.ErrorNombreNoCoincide"),
        color: "primary",
      });
      return;
    }
    onConfirm();
    handleModalClose(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleConfirm();
  };

  const handleInputChange = (value: string) => {
    setInputText(value);
    if (showInputError && value.trim() === textToConfirm) {
      setShowInputError(false);
    }
  };

  const handleModalClose = (open: boolean) => {
    if (!open) {
      setInputText("");
      setShowInputError(false);
      setExtraContentErrors({});
      setHasExtraContentErrors(false);
    }
    onOpenChange(open);
  };

  const handleCopyText = async () => {
    if (!textToConfirm) return;

    try {
      await navigator.clipboard.writeText(textToConfirm);
      addToast({
        title: t("common:Comunes.Respuestas.Exito"),
        description: t("common:Comunes.Modal.TextoCopiado") || "Texto copiado al portapapeles",
        color: "success",
      });
    } catch (error) {
      // Fallback para navegadores que no soportan clipboard API
      const textArea = document.createElement("textarea");
      textArea.value = textToConfirm;
      textArea.style.position = "fixed";
      textArea.style.left = "-999999px";
      textArea.style.top = "-999999px";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();

      try {
        document.execCommand("copy");
        addToast({
          title: t("common:Comunes.Respuestas.Exito"),
          description: t("common:Comunes.Modal.TextoCopiado") || "Texto copiado al portapapeles",
          color: "success",
        });
      } catch (fallbackError) {
        addToast({
          title: t("common:Comunes.Respuestas.Error"),
          description: t("common:Comunes.Modal.ErrorCopiar") || "Error al copiar el texto",
          color: "danger",
        });
      } finally {
        document.body.removeChild(textArea);
      }
    }
  };

  const renderExtraContentWithValidation = () => {
    if (!extraContent) return null;

    if (isValidElement(extraContent)) {
      try {
        return cloneElement(extraContent, {
          // @ts-ignore
          errors: extraContentErrors,
          hasErrors: hasExtraContentErrors,
        });
      } catch {
        return extraContent;
      }
    }

    return extraContent;
  };

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={handleModalClose}
      size="2xl"
      radius="lg"
      classNames={{
        body: "py-6",
        backdrop: "blur !z-[40]",
        wrapper: "!z-[40]",
        closeButton: "absolute top-4 right-4 bg-red-500 hover:bg-red-700 text-white font-bold rounded-full",
      }}
    >
      <ModalContent className="rounded-2xl shadow-2xl bg-white dark:bg-zinc-900 transition-all duration-300">
        <ModalHeader className="flex items-center gap-2">{title}</ModalHeader>
        <Divider className="mb-2 mx-auto" />
        <ModalBody className="flex flex-col text-gray-700 dark:text-gray-300">
          <div className="flex items-center justify-center gap-2 mb-3">
            <div className="text-center">{typeof description === "string" ? <p>{description}</p> : <div>{description}</div>}</div>
            {textToConfirm && (
              <Button
                size="sm"
                variant="light"
                color="primary"
                isIconOnly
                onPress={handleCopyText}
                className="h-6 w-6 min-w-6 shrink-0"
                title={t("common:Comunes.Modal.CopiarTexto") || "Copiar nombre"}
              >
                <Icon icon="mage:copy" className="w-4 h-4 text-gray-500 hover:text-blue-500" />
              </Button>
            )}
          </div>
          <Form className="space-y-4" onSubmit={handleSubmit}>
            {textToConfirm && (
              <>
                <p className="text-left text-sm text-gray-600 dark:text-gray-400">
                  {t("Comunes.ConfirmActionModal.ConfirmarAccionTexto")}
                  {showInputError && <span className="text-red-500 ml-1">*</span>}
                </p>
                <Input
                  onValueChange={handleInputChange}
                  value={inputText}
                  type="text"
                  placeholder={textToConfirm}
                  className="rounded-xl border border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-orange-500 transition"
                  color={showInputError ? "danger" : "default"}
                  errorMessage={showInputError ? t("Comunes.Modal.ErrorNombreNoCoincide") : ""}
                  isInvalid={showInputError}
                  autoFocus
                />
              </>
            )}
            {renderExtraContentWithValidation()}
            <button type="submit" style={{ display: "none" }} />
          </Form>
          {hasExtraContentErrors && Object.keys(extraContentErrors).length > 0 && (
            <div className="mt-2 p-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <ul className="text-sm text-red-600 dark:text-red-400 mt-1">
                {Object.entries(extraContentErrors).map(([field, error]) => (
                  <li key={field}>• {error}</li>
                ))}
              </ul>
            </div>
          )}
        </ModalBody>
        <ModalFooter className="flex justify-end gap-3 px-4 pb-4">
          <Button
            variant="solid"
            color="default"
            onPress={() => {
              onCancel();
              handleModalClose(false);
            }}
          >
            {cancelText || t("Comunes.ConfirmActionModal.Cancelar")}
          </Button>
          <Button className="text-white" variant="solid" color="success" onPress={handleConfirm}>
            {confirmText || t("Comunes.ConfirmActionModal.Confirmar")}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
