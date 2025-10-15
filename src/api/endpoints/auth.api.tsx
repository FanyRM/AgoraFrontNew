import { useAxiosAPI } from "@api/useAxios.api";
import { direcciones } from "@api/useAxios.api";

export const useAuthAPI = () => {
  const { backendAPI } = useAxiosAPI();

  const exchangeCode = async (code: string) => backendAPI.post(direcciones.auth + `/exchange/${code}`);

  const refreshToken = async () => backendAPI.post(direcciones.auth + `/refresh`);

  const logout = async () => backendAPI.post(direcciones.auth + `/logout`);

  return {
    exchangeCode,
    refreshToken,
    logout,
  };
};
