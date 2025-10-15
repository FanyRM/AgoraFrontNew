import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button, Input, Divider } from "@heroui/react";
import { Icon } from "@iconify/react/dist/iconify.js";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert } from "@heroui/react";

interface UserCreatedModalProps {
  isOpen: boolean;
  onClose: () => void;
  username: string;
  temporaryPassword: string;
}

export default function UserCreatedModal({ isOpen, onClose, username, temporaryPassword }: UserCreatedModalProps) {
  const { t } = useTranslation(["user", "common"]);
  const [showPassword, setShowPassword] = useState(false);
  const [copiedPassword, setCopiedPassword] = useState(false);
  const [copiedUsername, setCopiedUsername] = useState(false);

  const handleCopyPassword = () => {
    copyToClipboard(temporaryPassword);
    setCopiedPassword(true);
    setTimeout(() => setCopiedPassword(false), 2000);
  };

  const handleCopyUsername = () => {
    copyToClipboard(username);
    setCopiedUsername(true);
    setTimeout(() => setCopiedUsername(false), 2000);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      backdrop="blur"
      size="3xl"
      placement="center"
      isDismissable={false}
      classNames={{
        body: "py-6 flex flex-col gap-4 items-center",
        backdrop: "blur !z-[40]",
        wrapper: "!z-[40]",
        closeButton: "absolute top-4 right-4 bg-red-500 hover:bg-red-700 text-white font-bold rounded-full",
      }}
    >
      <ModalContent className="rounded-2xl shadow-2xl bg-white dark:bg-zinc-900 transition-all duration-300">
        <ModalHeader className="px-7 py-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-green-500 to-teal-600 rounded-xl">
              <Icon icon="heroicons:lock-closed" className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-xl text-slate-800 dark:text-slate-100">{t("UserRegister.UsuarioRegistrado")}</h2>
            </div>
          </div>
        </ModalHeader>

        <Divider className="mb-2 mx-auto" />

        <ModalBody className="flex flex-col text-gray-700 dark:text-gray-300">
          <div className="space-y-6 w-full max-w-md mx-auto">
            <div className="w-full">
              <div className="flex items-center gap-2 mb-2">
                <Icon icon="heroicons:user" className="w-4 h-4 text-gray-500" />
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{t("UserRegister.Usuario")}</p>
              </div>
              <div className="flex items-center gap-2 w-full">
                <Input readOnly value={username} size="lg" className="flex-grow" variant="flat" />
                <Button
                  size="sm"
                  className="p-2 bg-transparent hover:bg-transparent focus:bg-transparent active:bg-transparent"
                  onClick={handleCopyUsername}
                  title={copiedUsername ? t("common:Comunes.Acciones.Copiado") : t("common:Comunes.Acciones.Copiar")}
                >
                  <Icon icon="mage:copy" className={`w-6 h-6 transition-colors ${copiedUsername ? "text-green-500" : "text-gray-500 hover:text-blue-500"}`} />
                </Button>
              </div>
            </div>

            <div className="w-full">
              <div className="flex items-center gap-2 mb-2">
                <Icon icon="heroicons:lock-closed" className="w-4 h-4 text-gray-500" />
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">{t("UserRegister.Contraseña")}</p>
              </div>
              <div className="flex items-center gap-2 w-full">
                <Input
                  readOnly
                  value={temporaryPassword}
                  size="lg"
                  type={showPassword ? "text" : "password"}
                  variant="flat"
                  className="flex-grow"
                  endContent={
                    <button aria-label="toggle password visibility" className="focus:outline-none" type="button" onClick={() => setShowPassword(!showPassword)}>
                      {showPassword ? <Icon icon="mdi:eye-off" className="w-6 h-6" /> : <Icon icon="mdi:eye" className="w-6 h-6" />}
                    </button>
                  }
                />
                <Button
                  size="sm"
                  className="p-2 bg-transparent hover:bg-transparent focus:bg-transparent active:bg-transparent"
                  onClick={handleCopyPassword}
                  title={copiedPassword ? t("common:Comunes.Acciones.Copiado") : t("common:Comunes.Acciones.Copiar")}
                >
                  <Icon icon="mage:copy" className={`w-6 h-6 transition-colors ${copiedPassword ? "text-green-500" : "text-gray-500 hover:text-blue-500"}`} />
                </Button>
              </div>
            </div>
          </div>
          <div className="w-5/6 flex items-center my-3">
            <Alert color="primary" title={t("common:Comunes.Respuestas.InformacionSistema")} description={t("UserRegister.InformationUserCreated")} />
          </div>
        </ModalBody>

        <Divider className="mb-2 mx-auto" />

        <ModalFooter className="flex justify-end gap-3 px-7 py-2 pb-4">
          <Button className="text-white" variant="solid" color="primary" onClick={onClose}>
            {t("common:Comunes.Acciones.Aceptar")}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
