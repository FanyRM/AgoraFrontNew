import qs from "qs";
import { CustomTagRequest, TagCategories } from "@modules/tenants/types/TenantTypes";
import { direcciones, useAxiosPrivateAPI } from "../useAxiosPrivate.api";

export const useTenantTagsAPI = () => {
  const { backendAPIPrivate } = useAxiosPrivateAPI();

  const createTenantTag = async (newCustomTag: CustomTagRequest) => backendAPIPrivate.post(direcciones.tenantTags, newCustomTag);


  const getAllTenantTags = async (categories?: TagCategories[]) => {
    return backendAPIPrivate.get(direcciones.tenantTags, {
      params: categories ? { categories } : undefined,
      paramsSerializer: params =>
        qs.stringify(params, { arrayFormat: "repeat" })
    });
  };

  const deleteTenantTag = async (customerTagId: string) => backendAPIPrivate.delete(direcciones.tenantTags + `/${customerTagId}`);

  return {
    createTenantTag,
    getAllTenantTags,
    deleteTenantTag,
  };
};
