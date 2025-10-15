import { FieldFileRequest } from "@modules/responses/types/FieldDTO";

export const convertBase64ToBlobUrl = (base64DataUrl: string, mimeType = "image/png"): string => {
  const base64 = base64DataUrl.split(",")[1];
  const byteCharacters = atob(base64);
  const byteNumbers = Array.from(byteCharacters, (char) => char.charCodeAt(0));
  const byteArray = new Uint8Array(byteNumbers);
  const blob = new Blob([byteArray], { type: mimeType });
  return URL.createObjectURL(blob);
};

export const handleDownload = (dataQrAsset: FieldFileRequest) => {
  if (dataQrAsset?.content && dataQrAsset?.type) {
    const blobUrl = convertBase64ToBlobUrl(dataQrAsset.content, dataQrAsset.type);
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = dataQrAsset.name || "qr.png";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(blobUrl);
  }
};
