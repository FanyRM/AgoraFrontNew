import { Button, Input } from "@heroui/react";
import { GenericContentModal } from "@components/GenericModalNew";
import { Icon } from "@iconify/react";
import { useEffect, useState } from "react";
import { useFormAPI } from "@api/endpoints/form.api";
import { useTranslation } from "react-i18next";
import { copyToClipboard } from "shared/utils/UXUtilities";

interface Props {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onCloseChange: () => void;
  data: {
    formAssignedId: string;
  };
}

export function FormAssignedCredentialsModal({ isOpen, onOpenChange, onCloseChange, data }: Props) {
  const { t } = useTranslation(["accesskey", "common"]);
  const { getAccessKeyFormAssigned } = useFormAPI();

  const [accessKey, setAccessKey] = useState<string>("");
  const [accessPath, setPath] = useState<string>("");
  const [copiedPath, setCopiedPath] = useState<boolean>(false);
  const [copiedKey, setCopiedKey] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen && data?.formAssignedId) {
      fetchData(data.formAssignedId);
    }
  }, [isOpen, data?.formAssignedId]);

  const fetchData = async (formId: string) => {
    try {
      const response = await getAccessKeyFormAssigned(formId);
      setAccessKey(response.data.response);
      setPath(`${window.location.origin}/form/access/assigned/${data.formAssignedId}`);
    } catch (error) { }
  };

  return (
    <GenericContentModal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      onCloseChange={onCloseChange}
      title={t("accesskey:accesskey.informacionAcceso")}
      icon="heroicons:key"
    >
      <div className="space-y-6">
        {/* Card de Ruta de Acceso */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-xl p-6 border border-blue-200 dark:border-blue-800">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg">
              <Icon icon="heroicons:link" className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{t("accesskey:accesskey.rutaAcceso")}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">{t("accesskey:accesskey.rutaAccesoDesc")}</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="relative">
              <Input
                readOnly
                value={accessPath}
                classNames={{
                  input: "font-mono text-sm pr-12",
                  inputWrapper: "bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"
                }}
                variant="bordered"
                endContent={
                  <Button
                    size="sm"
                    variant="light"
                    isIconOnly
                    onPress={() => copyToClipboard(accessPath, setCopiedPath)}
                    className={copiedPath ? "text-green-600" : "text-gray-500 hover:text-blue-600"}
                  >
                    <Icon icon={copiedPath ? "heroicons:check" : "heroicons:clipboard"} className="w-4 h-4" />
                  </Button>
                }
              />
            </div>

            <Button
              variant="solid"
              color="primary"
              startContent={<Icon icon="heroicons:arrow-top-right-on-square" className="w-4 h-4" />}
              onPress={() => window.open(accessPath, "_blank")}
              className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700"
            >
              {t("accesskey:accesskey.abrir")}
            </Button>
          </div>
        </div>

        {/* Card de Access Key */}
        <div className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 rounded-xl p-6 border border-emerald-200 dark:border-emerald-800">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg">
              <Icon icon="heroicons:key" className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{t("accesskey:accesskey.key")}</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">{t("accesskey:accesskey.keyDesc")}</p>
            </div>
          </div>

          <div className="relative">
            <Input
              readOnly
              value={accessKey}
              classNames={{
                input: "font-mono text-sm pr-20",
                inputWrapper: "bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"
              }}
              variant="bordered"
              type={showPassword ? "text" : "password"}
              endContent={
                <div className="flex gap-1">
                  <Button
                    size="sm"
                    variant="light"
                    isIconOnly
                    onPress={() => setShowPassword(!showPassword)}
                    className="text-gray-500 hover:text-emerald-600"
                  >
                    <Icon icon={showPassword ? "heroicons:eye-slash" : "heroicons:eye"} className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="light"
                    isIconOnly
                    onPress={() => copyToClipboard(accessKey, setCopiedKey)}
                    className={copiedKey ? "text-green-600" : "text-gray-500 hover:text-emerald-600"}
                  >
                    <Icon icon={copiedKey ? "heroicons:check" : "heroicons:clipboard"} className="w-4 h-4" />
                  </Button>
                </div>
              }
            />
          </div>
        </div>
      </div>
    </GenericContentModal>
  );
}