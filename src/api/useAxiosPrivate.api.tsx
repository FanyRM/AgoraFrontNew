import { baseURL, cognitoClientID, cognitoDomain, cognitoRedirectURL } from "@context/EnvContext";
import { useLoader } from "@context/LoaderContext";
import { addToast } from "@heroui/react";
import { useAuthUtils } from "shared/auth/useAuthUtils";
import axios from "axios";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { useAuthAPI } from "./endpoints/auth.api";

export const direcciones: Record<string, string> = {
  tenant: "/tenant",
  form: "/form",
  formFields: "/form-fields",
  tenantTags: "/tenant-tags",
  participants: "/participants",
  responses: "/responses",
  tenantcatalogs: "/tenant-catalogs",
  account: "/account",
  metrics: "/metrics"
};

export const useAxiosPrivateAPI = () => {
  const { t } = useTranslation(["common"]);
  const navigate = useNavigate();
  const { logout } = useAuthAPI();
  const { setIsLoading } = useLoader();
  const { validateLifetimeToken, clearUserLocalStorage } = useAuthUtils();

  const backendAPIPrivate = axios.create({ baseURL: baseURL });
  backendAPIPrivate.defaults.withCredentials = true;

  useEffect(() => {
    const requestInterceptor = backendAPIPrivate.interceptors.request.use(
      async (config) => {
        setIsLoading(true);
        if (!config.headers.Authorization) {
          let identityToken = "";

          try {
            const session = await validateLifetimeToken(true);
            identityToken = `Bearer ${session.identityToken}`;
            config.headers.Authorization = identityToken;
          } catch (error) {
            return Promise.reject("No se puede continuar con la peticion");
          }

          return config;
        }
        return config;
      },
      (error) => {
        setIsLoading(false);
        return Promise.reject(error);
      },
    );

    const responseInterceptor = backendAPIPrivate.interceptors.response.use(
      (response) => {
        setIsLoading(false);

        // //Despliega los mensajes que vienen desde el backend en el toastr
        // if (response.data.tipoRespuesta === 1) {
        //   addToast({
        //     title: t("Comunes.Respuestas.OperacionExitosa"),
        //     description: response.data.respuesta ?? "",
        //     color: "success",
        //   });
        //   return response.data;
        // }

        // if (response.data.tipoRespuesta === 2) {
        //   addToast({
        //     title: t("Comunes.Respuestas.InformacionSistema"),
        //     description: response.data.respuesta ?? "",
        //     color: "secondary",
        //   });
        //   return response.data;
        // }

        return response;
      },
      async (error) => {
        setIsLoading(false);

        switch (error.response.status) {
          case 401: //Unauthorized
            addToast({
              title: t("Comunes.Respuestas.ErrorSesion"),
              description: error.response.data.errors[0] ?? "",
              color: "warning",
            });

            //Se elimina el refresh token desde backend
            await logout();
            clearUserLocalStorage();

            //Se elimina la sesión de amazon cognito
            const logoutUrl = `https://${cognitoDomain}/logout?client_id=${cognitoClientID}&logout_uri=${cognitoRedirectURL}`;
            window.location.href = logoutUrl;
            break;

          case 403: //Forbidden
            addToast({
              title: t("Comunes.Respuestas.SinPermisoAutorizado"),
              description: error.response.data.errors[0] ?? "",
              color: "warning",
            });

            navigate("/forbidden", { replace: true });
            break;

          case 500: //Server internal error
            addToast({
              title: t("Comunes.Respuestas.ErrorConexion"),
              description: t("No se pudo conectar con el servidor."),
              color: "danger",
            });
            break;

          default: {
            const message = error.response.data.errors?.[0] ?? "";

            if (message === "RequestS3Error") {
              addToast({
                title: t("Comunes.Respuestas.ArchivoNoDisponible"),
                description: t("Comunes.Respuestas.ElArchivoNoSeEncuentra"),
                color: "primary",
              });
            } else {
              addToast({
                title: t("Comunes.Respuestas.Error"),
                description: message,
                color: "danger",
              });
            }
          }
        }

        return Promise.reject(error);
      },
    );

    return () => {
      backendAPIPrivate.interceptors.request.eject(requestInterceptor);
      backendAPIPrivate.interceptors.response.eject(responseInterceptor);
    };
  }, [backendAPIPrivate]);

  return {
    backendAPIPrivate,
  };
};
