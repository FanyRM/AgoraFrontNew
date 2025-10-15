import { direcciones, useAxiosPrivateAPI } from "@api/useAxiosPrivate.api";
import { accountDTO } from "@modules/authentication/types/accountTypes";
import { CreateTenantRequest } from "@modules/tenants/types/TenantTypes";

export const useAccountAPI = () => {
  const { backendAPIPrivate } = useAxiosPrivateAPI();

  const createUser = async (newAccount: accountDTO) => backendAPIPrivate.post(direcciones.account + `/register`, newAccount);

  const getUsers = async () => backendAPIPrivate.get(direcciones.account + `/users`);

  const getAllGroups = async () => backendAPIPrivate.get(direcciones.account + `/groups`);

  const updateUser = async (username: string, updatedAccount: accountDTO) => backendAPIPrivate.put(`${direcciones.account}/user/${username}`, updatedAccount);
  const deleteUserById = async (username: string) => backendAPIPrivate.delete(`${direcciones.account}/user/${username}`);
  const createTenantUser = async (newTenant: CreateTenantRequest) => backendAPIPrivate.post(direcciones.account + `/tenant`, newTenant);

  return {
    createUser,
    getUsers,
    updateUser,
    deleteUserById,
    getAllGroups,
    createTenantUser
  };
};
