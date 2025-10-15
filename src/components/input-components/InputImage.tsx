import React from "react";
import { ActionButton } from "@components/ActionButton";
import { Input, ScrollShadow, useDisclosure } from "@heroui/react";
import { ChangeEventHandler, useEffect, useRef, useState } from "react";
import { FileToB64 } from "shared/utils/FileUtilities";
import { GenericModal } from "@components/GenericModal";
import { Icon } from "@iconify/react/dist/iconify.js";
import { Image } from "@heroui/react";
import { useTranslation } from "react-i18next";
import { GenericInputInterface } from "@components/GenericInput";
import { FieldFileRequest } from "@modules/responses/types/FieldDTO";
import { useResponsesAPI } from "@api/endpoints/Responses.api";

export function InputImage({ onValueChange, sLabel, sId, isRequired, isMultiple = true, sValue = "", isEditable = true, tableMode = false }: GenericInputInterface) {
  const { t } = useTranslation("common");
  const { getResponseFile } = useResponsesAPI();

  const { isOpen: isOpenImages, onOpen: onOpenImages, onOpenChange: onOpenChangeImages, onClose: onCloseChangeImages } = useDisclosure();
  const { isOpen: isOpenDetail, onOpen: onOpenDetail, onOpenChange: onOpenChangeDetail } = useDisclosure();

  const [imageDetail, setImageDetail] = useState<string>();
  const [images, setImages] = React.useState<FieldFileRequest[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isValueReaded, setIsValueReaded] = useState<boolean>(false);

  const isValidRoute = (route: string) => {
    const invalidStrings = ["", "BsonNull", "null", "undefined", "[object Object]"];
    return route && !invalidStrings.includes(route.trim());
  };

  useEffect(() => {
    if (images.length > 0) {
      let imagesDataString = JSON.stringify(images);
      if (!isMultiple) {
        imagesDataString = imagesDataString.slice(1, -1);
      }
      if (onValueChange) onValueChange(imagesDataString);
    } else {
      if (onValueChange) onValueChange("");
    }
  }, [images]);

  useEffect(() => {
    // Solo cargar inicialmente si NO estamos en modo tabla
    if (!tableMode) {
      const loadInitialImages = async () => {
        if (images.length === 0 && sValue && !isValueReaded) {
          const arrayRoutes = sValue
            .split(",")
            .map((r) => r.trim())
            .filter(isValidRoute);

          if (arrayRoutes.length === 0) {
            setIsValueReaded(true);
            return;
          }
          try {
            const promises = arrayRoutes.map((value) => getResponseFile({ keyPath: value.trim() }));
            const responses = await Promise.all(promises);
            const result = responses.map((r) => r.data?.response);

            const loadedImages: FieldFileRequest[] = result.map((file, index) => ({
              name: file?.name || `Imagen ${index + 1}`,
              type: file?.type || "image/png",
              content: file ? `data:${file.type};base64,${file.content}` : "",
              route: file?.route,
            }));

            setImages(loadedImages);
            setIsValueReaded(true);
          } catch (error) {
            const fallbackImages: FieldFileRequest[] = arrayRoutes.map((route, index) => ({
              name: route.split("/").pop() || `Imagen ${index + 1}`,
              type: "image/png",
              content: "",
              route: route.trim(),
            }));
            setImages(fallbackImages);
            setIsValueReaded(true);
          }
        }
      };

      loadInitialImages();
    }
  }, [sValue, tableMode]);

  const handleChange = async (event: { target: { files: FileList } }) => {
    const newImages = event.target.files;
    const newFiles: FieldFileRequest[] = [];

    for (let i = 0; i < newImages.length; i++) {
      const image = newImages[i];
      const fileData: FieldFileRequest = {
        name: `${Date.now()}_${image.name}`,
        type: image.type,
        content: await FileToB64(image),
      };
      newFiles.push(fileData);
    }

    setImages((prev) => [...prev, ...newFiles]);
  };

  const openImageDetail = (event: React.MouseEvent<HTMLImageElement>) => {
    setImageDetail(event.currentTarget.src);
    onOpenDetail();
  };

  const deleteImage = (deleteFile: string) => {
    setImages((prevFiles) => {
      const imageFilter = prevFiles.filter((file) => file.name !== deleteFile);
      if (imageFilter.length === 0) {
        onCloseChangeImages();
        if (onValueChange) onValueChange("");
      }
      let files = fieldFilesToFiles(imageFilter);
      replaceInputFiles(files);
      return imageFilter;
    });
  };

  const fieldFilesToFiles = (fieldFiles: FieldFileRequest[]): File[] => {
    return fieldFiles
      .filter((f) => f.content && f.content.includes(","))
      .map((fieldFile) => {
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

  const openGaleryModal = async () => {
    if (tableMode && sValue && !isValueReaded) {
      const validRoutes = sValue
        .split(",")
        .map((r) => r.trim())
        .filter(isValidRoute);
      if (images.length === 0 && validRoutes.length > 0) {
        const arrayRoutes = sValue.split(",").filter(Boolean);
        try {
          const responses = await Promise.all(arrayRoutes.map((value) => getResponseFile({ keyPath: value })));
          const arrayFiles = responses.map((r) => r.data.response);

          const loadedImages: FieldFileRequest[] = arrayFiles.map((file) => ({
            name: file.name || "imagen",
            type: file.type || "image/png",
            content: file ? `data:${file.type};base64,${file.content}` : "",
            route: file?.route,
          }));

          setImages(loadedImages);
        } catch (error) {
          const fallbackImages: FieldFileRequest[] = arrayRoutes.map((route) => ({
            name: route.split("/").pop() || "Imagen",
            type: "image/png",
            content: "",
            route: route.trim(),
          }));
          setImages(fallbackImages);
        }
        setIsValueReaded(true);
      }
    }

    onOpenImages();
  };

  if (tableMode) {
    return (
      <div className="flex items-center justify-center">
        <ActionButton onPress={openGaleryModal} typeButton="image" />
        {/* Modales */}
        <GenericModal
          isOpen={isOpenImages}
          onOpenChange={onOpenChangeImages}
          title={
            <div className="flex gap-2 items-center text-blue-600 dark:text-blue-400 font-semibold text-xl">
              <Icon icon="majesticons:image-line" className="w-5 h-5" />
              {t("Comunes.Formulario.Galeria")}
            </div>
          }
          body={
            <ScrollShadow>
              <div className="grid grid-cols-3 gap-2 px-4 py-2">
                {images.map((image, index) => (
                  <div key={index} className="relative flex flex-col items-center justify-center">
                    <Image
                      alt={`Uploaded image ${index + 1}`}
                      src={image.content}
                      className="w-full h-32 object-cover rounded"
                      onClick={() => {
                        setImageDetail(image.content);
                        onOpenDetail();
                      }}
                    />
                    <span className="mt-2 truncate w-64 text-center">{image.name}</span>
                  </div>
                ))}
              </div>
            </ScrollShadow>
          }
        />
        <GenericModal
          isOpen={isOpenDetail}
          onOpenChange={onOpenChangeDetail}
          title={t("Comunes.Formulario.GaleriaDetalle")}
          body={
            <div className="w-full h-full">
              <Image src={imageDetail} className="max-w-full max-h-screen object-contain" />
            </div>
          }
        />
      </div>
    );
  }

  if (!isEditable) {
    if (images.length === 0) {
      return (
        <div className="w-full space-y-1">
          <p className="text-sm text-foreground-500 dark:text-foreground-400 font-medium">{sLabel}</p>
          <div className="text-base text-foreground bg-content2 dark:bg-content2/50 p-3 rounded-md">
            <span className="italic text-foreground-400">{t("asset:EditarAsset.ImageNotFound")}</span>
            {/* #traduccion */}
          </div>
        </div>
      );
    }

    return (
      <div className="w-full space-y-1">
        <p className="text-sm text-foreground-500 dark:text-foreground-400 font-medium">{sLabel}</p>
        <div className="flex items-center gap-2">
          <div className="flex-1 flex flex-wrap gap-1">
            {images.slice(0, 3).map((image, index) => (
              <div key={index} className="relative">
                <Image
                  src={image.content}
                  className="w-12 h-12 object-cover rounded-md border"
                  onClick={() => {
                    setImageDetail(image.content);
                    onOpenDetail();
                  }}
                />
              </div>
            ))}
            {images.length > 3 && (
              <div className="w-12 h-12 bg-content2 rounded-md flex items-center justify-center">
                <span className="text-xs">+{images.length - 3}</span>
              </div>
            )}
            {images.length === 0 && <span className="text-sm italic text-foreground-500">{t("asset:EditarAsset.ImageNotFound")}</span>}
          </div>
          <ActionButton onPress={openGaleryModal} typeButton="image" />
        </div>

        {/* Modales de galería y detalle */}
        <GenericModal
          isOpen={isOpenImages}
          onOpenChange={onOpenChangeImages}
          title={
            <div className="flex gap-2 items-center text-blue-600 dark:text-blue-400 font-semibold text-xl max-h-16">
              <Icon icon="majesticons:image-line" className="w-5 h-5" />
              {t("Comunes.Formulario.Galeria")}
            </div>
          }
          body={
            <ScrollShadow>
              <div className="grid grid-cols-3 gap-2 px-4 py-2">
                {images.map((image, index) => (
                  <div key={index} className="relative flex flex-col items-center justify-center">
                    <Image
                      alt={`Uploaded image ${index + 1}`}
                      src={image.content}
                      className="w-full h-32 object-cover rounded"
                      onClick={() => {
                        setImageDetail(image.content);
                        onOpenDetail();
                      }}
                    />
                    <span className="mt-2 truncate w-64 text-center">{image.name}</span>
                  </div>
                ))}
              </div>
            </ScrollShadow>
          }
        />

        <GenericModal
          isOpen={isOpenDetail}
          onOpenChange={onOpenChangeDetail}
          title={t("Comunes.Formulario.GaleriaDetalle")}
          body={
            <div className="w-full h-full">
              <Image src={imageDetail} className="max-w-full max-h-screen object-contain" />
            </div>
          }
        />
      </div>
    );
  }

  return (
    <div className="flex items-center">
      <Input
        isClearable={false}
        ref={fileInputRef}
        label={sLabel}
        type="file"
        accept=".jpg,.jpeg,.png,.gif,.webp"
        multiple={isMultiple}
        onChange={handleChange as unknown as ChangeEventHandler<HTMLElement>}
        endContent={images.length > 0 || sValue !== "" ? <ActionButton onPress={openGaleryModal} typeButton="image" /> : null}
        id={sId}
        isRequired={isRequired}
      />

      <GenericModal
        isOpen={isOpenImages}
        onOpenChange={onOpenChangeImages}
        title={
          <div className="flex gap-2 items-center text-blue-600 dark:text-blue-400 font-semibold text-xl max-h-16">
            <Icon icon="majesticons:image-line" className="w-5 h-5" />
            {t("Comunes.Formulario.Galeria")}
          </div>
        }
        body={
          <ScrollShadow>
            <div className="grid grid-cols-3 gap-2 px-4 py-2">
              {images.map((image, index) => (
                <div key={index} className="relative flex flex-col items-center justify-center">
                  {isEditable && (
                    <div className="absolute top-1 right-1 shadow-md z-20">
                      <ActionButton onPress={() => deleteImage(image.name)} typeButton="delete" />
                    </div>
                  )}
                  <Image alt={`Uploaded image ${index + 1}`} src={image.content} className="w-full h-32 object-cover rounded" onClick={openImageDetail} />
                  <span className="mt-2 truncate w-64 text-center">{image.name}</span>
                </div>
              ))}
            </div>
          </ScrollShadow>
        }
      />

      <GenericModal
        isOpen={isOpenDetail}
        onOpenChange={onOpenChangeDetail}
        title={t("Comunes.Formulario.GaleriaDetalle")}
        body={
          <div className="w-full h-full">
            <Image src={imageDetail} className="max-w-full max-h-screen object-contain" />
          </div>
        }
      />
    </div>
  );
}
