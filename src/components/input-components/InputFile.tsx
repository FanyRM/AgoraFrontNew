import { ActionButton } from "@components/ActionButton";
import { Button, Input, ScrollShadow, useDisclosure } from "@heroui/react";
import { ChangeEventHandler, ReactNode, useEffect, useRef, useState } from "react";
import { FileToB64 } from "shared/utils/FileUtilities";
import { GenericModal } from "@components/GenericModal";
import { Icon } from "@iconify/react/dist/iconify.js";
import { useTranslation } from "react-i18next";
import { FieldFileTable, GenericInputInterface } from "@components/GenericInput";
import { GenericTable } from "@components/GenericTable";
import { FileRequest, useResponsesAPI } from "@api/endpoints/Responses.api";
import { FieldFileRequest } from "@modules/responses/types/FieldDTO";

export function InputFile({ onValueChange, sLabel, sId, isRequired, isMultiple = true, sValue = "", sAccept = "", isEditable = true, tableMode = false }: GenericInputInterface) {
  const { t } = useTranslation("common");
  const { getResponseFile } = useResponsesAPI();

  const { isOpen: isOpenFiles, onOpen: onOpenFiles, onOpenChange: onOpenChangeFiles, onClose: onCloseChangeFiles } = useDisclosure();

  const [files, setFiles] = useState<FieldFileTable[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isValueReaded, setIsValueReaded] = useState<boolean>(false);

  useEffect(() => {
    if (files.length > 0) {
      const filesDataString = JSON.stringify(files);
      if (onValueChange) onValueChange(filesDataString);
    } else {
      if (onValueChange) onValueChange(JSON.stringify([]));
    }
  }, [files]);

  useEffect(() => {
    // Solo cargar inicialmente si NO estamos en modo tabla
    if (!tableMode) {
      const isValidInitialValue = (value: string | undefined): boolean => {
        if (!value) return false;
        const cleanRoutes = value
          .split(",")
          .map((r) => r.trim())
          .filter((r) => r !== "" && r !== "BsonNull");
        return cleanRoutes.length > 0;
      };

      const loadInitialFiles = async () => {
        if (files.length != 0 && !isValidInitialValue(sValue) && isValueReaded) {
          const arrayRoutes = sValue!
            .split(",")
            .filter(Boolean)
            .map((r) => r.trim())
            .filter((r) => r !== "");

          const promises = arrayRoutes.map(async (value) => {
            try {
              const request: FileRequest = { keyPath: value.trim() };
              const response = await getResponseFile(request);
              return response.data.response;
            } catch (error) {
              return null;
            }
          });

          const responses = await Promise.all(promises);
          const validFiles = responses.filter((r) => r !== null) as any[];

          if (validFiles.length === 0) {
            if (onValueChange) onValueChange(JSON.stringify([]));
            setIsValueReaded(true);
            return;
          }

          const loadedFiles: FieldFileTable[] = validFiles.map((file, index) => ({
            id: `${Date.now()}_${index}`,
            name: file?.name || `Archivo ${index + 1}`,
            type: file?.type || "application/octet-stream",
            content: file ? `data:${file.type};base64,${file.content}` : "",
            route: file?.route,
          }));

          setFiles(loadedFiles);
          replaceInputFiles(fieldFilesToFiles(loadedFiles));

          if (onValueChange) onValueChange(JSON.stringify(loadedFiles));
          setIsValueReaded(true);
        }
      };
      loadInitialFiles();
    }
  }, [sValue, tableMode]);

  const addData = async (event: { target: { files: File[] } }) => {
    const formFiles = event.target.files;
    const newFiles: FieldFileTable[] = [...files];

    for (let i = 0; i < formFiles.length; i++) {
      const formFile = formFiles[i];
      const fileData: FieldFileTable = {
        id: `${Date.now()}_${i}`,
        name: formFile.name,
        type: formFile.type,
        content: await FileToB64(formFile),
      };
      newFiles.push(fileData);
    }

    setFiles(newFiles);
    replaceInputFiles(fieldFilesToFiles(newFiles));
  };

  const deleteFile = (deleteFile: string) => {
    const imageFilter = files.filter((file) => file.name == deleteFile);

    if (imageFilter && imageFilter[0].content != "") {
      setFiles((prevFiles) => {
        const imageFilter = prevFiles.filter((file) => file.name !== deleteFile);

        if (imageFilter.length == 0) {
          onCloseChangeFiles();
        }

        let files = fieldFilesToFiles(imageFilter);
        replaceInputFiles(files);

        return imageFilter;
      });
    } else {
      setFiles((prevFiles) => prevFiles.filter((file) => file.name !== deleteFile));
    }

    if (imageFilter.length == 0) {
      onCloseChangeFiles();
      if (onValueChange) onValueChange(JSON.stringify([]));
    }
  };

  const fieldFilesToFiles = (fieldFiles: FieldFileRequest[]): File[] => {
    return fieldFiles.map((fieldFile) => {
      const byteString = atob(fieldFile.content.split(",")[1]);
      const byteArray = new Uint8Array(byteString.length);
      for (let i = 0; i < byteString.length; i++) {
        byteArray[i] = byteString.charCodeAt(i);
      }
      return new File([byteArray], fieldFile.name, { type: fieldFile.type });
    });
  };

  const replaceInputFiles = (files: File[]) => {
    if (!fileInputRef.current) return;
    const dataTransfer = new DataTransfer();
    files.forEach((file) => dataTransfer.items.add(file));
    fileInputRef.current.files = dataTransfer.files;
  };

  const columns = [
    { name: "Name", uid: "name", sortable: true },
    { name: "Actions", uid: "actions" },
  ];

  const renderCell = (field: FieldFileTable, columnKey: string): ReactNode => {
    const cellValue = field[columnKey as keyof FieldFileTable];
    switch (columnKey) {
      case "name":
        return <span className="mt-2 truncate text-center">{field.name}</span>;
      case "actions":
        return (
          <>
            <ActionButton onPress={() => handleDownload(field)} typeButton="download" />
            {isEditable && <ActionButton onPress={() => deleteFile(field.name)} typeButton="delete" />}
          </>
        );
      default:
        return cellValue as ReactNode;
    }
  };

  const handleDownload = (file: FieldFileTable) => {
    try {
      if (file.content && file.content.startsWith("data:")) {
        const link = document.createElement("a");
        link.href = file.content;
        link.download = file.name;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else if (file.route) {
        const downloadFile = async () => {
          try {
            const response = await getResponseFile({ keyPath: file.route! });
            const fileData = response.data.response;
            const dataUrl = `data:${fileData.type};base64,${fileData.content}`;
            const link = document.createElement("a");
            link.href = dataUrl;
            link.download = fileData.name;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
          } catch (error) {
          }
        };
        downloadFile();
      }
    } catch (error) {
    }
  };

  const openGaleryModal = async () => {
    // Solo cargar bajo demanda si estamos en modo tabla
    if (tableMode && sValue && !isValueReaded) {
      const arrayRoutes = sValue.split(",").filter(Boolean);

      try {
        const promises = arrayRoutes.map((value) => {
          const request: FileRequest = { keyPath: value.trim() };
          return getResponseFile(request);
        });

        const responses = await Promise.all(promises);
        const result = responses.map((r) => r.data?.response);

        const loadedFiles: FieldFileTable[] = result.map((file, index) => ({
          id: `${Date.now()}_${index}`,
          name: file?.name || `Archivo ${index + 1}`,
          type: file?.type || "application/octet-stream",
          content: file ? `data:${file.type};base64,${file.content}` : "",
          route: file?.route,
        }));

        setFiles(loadedFiles);
      } catch (error) {
        const fallbackFiles: FieldFileTable[] = arrayRoutes.map((route, index) => ({
          id: `${Date.now()}_${index}`,
          name: route.split("/").pop() || `Archivo ${index + 1}`,
          type: "application/octet-stream",
          content: "",
          route: route.trim(),
        }));
        setFiles(fallbackFiles);
      }
      setIsValueReaded(true);
    }
    onOpenFiles();
  };

  if (tableMode) {
    return (
      <div className="flex items-center justify-center">
        <ActionButton onPress={openGaleryModal} typeButton="file" />
        {/* Modal de archivos */}
        <GenericModal
          isOpen={isOpenFiles}
          onOpenChange={onOpenChangeFiles}
          title={
            <div className="flex gap-2 items-center text-blue-600 dark:text-blue-400 font-semibold text-xl">
              <Icon icon="mage:file-2" className="w-5 h-5" />
              {t("Comunes.Formulario.Archivos")}
            </div>
          }
          body={
            <ScrollShadow className="max-h-[60vh]">
              <GenericTable<FieldFileTable>
                renderCell={renderCell}
                data={files}
                columns={columns}
                initialVisibleColumns={["name", "actions"]}
                searchField="name"
                defaultRowsPerPage={10}
                defaultSortColumn="name"
                defaultSortDirection="ascending"
              />
            </ScrollShadow>
          }
        />
      </div>
    );
  }

  if (!isEditable) {
    if (files.length === 0) {
      return (
        <div className="w-full space-y-2">
          <p className="text-sm font-medium text-foreground-500">{sLabel}</p>
          <div className="p-3 rounded-lg bg-content2 border border-default-200 flex items-center gap-3 text-foreground-400">
            <Icon icon="majesticons:file-warning-line" className="w-5 h-5 flex-shrink-0" />
            <span>{t("asset:EditarAsset.FilesNotFound")}</span>
          </div>
        </div>
      );
    }

    return (
      <div className="w-full space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-foreground-500">{sLabel}</p>
        </div>

        <div className="flex flex-wrap justify-start gap-2">
          {files.slice(0, 2).map((file, index) => (
            <div key={index} className="flex items-center gap-2 p-2 bg-content2 rounded-md border border-default-200 max-w-[200px] w-full">
              <div className="bg-primary-50 dark:bg-primary-900/20 p-1.5 rounded-md">
                <Icon
                  icon={
                    file.type.includes("image")
                      ? "majesticons:image-line"
                      : file.type.includes("pdf")
                        ? "majesticons:pdf-line"
                        : file.type.includes("zip")
                          ? "majesticons:paper-folders-line"
                          : "majesticons:file-document-line"
                  }
                  className="w-4 h-4 text-primary"
                />
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium truncate text-foreground">{file.name}</p>
                <p className="text-[10px] text-foreground-400 truncate">{file.type.split("/").pop()?.toUpperCase() || "ARCHIVO"}</p>
              </div>

              <Button isIconOnly variant="light" size="sm" onPress={() => handleDownload(file)} className="text-foreground-500 hover:text-primary p-1">
                <Icon icon="material-symbols:download" className="w-3.5 h-3.5" />
              </Button>
            </div>
          ))}

          {files.length > 4 && (
            <div
              className="flex items-center justify-start px-3 py-3 bg-content2 rounded-full border border-default-200 cursor-pointer hover:bg-content3 transition-colors"
              onClick={openGaleryModal}
            >
              <span className="text-[11px] font-medium text-foreground-500">
                +{files.length - 4} {t("Comunes.Formulario.VerMas")}
              </span>
            </div>
          )}
        </div>

        {/* Modal de archivos */}
        <GenericModal
          isOpen={isOpenFiles}
          onOpenChange={onOpenChangeFiles}
          title={
            <div className="flex gap-2 items-center text-blue-600 dark:text-blue-400 font-semibold text-xl">
              <Icon icon="mage:file-2" className="w-5 h-5" />
              {t("Comunes.Formulario.Archivos")}
            </div>
          }
          body={
            <ScrollShadow className="max-h-[60vh]">
              <GenericTable<FieldFileTable>
                renderCell={renderCell}
                data={files}
                columns={columns}
                initialVisibleColumns={["name", "actions"]}
                searchField="name"
                defaultRowsPerPage={10}
                defaultSortColumn="name"
                defaultSortDirection="ascending"
              />
            </ScrollShadow>
          }
        />
      </div>
    );
  }

  return (
    <div className="flex items-center">
      <Input
        accept={sAccept}
        ref={fileInputRef}
        label={sLabel}
        type="file"
        onChange={addData as unknown as ChangeEventHandler<HTMLElement>}
        id={sId}
        isRequired={isRequired}
        multiple={isMultiple}
        endContent={files.length > 0 || sValue != "" ? <ActionButton onPress={() => openGaleryModal()} typeButton="file" /> : <></>}
      />

      <GenericModal
        isOpen={isOpenFiles}
        onOpenChange={onOpenChangeFiles}
        title={
          <div className="flex gap-2 items-center text-blue-600 dark:text-blue-400 font-semibold text-xl max-h-16">
            <Icon icon="mage:file-2" className="w-5 h-5" />
            {t("Comunes.Formulario.Archivos")}
          </div>
        }
        body={
          <ScrollShadow>
            <div className="gap-2">
              <GenericTable<FieldFileTable>
                renderCell={renderCell}
                data={files}
                columns={columns}
                initialVisibleColumns={["name", "actions"]}
                searchField="name"
                defaultRowsPerPage={10}
                defaultSortColumn="name"
                defaultSortDirection="ascending"
              />
            </div>
          </ScrollShadow>
        }
      />
    </div>
  );
}
