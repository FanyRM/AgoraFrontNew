import { GenericModal } from "@components/GenericModal";
import { Input, Button, Form } from "@heroui/react";
import { ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@iconify/react";

interface FeedBackModalProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    title?: ReactNode;
    description: ReactNode;
    onConfirm: (confirmationText: string) => void;
    onCancel: () => void;
    confirmText?: string;
    cancelText?: string;
    placeholder?: string;
    error?: string;
}

export function FeedBackModal({
    isOpen,
    onOpenChange,
    title,
    description,
    onConfirm,
    onCancel,
    confirmText,
    cancelText,
    placeholder,
    error,
}: FeedBackModalProps) {
    const { t } = useTranslation(["response", "common"]);
    const [inputText, setInputText] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const handleConfirm = () => {
        onConfirm(inputText);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleConfirm();
    };

    const handleModalClose = (open: boolean) => {
        if (!open) {
            setInputText("");
        }
        onOpenChange(open);
    };

    const body = (
        <div className="space-y-8">
            <br></br>
            <div className="text-center text-slate-600 dark:text-slate-300 text-base font-medium whitespace-pre-line">
                {typeof description === "string" ? <p>{description}</p> : description}
            </div>

            {/* Linea sutil  */}
            <div className="flex items-center gap-3 mb-4">
                <div className="h-px bg-gradient-to-r from-transparent via-slate-300 dark:via-slate-600 to-transparent flex-1" />
                <div className="h-px bg-gradient-to-r from-transparent via-slate-300 dark:via-slate-600 to-transparent flex-1" />
            </div>
            <Form onSubmit={handleSubmit}>
                <div className="relative group w-3/4 mx-auto">
                    <label className="flex flex-col space-y-2">
                        <span className="text-sm font-medium text-slate-600 dark:text-slate-400 flex items-center gap-2">
                            <Icon icon="mdi:key-variant" className="w-4 h-4 text-blue-500" />
                            {t("response:feedback.feedbackKey")}
                        </span>
                        <Input
                            onValueChange={setInputText}
                            value={inputText}
                            type={showPassword ? "text" : "password"}
                            placeholder={placeholder}
                            autoFocus
                            size="lg"
                            variant="flat"
                            className={`bg-slate-50 dark:bg-slate-800 border ${error ? "border-red-500" : "border-slate-200 dark:border-slate-700"
                                } rounded-xl transition-all duration-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-400/50`}
                            endContent={
                                <Button size="sm" variant="light" isIconOnly onPress={() => setShowPassword(!showPassword)} className="text-gray-500 hover:text-blue-600">
                                    <Icon icon={showPassword ? "heroicons:eye-slash" : "heroicons:eye"} className="w-4 h-4" />
                                </Button>
                            }
                        />
                        {error && (
                            <span className="text-red-500 text-sm mt-1">
                                {error}
                            </span>
                        )}
                    </label>
                </div>
                <button type="submit" style={{ display: "none" }} />
            </Form>
        </div>
    );

    const footer = (
        <div className="flex justify-end gap-3">
            <Button variant="light" onPress={() => { onCancel(); handleModalClose(false); }} className="rounded-xl px-5 py-2 font-medium">
                {cancelText || t("Comunes.ConfirmActionModal.Cancelar")}
            </Button>
            <Button onPress={handleConfirm} className="px-6 py-2 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 text-white font-medium shadow-md hover:shadow-lg transition-all duration-200">
                {confirmText || t("Comunes.ConfirmActionModal.Confirmar")}
            </Button>
        </div>
    );

    return (
        <GenericModal
            isOpen={isOpen}
            onOpenChange={handleModalClose}
            title={
                <div className="flex flex-col gap-2">
                    {/* Icono y título en la misma línea */}
                    <div className="flex items-center gap-2">
                        <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl w-fit">
                            <Icon icon="mdi:key-variant" className="w-5 h-5 text-white" />
                        </div>
                        {title ? (
                            <h2 className="font-bold text-xl text-slate-800 dark:text-slate-100">
                                {title}
                            </h2>
                        ) : (
                            <h2 className="font-bold text-xl text-slate-800 dark:text-slate-100">
                                {t("common:Comunes.Actions.Verificar")}
                            </h2>
                        )}
                    </div>
                </div>
            }
            body={body}
            footer={footer}
        />
    );
}
