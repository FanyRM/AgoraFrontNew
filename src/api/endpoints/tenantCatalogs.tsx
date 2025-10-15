import { CatalogRequest, UpdateCatalogValuesRequest } from "shared/interfaces/CatalogsInterfaces";
import { direcciones, useAxiosPrivateAPI } from "@api/useAxiosPrivate.api";

export const useTenantCatalogsAPI = () => {
  const { backendAPIPrivate } = useAxiosPrivateAPI();

  const createTenantCatalog = async (newCatalog: CatalogRequest) => backendAPIPrivate.post(direcciones.tenantcatalogs, newCatalog);

  const getAllTenantCatalogs = async () => backendAPIPrivate.get(direcciones.tenantcatalogs);

  const getTenantCatalog = async (catalogId: string) => backendAPIPrivate.get(direcciones.tenantcatalogs + `/${catalogId}`);

  //catalogos de forma publica
  const getByIdTenantCatalog = async (catalogId: string, formProgrammedId: string) =>
    backendAPIPrivate.get(direcciones.tenantcatalogs + `/catalog/${catalogId}`, { params: { formProgrammedId } });

  const updateTenantCatalogValues = async (catalogId: string, request: UpdateCatalogValuesRequest) => backendAPIPrivate.put(direcciones.tenantcatalogs + `/${catalogId}`, request);

  const deleteTenantCatalog = async (catalogId: string) => backendAPIPrivate.delete(direcciones.tenantcatalogs + `/${catalogId}`);

  return {
    createTenantCatalog,
    getAllTenantCatalogs,
    getTenantCatalog,
    getByIdTenantCatalog,
    updateTenantCatalogValues,
    deleteTenantCatalog,
  };
};
