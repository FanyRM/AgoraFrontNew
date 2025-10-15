export interface TenantDTO {
  id: string;
  tenantName: string;
  createdAt: Date;
  isActive: boolean;
}

export function NewTenant(): TenantDTO {
  return {
    id: "",
    tenantName: "",
    createdAt: new Date(),
    isActive: true
  };
}

export interface CustomTagRequest {
  name: string;
  color: string;
  category?: number;
  subcategory: string;
}

//falta por actulizar
export enum TagCategories {
  ReasonsForRemoval,
  Personal,
  Forms,
}

export type CreateTenantRequest = {
  name: string;
  email: string;
};
