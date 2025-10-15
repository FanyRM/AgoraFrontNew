import { FieldVariationTypeEnum } from "@modules/forms/types/FormTypes";
import { CreateParticipantRequest } from "@modules/participants/types/ParticipantTypes";
import { FieldTypeEnum } from "shared/interfaces/CustomFieldInterfaces";

export interface ResponseDTO {
  id: string;
  formId: string;
  formName: string;
  formProgrammedId: string;
  formProgrammedFolio: string;
  tags: ResponseTagsDTO[];
  fields: FieldDTO[];
  assignedTo?: BasicParticipantDTO | null;
  assignedId?: string | null;
  participantName: string;
}

export function newResponse(): ResponseDTO {
  return {
    id: "",
    formId: "",
    formName: "",
    formProgrammedId: "",
    formProgrammedFolio: "",
    tags: [],
    fields: [],
    assignedTo: null,
    assignedId: null,
    participantName: ""
  };
}

export interface ResponseUpdateRequest {
  tags?: ResponseTagsDTO[];
  fields?: FieldDTO[];
  formAssignedId?: string;
  feedbackKey?: string;
}

export interface CreateResponseRequest {
  formId: string;
  formName: string;
  tags: ResponseTagsDTO[];
  fields: FieldDTO[];
}

// NEW: Request types for form responses
export interface AssignedFormResponseRequest {
  formProgrammedId: string;
  formAssignedId: string;
  createResponse: CreateResponseRequest;
}

export interface AnonymousFormResponseRequest {
  formProgrammedId: string;
  createResponse: CreateResponseRequest;
}

export interface OpenFormResponseRequest {
  formProgrammedId: string;
  participant: CreateParticipantRequest;
  createResponse: CreateResponseRequest;
}

// Backend response DTOs (matching C# models)
export interface ResponseTagsDTO {
  id: string;
  name: string;
  color: string;
  subcategory: string;
}

export interface DeleteResponseRequest {
  assetId: string;
  deletionTagId: string;
  deletionReason: string;
}

export interface BorrowResponseRequest {
  assetId: string;
  employeeId: string;
  ownerSignature?: string;
  employeeSignature?: string;
  assignedFile?: string;
}

export interface ReturnResponseRequest {
  assetId: string;
  returnReason: string;
}

export interface ResponseTag {
  id: string;
  name: string;
  color: string;
  subcategory?: string;
}

export interface ResponseField {
  id: string;
  name: string;
  value: string;
  catalogId?: string;
  type: FieldTypeEnum;
  isRequired: boolean;
  isActive: boolean;
}

export interface FileData {
  name: string;
  type: string;
  content: string;
}

export enum ResponseStatusEnu {
  Stock = 1,
  Assigned = 2,
  InMaintenance = 3,
  Decommissioned = 4,
}
export interface MetadataDTO {
  key: string;
  value: string;
}

export enum FormStatus {
  Assigned = 0,
  Open = 1,
  InProgress = 2,
  Completed = 3,
  CompletedOutOfTime = 4,
  Feedback = 5
}
export interface FieldDTO {
  id: string;
  name: string;
  value: string;
  catalogId?: string | null;
  type: FieldTypeEnum;
  isRequired: boolean;
  isActive: boolean;
  fieldVariation?: FieldVariationTypeEnum;
}
//fieldVariation

export interface StaticFieldDTO {
  id: string;
  catalogId?: string;
  name: string;
  type: number;
  value: string;
  isRequired: boolean;
  isActive: boolean;
  isEdited?: boolean;
  isMultiple?: boolean;
  fileData?: FileData[];
  section?: string;
  order?: number;
}

export interface BasicParticipantDTO {
  id?: string;
  firstName?: string;
  lastName?: string;
}