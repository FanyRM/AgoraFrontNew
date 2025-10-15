import { baseURL } from "@context/EnvContext";
import axios from "axios";
import { useEffect } from "react";

export const direcciones: Record<string, string> = {
  auth: "/auth",
};

export const useAxiosAPI = () => {
  const backendAPI = axios.create({ baseURL: baseURL });
  backendAPI.defaults.withCredentials = true;

  useEffect(() => {
    const requestInterceptor = backendAPI.interceptors.request.use(
      (config) => {
        // Lógica para las solicitudes
        return config;
      },
      (error) => Promise.reject(error),
    );

    const responseInterceptor = backendAPI.interceptors.response.use(
      (response) => {
        // Lógica para las respuestas
        return response;
      },
      (error) => {
        // Errores de respuesta
        return Promise.reject(error);
      },
    );

    return () => {
      backendAPI.interceptors.request.eject(requestInterceptor);
      backendAPI.interceptors.response.eject(responseInterceptor);
    };
  }, [backendAPI]);

  return {
    backendAPI,
  };
};
