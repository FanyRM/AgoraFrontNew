import { TagCategories } from "@modules/tenants/types/TenantTypes";
import { ColorVariant } from "./ColorInterfaces";

export interface CustomTag {
  id?: string;
  name: string;
  color: ColorVariant[];
  category: TagCategories;
  subcategory?: string;
  createdAt: Date;
  isActive?: boolean;
}

export function NewTag(): CustomTag {
  return {
    id: "",
    name: "",
    color: [],
    category: TagCategories.Personal,
    subcategory: "",
    createdAt: new Date(),
  };
}
