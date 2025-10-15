import { direcciones, useAxiosPrivateAPI } from "@api/useAxiosPrivate.api";

export const useTenantAPI = () => {
  const { backendAPIPrivate } = useAxiosPrivateAPI();

  const createTenant = async (customerName: string) => backendAPIPrivate.post(`${direcciones.tenant}/${customerName}`);

  const getTenants = async () => backendAPIPrivate.get(direcciones.tenant);

  const deleteTenantById = async (tenantId: string) => backendAPIPrivate.delete(direcciones.tenant + `/${tenantId}`);

  return {
    createTenant,
    getTenants,
    deleteTenantById,
  };
};
