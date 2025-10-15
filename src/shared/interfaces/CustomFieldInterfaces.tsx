import { FileData } from "@modules/responses/types/ResponseTypes";
import { SelectOption } from "./DatatypeInterfaces";
import { FieldVariationTypeEnum } from "@modules/forms/types/FormTypes";

export interface StaticFieldDTO {
  id: string;
  catalogId?: string | null;
  name: string;
  type: number;
  value: string;
  isRequired: boolean;
  isActive: boolean;
  isEdited?: boolean;
  isMultiple?: boolean;
  fileData?: FileData[];
  section?: string;
  subSection?: string;
  order?: number;
  fieldVariation?: FieldVariationTypeEnum;
  staticValue?: string;
}

export interface NewStaticFieldDTO {
  name: string;
  type: number;
  isRequired: boolean;
  catalogId?: string;
}

export function NewStaticField(): StaticFieldDTO {
  return {
    id: "",
    catalogId: "",
    name: "",
    type: 0,
    value: "",
    isRequired: false,
    isActive: false,
    fileData: [],
  };
}

export enum FieldTypeEnum {
  String,
  Boolean,
  Integer,
  Float,
  Decimal,
  Date,
  Datetime,
  Image,
  Archive,
  CustomCatalog,
}

export const FieldTypeOrder = [
  { position: "0", type: FieldTypeEnum.String },
  { position: "1", type: FieldTypeEnum.CustomCatalog },
  { position: "2", type: FieldTypeEnum.Integer },
  //{ position: "3", type: FieldTypeEnum.Float },
  { position: "4", type: FieldTypeEnum.Decimal },
  { position: "5", type: FieldTypeEnum.Date },
  { position: "6", type: FieldTypeEnum.Datetime },
  { position: "7", type: FieldTypeEnum.Boolean },
  { position: "8", type: FieldTypeEnum.Image },
  { position: "9", type: FieldTypeEnum.Archive },
];

export const SelectOptionsFields = [
  { value: FieldTypeEnum.String.toString(), label: "SelectOptionsFields.text" },
  { value: FieldTypeEnum.Boolean.toString(), label: "SelectOptionsFields.check" },
  { value: FieldTypeEnum.Integer.toString(), label: "SelectOptionsFields.integer" },
  // { value: "3", label: "SelectOptionsFields.float" },
  { value: FieldTypeEnum.Decimal.toString(), label: "SelectOptionsFields.decimal" },
  { value: FieldTypeEnum.Date.toString(), label: "SelectOptionsFields.date" },
  { value: FieldTypeEnum.Datetime.toString(), label: "SelectOptionsFields.datetime" },
  { value: FieldTypeEnum.Image.toString(), label: "SelectOptionsFields.images" },
  { value: FieldTypeEnum.Archive.toString(), label: "SelectOptionsFields.files" },
  { value: FieldTypeEnum.CustomCatalog.toString(), label: "SelectOptionsFields.CustomCatalog" },
];

export const SelectOptionsFieldsWithIcons: SelectOption[] = [
  { value: "0", label: "SelectOptionsFields.text", icon: "mdi:text" },
  { value: "1", label: "SelectOptionsFields.check", icon: "mdi:check-bold" },
  { value: "2", label: "SelectOptionsFields.integer", icon: "mdi:numeric" },
  //   { value: "3", label: "SelectOptionsFields.float", icon: "mdi:decimal-increase" },
  { value: "4", label: "SelectOptionsFields.decimal", icon: "mdi:calculator" },
  { value: "5", label: "SelectOptionsFields.date", icon: "mdi:calendar-outline" },
  { value: "6", label: "SelectOptionsFields.datetime", icon: "mdi:calendar-clock-outline" },
  { value: "7", label: "SelectOptionsFields.images", icon: "mdi:image-multiple-outline" },
  { value: "8", label: "SelectOptionsFields.files", icon: "mdi:file-document-outline" },
  { value: "9", label: "SelectOptionsFields.CustomCatalog", icon: "mdi:database-outline" },
];

export interface ReorderFormFieldsRequest {
  id: string;
  order: number;
}
