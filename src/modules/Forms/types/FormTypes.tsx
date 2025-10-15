import { CatalogDTO } from "shared/interfaces/CatalogsInterfaces";
import { ColorVariant } from "shared/interfaces/ColorInterfaces";
import { FormStatus } from "@modules/responses/types/ResponseTypes";
import { StaticFieldDTO } from "shared/interfaces/CustomFieldInterfaces";

//response to the form
export interface FormInfoDTO {
  id: string;
  formName: string;
  formProgrammedId: string;
  formProgrammedFolio: string;
  tags: Array<TagDTO>;
  schemaFields: Array<StaticFieldDTO>;
  numberFields: number;
  createdAt: Date;
  catalog?: CatalogDTO[];
}

export interface FormDTO {
  id: string;
  formName: string;
  createdAt: string;
  countSchemaFields: number;
  tags: any[];
  formFields: any[];
  launchType: string;
}

export function NewFormDTO(): FormDTO {
  return {
    id: "",
    formName: "",
    createdAt: "",
    countSchemaFields: 0,
    tags: [],
    formFields: [],
    launchType: "",
  };
}

export interface CreateFormRequest {
  formName: string;
  tags: TagDTO[];
}

export function NewCreateFormRequest(): CreateFormRequest {
  return {
    formName: "",
    tags: [],
  };
}

export function NewSchemaInfo(): FormInfoDTO {
  return {
    id: "",
    formName: "",
    formProgrammedId: "",
    formProgrammedFolio: "",
    tags: [],
    schemaFields: [],
    numberFields: 0,
    createdAt: new Date(),
  };
}

export interface NewFormDTO {
  formName: string;
  tags: Array<TagDTO>;
}

export interface FormField {
  name: string;
  label: string;
  type: string;
  required: boolean;
}

export interface Metadata {
  key: string;
  value: string;
  isPublic: boolean;
}

export interface TagDTO {
  id: string;
  name: string;
  color: ColorVariant;
  category?: number;
  subcategory?: string;
}

export interface UpdateFormTagsRequest {
  tags: TagDTO[];
}

export interface NewFormFieldDTO {
  name: string;
  section?: string;
  subSection?: string;
  type: number;
  isRequired?: boolean;
  catalogId?: string;
  order: number | null;
  fieldVariation?: number;
  staticValue?: string;
}

export interface CustomFieldDTO {
  id: string;
  name: string;
  type: number;
  section?: string;
  subSection?: string;
  isActive?: boolean;
  isRequired?: boolean;
  createdAt?: string | Date;
  catalogId?: string;
  order: number | null;
  fieldVariation?: FieldVariationTypeEnum;
  staticValue?: string;
}

export enum FieldTypeEnum {
  String = 0,
  Boolean = 1,
  Integer = 2,
  Decimal = 3,
  Date = 4,
  Datetime = 5,
  Image = 6,
  Archive = 7,
  CustomCatalog = 8,
  Rating = 9,
}

export const FieldTypeOrder = [
  { type: FieldTypeEnum.String, label: "Texto" },
  { type: FieldTypeEnum.Boolean, label: "Booleano" },
  { type: FieldTypeEnum.Integer, label: "Entero" },
  { type: FieldTypeEnum.Decimal, label: "Decimal" },
  { type: FieldTypeEnum.Date, label: "Fecha" },
  { type: FieldTypeEnum.Datetime, label: "Fecha y Hora" },
  { type: FieldTypeEnum.Rating, label: "Calificación" },
  { type: FieldTypeEnum.CustomCatalog, label: "Catálogo Personalizado" },
  { type: FieldTypeEnum.Image, label: "Imagen" },
  { type: FieldTypeEnum.Archive, label: "Archivo" },
];

export interface UpdateFormFieldRequest {
  id: string;
  name: string;
  type: FieldTypeEnum;
  isRequired: boolean;
  section?: string | null;
  subSection?: string | null;
  fieldVariation?: number;
  staticValue?: string;
}

