import { ActionButton } from "@components/ActionButton";
import { FieldFileRequest } from "../types/FieldDTO"; // Ajusta el path según tu estructura
import { handleDownload } from "shared/functions/QRFunctions";
import { useTranslation } from "react-i18next";

interface QrCardProps {
  qrBlobUrl: string | null;
  dataQrAsset?: FieldFileRequest;
}

export const QrCard = ({ qrBlobUrl, dataQrAsset }: QrCardProps) => {
  const { t } = useTranslation(["response"]);

  if (!qrBlobUrl) return null;

  return (
    <div className="w-1/5 flex justify-end">
      <div className="group relative">
        <div className="absolute -inset-2 bg-gradient-to-r from-primary-400 to-primary-500 rounded-2xl blur-md opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
        <div className="relative w-44 h-44 overflow-hidden rounded-xl border-2 border-content1 dark:border-content2 shadow-xl bg-white dark:bg-white-1">
          <img
            src={qrBlobUrl}
            alt="QR Code"
            className="w-full h-full object-contain p-2 transition-transform duration-300 group-hover:scale-105 group-hover:blur-[1.5px]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          {dataQrAsset?.content && (
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <ActionButton onPress={() => handleDownload(dataQrAsset)} typeButton="download" tooltipText={t("asset:EditarAsset.DescargarQr")} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};