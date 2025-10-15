import { ReactSketchCanvas, ReactSketchCanvasRef } from "react-sketch-canvas";
import { useRef, useState, useCallback } from "react";
import { Icon } from "@iconify/react/dist/iconify.js";
import { addToast, Button } from "@heroui/react";
import { useTranslation } from "react-i18next";

interface FirmaSketchCanvasProps {
    onChange?: (dataUrl: string) => void;
}

interface ExtendedRef extends ReactSketchCanvasRef {
    exportPaths: () => Promise<any[]>;
}

export default function FirmaSketchCanvas({ onChange }: FirmaSketchCanvasProps) {
    const { t } = useTranslation(["response", "common"]);
    const canvasRef = useRef<ExtendedRef>(null);
    const [strokeColor] = useState("black");
    const [strokeWidth] = useState("4");
    const [isExporting, setIsExporting] = useState(false);
    const [isEmpty, setIsEmpty] = useState(true);

    // Verificar si hay contenido en el canvas
    const checkIfEmpty = useCallback(async () => {
        if (canvasRef.current) {
            try {
                const paths = await canvasRef.current.exportPaths();
                setIsEmpty(paths.length === 0);
            } catch (error) {
            }
        }
    }, []);

    const handleStroke = useCallback(() => {
        setTimeout(() => {
            checkIfEmpty();
        }, 100);
    }, [checkIfEmpty]);

    const handleExport = async () => {
        if (!canvasRef.current) return;
        const paths = await canvasRef.current.exportPaths();
        if (paths.length === 0) {
            addToast({
                title: t("common:Comunes.Respuestas.InformacionSistema"),
                description: t("Firma.Errors.EmptySignature"),
                color: "warning",
            });
            return;
        }

        setIsExporting(true);
        try {
            const dataUrl = await canvasRef.current.exportImage("png");
            if (onChange) {
                onChange(dataUrl);
                addToast({
                    title: t("common:Comunes.Respuestas.OperacionExitosa"),
                    description: t("Firma.Messages.SignatureSaved"),
                    color: "success",
                });
            }
        } catch (error) {
            addToast({
                title: t("common:Comunes.Respuestas.Error"),
                description: t("Firma.Errors.ExportError"),
                color: "danger",
            });
        } finally {
            setIsExporting(false);
        }
    };

    const handleClear = () => {
        canvasRef.current?.clearCanvas();
        setIsEmpty(true);
    };

    return (
        <div className="w-full">
            {/* Área del canvas */}
            <div className="mb-3 md:mb-6">
                <div className="bg-gray-50 dark:bg-gray-800 p-1 sm:p-4 md:p-6 rounded-lg md:rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-600">
                    <div className="bg-white dark:bg-gray-900 rounded-md md:rounded-lg shadow-inner border border-gray-200 dark:border-gray-700 overflow-hidden">
                        <ReactSketchCanvas
                            ref={canvasRef}
                            strokeColor={strokeColor}
                            strokeWidth={parseInt(strokeWidth)}
                            width="100%"
                            height="500px"
                            className="w-full h-[500px] sm:h-[420px] md:h-[320px]"
                            canvasColor="white"
                            preserveBackgroundImageAspectRatio="xMidYMid meet"
                            allowOnlyPointerType="all"
                            onStroke={handleStroke}
                        />
                    </div>
                </div>
            </div>

            {/* Botones */}
            <div className="flex flex-col gap-3 pt-4 md:pt-6 border-t border-gray-200 dark:border-gray-600 md:flex-row md:justify-between md:items-center">
                {/* Información y consejos */}
                <div className="text-sm text-gray-500 dark:text-gray-300 space-y-2 order-2 md:order-1">
                    <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300">
                        <Icon icon="hugeicons:idea" className="w-5 h-5 md:w-6 md:h-6" />
                        <span className="hidden sm:inline">{t("Firma.Labels.Tip")}</span>
                        <span className="sm:hidden">Consejo</span>
                    </label>
                    {isEmpty && (
                        <label className="flex items-center gap-2 text-sm font-semibold text-amber-600 dark:text-amber-400">
                            <Icon icon="lucide:alert-circle" className="w-4 h-4 md:w-5 md:h-5" />
                            <span className="hidden sm:inline">{t("Firma.Messages.EmptyWarning")}</span>
                            <span className="sm:hidden">Firma para continuar</span>
                        </label>
                    )}
                </div>

                {/* Botones de acción */}
                <div className="flex gap-4 order-1 md:order-2 w-full md:w-auto">
                    <Button
                        onClick={handleClear}
                        color="default"
                        size="lg"
                        className="flex-1 sm:flex-none md:size-lg h-14 sm:h-10 md:h-12 text-base sm:text-sm"
                        disabled={isEmpty}
                    >
                        <Icon icon="ant-design:clear-outlined" className="w-6 h-6 md:w-6 md:h-6" />
                        <span className="hidden sm:inline">{t("Firma.Actions.Clear")}</span>
                        <span className="sm:hidden">Limpiar</span>
                    </Button>
                    <Button
                        onClick={handleExport}
                        disabled={isExporting || isEmpty}
                        color="success"
                        size="lg"
                        className="flex-1 sm:flex-none md:size-lg h-14 sm:h-10 md:h-12 text-base sm:text-sm text-white dark:text-white"
                    >
                        {isExporting ? (
                            <>
                                <Icon icon="line-md:upload-loop" className="w-6 h-6 md:w-6 md:h-6 animate-spin" />
                                <span className="hidden sm:inline">{t("Firma.Actions.Saving")}</span>
                                <span className="sm:hidden">Guardando...</span>
                            </>
                        ) : (
                            <>
                                <Icon icon="heroicons-outline:save" className="w-6 h-6 md:w-6 md:h-6" />
                                <span className="hidden sm:inline">{t("Firma.Actions.SaveSignature")}</span>
                                <span className="sm:hidden">Guardar</span>
                            </>
                        )}
                    </Button>
                </div>
            </div>
        </div>
    );
}