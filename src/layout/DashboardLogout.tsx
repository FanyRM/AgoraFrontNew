import { useAuthAPI } from "@api/endpoints/auth.api";
import { cognitoClientID, cognitoDomain, cognitoRedirectURL } from "@context/EnvContext";
import { Button, Popover, PopoverContent, PopoverTrigger } from "@heroui/react";
import { useAuthUtils } from "shared/auth/useAuthUtils";
import { LogoutIcon } from "@styles/Icons";
import { useState } from "react";
import { useTranslation } from "react-i18next";

export const LogoutMenu = () => {
  const { logout } = useAuthAPI();
  const { clearUserLocalStorage } = useAuthUtils();

  const { t } = useTranslation("common");

  const [togglePopover, setTogglePopover] = useState<boolean>(false);

  const handleLogout = async () => {
    //Se elimina el refresh token desde backend
    await logout();
    clearUserLocalStorage();

    //Se elimina la sesión de amazon cognito
    const logoutUrl = `https://${cognitoDomain}/logout?client_id=${cognitoClientID}&logout_uri=${cognitoRedirectURL}`;
    window.location.href = logoutUrl;
  };

  return (
    <Popover backdrop="opaque" isOpen={togglePopover} onOpenChange={(open) => setTogglePopover(open)}>
      <PopoverTrigger asChild>
        <Button isIconOnly variant="light">
          <LogoutIcon />
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-[240px] p-4">
        <div className="px-1 py-2 w-full">
          <div className="flex items-center justify-center mb-4">
            <p className="text-medium font-bold text-foreground">{t("Comunes.ModalSalirSesion.Titulo")}</p>
          </div>
          <div className="mt-2 flex gap-2 w-full">
            <Button fullWidth onPress={() => setTogglePopover(false)} color="danger">
              {t("Comunes.ModalSalirSesion.Cancelar")}
            </Button>
            <Button fullWidth onPress={handleLogout} color="primary">
              {t("Comunes.ModalSalirSesion.Aceptar")}
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
};