export interface FormAssignedDTO {
  id: string;
  formId: string;
  formName: string;
  participantId?: string;
  participantName: string;
  formStatus: FormStatus;
  startDate?: Date;
  lastModifiedDate?: Date;
  closeDate: Date;
}

export interface RatingFieldDTO extends StaticFieldDTO {
  options: Array<{ id: string; value: string }>;
}

export interface FormSchemaDTO {
  id: string;
  title: string;
  description?: string;
  fields: StaticFieldDTO[];
}

export interface LaunchDTO {
  id: string;
  nameForm: string;
  startDate: Date;
  endDate: Date;
}

export enum LaunchType {
  WithAssignments = 1,
  Anonymous = 2,
  Open = 3,
  AssignedWithFeedback = 4,
}

export const getLaunchTypeColor = (launchType: LaunchType): ColorVariant => {
  const colorMap: Record<number, ColorVariant> = {
    [LaunchType.WithAssignments]: "purple",
    [LaunchType.Anonymous]: "GrisCarbón",
    [LaunchType.Open]: "green",
    [LaunchType.AssignedWithFeedback]: "RosaCoral",
  };

  return colorMap[launchType] || "gray";
};

export const getLaunchTypeTranslationKey = (launchType: LaunchType): string => {
  const translationMap: Record<number, string> = {
    [LaunchType.WithAssignments]: "form:TypeForm.WithAssignments",
    [LaunchType.Anonymous]: "form:TypeForm.Anonymous",
    [LaunchType.Open]: "form:TypeForm.Open",
    [LaunchType.AssignedWithFeedback]: "form:TypeForm.AssignedWithFeedback",
  };

  return translationMap[launchType] || "form:TypeForm.Unknown";
};

export interface FormField {
  name: string;
  label: string;
  type: string;
  required: boolean;
}
export interface Metadata {
  key: string;
  value: string;
  isPublic: boolean;
}
//Emutable EmunType
export enum FieldVariationTypeEnum {
  NormalText = 0,
  UniqueSelection = 2,
  RichText = 1,
  UniqueSelectionList = 3,
  MultipleSelection = 4,
  MultipleSelectionList = 5,
  FeedbackText = 6,
  RichTextStatic = 7,
}

export const getFieldVariationTranslationKey = (fieldVariation: FieldVariationTypeEnum): string => {
  const translationMap: Record<number, string> = {
    [FieldVariationTypeEnum.NormalText]: "form:FieldVariations.NormalText",
    [FieldVariationTypeEnum.RichText]: "form:FieldVariations.RichText",
    [FieldVariationTypeEnum.RichTextStatic]: "form:FieldVariations.RichTextStatic",
    [FieldVariationTypeEnum.UniqueSelection]: "form:FieldVariations.UniqueSelection",
    [FieldVariationTypeEnum.UniqueSelectionList]: "form:FieldVariations.UniqueSelectionList",
    [FieldVariationTypeEnum.MultipleSelection]: "form:FieldVariations.MultipleSelection",
    [FieldVariationTypeEnum.MultipleSelectionList]: "form:FieldVariations.MultipleSelectionList",
    [FieldVariationTypeEnum.FeedbackText]: "form:FieldVariations.FeedbackString",
  };

  return translationMap[fieldVariation] || "form:FieldVariations.Unknown";
};

//COMMENT: Aqui estan las interfaces necesarias para guradar las respuestas llegadas de llamado a la Api de metricas
export interface MetricsDTO {
  withAssignmentsCount: number;
  anonymousCount: number;
  openCount: number;
  assignedWithFeedbackCount: number;
  withAssignmentsDetails: FormTypeDetailsDTO;
  anonymousDetails: FormTypeDetailsDTO;
  openDetails: FormTypeDetailsDTO;
  assignedWithFeedbackDetails: FormTypeDetailsDTO;
}

export interface FormTypeDetailsDTO {
  details: FormStatusDetailsDTO[];
  statusCount: FormStatusCountDTO[];
}

export interface FormStatusDetailsDTO {
  formProgrammedId: string;
  formStatus: FormStatus;
}

export interface FormStatusCountDTO {
  formStatus: FormStatus;
  countFormStatus: number;
}
