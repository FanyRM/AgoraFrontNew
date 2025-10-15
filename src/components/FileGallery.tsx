import React, { useEffect, useState } from "react";
import { Button, Spinner } from "@heroui/react";
import { GenericCard } from "@components/GenericCard";
import { GenericModal } from "@components/GenericModal";
import { Icon } from "@iconify/react/dist/iconify.js";
import { useTranslation } from "react-i18next";
import { useResponsesAPI } from "@api/endpoints/Responses.api";
import { FileData } from "@modules/responses/types/ResponseTypes";

interface AssetFilesData {
  assetAssignedId: string;
  assetReference: string;
  assignedFile: FileData;
  employeeName: string;
  assignedByName: string;
  employeeSignature: FileData;
  ownerSignature: FileData;
}

interface AssetFilesGalleryModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  assetAssignedId: string;
  assetReference?: string;
}

export const AssetFilesGalleryModal: React.FC<AssetFilesGalleryModalProps> = ({ isOpen, onOpenChange, assetAssignedId }) => {
  const { t } = useTranslation(["response", "common"]);
  const { GetEntityByIdResponseAssigmentFiles } = useResponsesAPI();

  const [filesData, setFilesData] = useState<AssetFilesData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && assetAssignedId) {
      loadAssetFiles();
    }
  }, [isOpen, assetAssignedId]);

  const loadAssetFiles = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await GetEntityByIdResponseAssigmentFiles(assetAssignedId);
      setFilesData(response.data.response);
    } catch (err) {
      setError(t("FileGallery.ErrorCarga"));
    } finally {
      setLoading(false);
    }
  };

  // Obtener el ícono según el tipo de archivo
  const getFileIcon = (fileType: string) => {
    if (fileType.includes("pdf")) return "mdi:file-outline";
    if (fileType.includes("image")) return "mdi:file-image";
    if (fileType.includes("word") || fileType.includes("document")) return "mdi:file-document-outline";
    return "heroicons:document";
  };

  // Obtener el color según el tipo de archivo
  const getFileColor = (fileType: string) => {
    if (fileType.includes("pdf")) return "text-red-500";
    if (fileType.includes("image")) return "text-green-500";
    if (fileType.includes("word") || fileType.includes("document")) return "text-blue-500";
    return "text-gray-500";
  };

  // Función para descargar archivo
  const downloadFile = (file: FileData, prefix?: string) => {
    try {
      const fileName = prefix ? `${prefix}-${file.name}` : file.name;
      const link = document.createElement("a");
      link.href = file.content;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) { }
  };

  // Función para vista previa para PDFs e imágenes
  const openPreview = (file: FileData) => {
    const newWindow = window.open();

    if (newWindow) {
      if (file.type.includes("pdf")) {
        newWindow.document.write(`
            <html>
              <head><title>${file.name}</title></head>
              <body style="margin:0;">
                <embed src="${file.content}" type="application/pdf" width="100%" height="100%" />
              </body>
            </html>
          `);
      } else if (file.type.includes("image")) {
        newWindow.document.write(`
            <html>
              <head><title>${file.name}</title></head>
              <body style="margin:0; display:flex; justify-content:center; align-items:center; background:#f0f0f0;">
                <img src="${file.content}" style="max-width:100%; max-height:100%; object-fit:contain;" alt="${file.name}" />
              </body>
            </html>
          `);
      }
    }
  };

  const FileCard: React.FC<{
    file: FileData;
    title: string;
    description?: string;
    downloadPrefix?: string;
  }> = ({ file, title, description, downloadPrefix }) => (
    <GenericCard sClassExtra="h-full">
      <div className="flex flex-col h-full p-4">
        <div className="flex items-center gap-3 mb-3">
          <Icon icon={getFileIcon(file.type)} className={`w-8 h-8 ${getFileColor(file.type)}`} />
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-sm truncate">{title}</h3>
            {description && <p className="text-xs text-gray-500 truncate">{description}</p>}
          </div>
        </div>

        <div className="flex-1 mb-4">
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
            <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">{t("FileGallery.NombreArchivo")}</p>
            <p className="text-sm truncate" title={file.name}>
              {file.name}
            </p>
          </div>
        </div>

        {/* Acciones */}
        <div className="flex gap-2">
          <Button size="sm" variant="flat" color="primary" onPress={() => openPreview(file)} className="flex-1" startContent={<Icon icon="heroicons:eye" className="w-4 h-4" />}>
            {t("FileGallery.VistaPrevia")}
          </Button>
          <Button
            size="sm"
            variant="flat"
            color="secondary"
            onPress={() => downloadFile(file, downloadPrefix)}
            startContent={<Icon icon="heroicons:arrow-down-tray" className="w-4 h-4" />}
          >
            {t("FileGallery.Descargar")}
          </Button>
        </div>
      </div>
    </GenericCard>
  );

  const modalTitle = (
    <div className="flex gap-2 items-center text-blue-600 dark:text-blue-400 font-semibold text-xl">
      <Icon icon="heroicons:file" className="w-6 h-6" />
      {t("FileGallery.Titulo")}
      {filesData && <span className="text-sm font-normal text-gray-500">- {filesData.assetReference}</span>}
    </div>
  );

  const modalBody = (
    <div className="space-y-10">
      {loading && (
        <div className="flex justify-center items-center py-12">
          <div className="text-center">
            <Spinner size="lg" color="primary" />
            <p className="mt-4 text-gray-600">{t("FileGallery.Cargando")}</p>
          </div>
        </div>
      )}

      {error && (
        <div className="flex justify-center items-center py-12">
          <div className="text-center">
            <Icon icon="heroicons:exclamation-triangle" className="w-12 h-12 text-red-500 mx-auto mb-2" />
            <p className="text-red-600">{error}</p>
            <Button size="sm" color="primary" variant="flat" onPress={loadAssetFiles} className="mt-2">
              {t("FileGallery.Reintentar")}
            </Button>
          </div>
        </div>
      )}

      {filesData && !loading && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filesData.employeeSignature && (
              <FileCard
                file={filesData.employeeSignature}
                title={t("FileGallery.FirmaEmpleado")}
                description={`${t("FileGallery.SubFirmaEmpleado")} ${filesData.employeeName}`}
                downloadPrefix="firma-empleado"
              />
            )}

            {filesData.ownerSignature && (
              <FileCard
                file={filesData.ownerSignature}
                title={t("Asignar.FirmaEntrega")}
                description={t("FileGallery.SubFirmaEntrega")}
                downloadPrefix="firma-entrega"
              />
            )}

            {filesData.assignedFile && (
              <FileCard
                file={filesData.assignedFile}
                title={t("FileGallery.ArchivoPrincipal")}
                description={t("FileGallery.SubArchivoPrincipal")}
                downloadPrefix="principal"
              />
            )}
          </div>
          <div className="mt-8">
            {filesData.employeeName && (
              <div className="px-4 md:px-2">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                  {/* Tarjeta: Recurso asignado por */}
                  <div className="relative bg-gray-100 dark:bg-gray-800 border-l-4 border-blue-600 dark:border-blue-400 rounded-xl p-2 shadow-md hover:shadow-lg transition-shadow">
                    <div className="flex items-start gap-4">
                      <Icon icon="icons8:document" className="w-10 h-10 text-blue-600 dark:text-blue-400" />
                      <div>
                        <div className="text-base font-bold text-blue-800 dark:text-blue-200">
                          {t("FileGallery.RecursoAsignadoPor")}
                        </div>
                        <div className="text-sm text-gray-800 dark:text-gray-300 mt-1">
                          {filesData.assignedByName || t("FileGallery.SinNombre")}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Tarjeta: Empleado asignado */}
                  <div className="relative bg-gray-100 dark:bg-gray-800 border-l-4 border-blue-600 dark:border-blue-400 rounded-xl p-2 shadow-md hover:shadow-lg transition-shadow">
                    <div className="flex items-start gap-4">
                      <Icon icon="heroicons:user" className="w-10 h-10 text-blue-600 dark:text-blue-400" />
                      <div>
                        <div className="text-base font-bold text-blue-800 dark:text-blue-200">
                          {t("FileGallery.EmpleadoAsignado")}
                        </div>
                        <div className="text-sm text-gray-800 dark:text-gray-300 mt-1">
                          {filesData.employeeName || t("FileGallery.SinNombre")}
                        </div>
                      </div>
                    </div>
                  </div>

                </div>
              </div>

            )}
          </div>

        </>
      )}
    </div>
  );

  return <GenericModal isOpen={isOpen} onOpenChange={onOpenChange} title={modalTitle} body={modalBody} />;
};

export default AssetFilesGalleryModal;
