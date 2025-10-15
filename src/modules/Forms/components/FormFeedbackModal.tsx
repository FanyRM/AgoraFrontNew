import { Input } from "@heroui/react";
import { GenericContentModal } from "@components/GenericModalNew";
import { useTranslation } from "react-i18next";
import { FieldDTO } from "@modules/responses/types/ResponseTypes";
import { FieldVariationTypeEnum } from "../types/FormTypes";

interface Props {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onCloseChange: () => void;
  data: FieldDTO[];
}

export function FormFeedbackModal({ isOpen, onOpenChange, onCloseChange, data }: Props) {
  const { t } = useTranslation(["form", "common"]);

  // Filtrar solo los campos con variacion FeedbackText (6)
  const feedbackFields = data.filter(field => field.fieldVariation === FieldVariationTypeEnum.FeedbackText);

  return (
    <GenericContentModal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      onCloseChange={onCloseChange}
      title={t("form:FormList.Retro")}
      icon="heroicons:chat-bubble-left-right"
    >
      <div className="space-y-4">
        {feedbackFields.map((field, idx) => (
          <div
            key={idx}
            className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-4"
          >
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              {field.name}
            </label>
            <Input
              readOnly
              value={field.value}
              classNames={{
                input: "font-mono text-sm pr-12",
                inputWrapper:
                  "bg-gray-50 dark:bg-gray-800 border-gray-300 dark:border-gray-600",
              }}
              variant="bordered"
              type={field.type.toString() === "file" ? "text" : field.type.toString()}
            />
          </div>
        ))}
      </div>
    </GenericContentModal>
  );
}
