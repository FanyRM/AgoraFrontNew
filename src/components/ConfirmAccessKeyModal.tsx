import { Modal, ModalBody, ModalContent, ModalFooter, ModalHeader, Divider, Input, Button, addToast, Form } from "@heroui/react";
import { ReactNode, useState, cloneElement, isValidElement } from "react";
import { useTranslation } from "react-i18next";

interface ConfirmAccessKeyModalProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    title: ReactNode;
    description: ReactNode;
    onConfirm: () => void;
    onCancel: () => void;
    confirmText?: string;
    cancelText?: string;
    accessKey?: string;
    accessKeyLabel?: string;
    extraContent?: ReactNode;
    validateExtraContent?: () => { isValid: boolean; errors: Record<string, string> };
}

export function ConfirmAccessKeyModal({
    isOpen,
    onOpenChange,
    title,
    description,
    onConfirm,
    onCancel,
    confirmText,
    cancelText,
    accessKey,
    accessKeyLabel,
    extraContent,
    validateExtraContent,
}: ConfirmAccessKeyModalProps) {
    const { t } = useTranslation();
    const [inputKey, setInputKey] = useState("");
    const [showInputError, setShowInputError] = useState(false);
    const [extraContentErrors, setExtraContentErrors] = useState<Record<string, string>>({});
    const [hasExtraContentErrors, setHasExtraContentErrors] = useState(false);

    const validateForm = (): boolean => {
        let isValid = true;
        const newErrors: Record<string, string> = {};

        if (accessKey && inputKey.trim() !== accessKey) {
            setShowInputError(true);
            isValid = false;
        } else {
            setShowInputError(false);
        }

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
                description: t("common:Comunes.Modal.ErrorLlaveNoCoincide"),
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
        setInputKey(value);
        if (showInputError && value.trim() === accessKey) {
            setShowInputError(false);
        }
    };

    const handleModalClose = (open: boolean) => {
        if (!open) {
            setInputKey("");
            setShowInputError(false);
            setExtraContentErrors({});
            setHasExtraContentErrors(false);
        }
        onOpenChange(open);
    };

    const renderExtraContentWithValidation = () => {
        if (!extraContent) return null;

        if (isValidElement(extraContent)) {
            try {
                return cloneElement(extraContent as any, {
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
                        <div className="text-center">
                            {typeof description === "string" ? <p>{description}</p> : <div>{description}</div>}
                        </div>
                    </div>

                    <Form className="space-y-4" onSubmit={handleSubmit}>
                        {accessKey && (
                            <>
                                <p className="text-left text-sm text-gray-600 dark:text-gray-400">
                                    {accessKeyLabel || t("Comunes.Modal.IngresarLlave")}
                                    {showInputError && <span className="text-red-500 ml-1">*</span>}
                                </p>
                                <Input
                                    onValueChange={handleInputChange}
                                    value={inputKey}
                                    type="password"
                                    className="rounded-xl border border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-orange-500 transition"
                                    color={showInputError ? "danger" : "default"}
                                    errorMessage={showInputError ?
                                        (t("Comunes.Modal.ErrorLlaveNoCoincide")) : ""}
                                    isInvalid={showInputError}
                                    autoFocus
                                />
                            </>
                        )}
                        {renderExtraContentWithValidation()}
                        <button type="submit" style={{ display: 'none' }} />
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
                        {cancelText || t("Comunes.Cancelar")}
                    </Button>
                    <Button
                        className="text-white"
                        variant="solid"
                        color="success"
                        onPress={handleConfirm}
                        isDisabled={accessKey ? inputKey.trim() === "" : false}
                    >
                        {confirmText || t("Comunes.Acciones.Confirmar")}
                    </Button>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
}