import React, { useRef, useState } from "react";
import { Input, Dropdown, DropdownItem, DropdownMenu, DropdownTrigger } from "@heroui/react";
import { Icon } from "@iconify/react";
import { FileToB64 } from "shared/utils/FileUtilities";
import { GenericModal } from "@components/GenericModal";
import FirmaSketchCanvas from "./FirmaSketchCanvas";
import { useTranslation } from "react-i18next";
import { FieldFileRequest } from "../types/FieldDTO";

interface InputFirmaFlexibleProps {
    sLabel: string;
    sId: string;
    isRequired?: boolean;
    onValueChange?: (val: string) => void;
    sValue?: string;
    isEditable?: boolean;
}

export const InputFirmaFlexible = ({
    sLabel,
    sId,
    isRequired = false,
    onValueChange,
    sValue = "",
    isEditable = true
}: InputFirmaFlexibleProps) => {
    const { t } = useTranslation("response");
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [firma, setFirma] = useState<FieldFileRequest | null>(sValue ? JSON.parse(sValue) : null);
    const [modalType, setModalType] = useState<"sketch" | null>(null);

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files?.length) return;
        const file = e.target.files[0];
        const fileData: FieldFileRequest = {
            name: file.name,
            type: file.type,
            content: await FileToB64(file),
        };
        setFirma(fileData);
        if (onValueChange) onValueChange(JSON.stringify(fileData));
    };

    const handleFirmaCapture = (dataUrl: string, method: "sketch") => {
        const fileData: FieldFileRequest = {
            name: `firma_${method}_${Date.now()}.png`,
            type: "image/png",
            content: dataUrl,
        };
        setFirma(fileData);
        if (onValueChange) onValueChange(JSON.stringify(fileData));
        setModalType(null);
    };

    return (
        <div className="w-full relative">
            <Dropdown>
                <DropdownTrigger>
                    <div className="w-full cursor-pointer">
                        <Input
                            label={sLabel}
                            id={sId}
                            isRequired={isRequired}
                            value={firma?.name || ""}
                            placeholder="Selecciona una opción"
                            readOnly
                            isDisabled={!isEditable}
                            endContent={
                                <Icon icon="material-symbols:arrow-drop-down" className="text-gray-500 w-5 h-5" />
                            }
                        />
                    </div>
                </DropdownTrigger>
                <DropdownMenu
                    aria-label={t("Firma.Labels.SignatureOptions")}
                    disabledKeys={!isEditable ? ["upload", "sketch", "signature"] : []}
                >
                    <DropdownItem
                        key="upload"
                        startContent={<Icon icon="material-symbols:upload" />}
                        onPress={() => fileInputRef.current?.click()}
                    >
                        {t("Firma.Actions.UploadFile")}
                    </DropdownItem>
                    <DropdownItem
                        key="sketch"
                        startContent={<Icon icon="ph:signature" />}
                        onPress={() => setModalType("sketch")}
                    >
                        {t("Firma.Actions.SignSketch")}
                    </DropdownItem>
                </DropdownMenu>

            </Dropdown>

            <input
                type="file"
                accept=".png,.jpg,.jpeg,.pdf"
                className="hidden"
                ref={fileInputRef}
                onChange={handleFileUpload}
            />

            <GenericModal
                isOpen={modalType === "sketch"}
                onOpenChange={() => setModalType(null)}
                title={t("Firma.Modals.SketchTitle")}
                body={<FirmaSketchCanvas onChange={(data) => handleFirmaCapture(data, "sketch")} />}
            />
        </div>
    );
};