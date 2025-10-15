import { LaunchType } from "@modules/forms/types/FormTypes";

//Correctas
export interface UpdateFormAssignedRequest {
  formAssignedId: string;
  closeDate: Date;
}

export interface FormProgrammedDTO {
  id: string;
  formId: string;
  formName: string;
  folio: string;
  launchDate: Date;
  closeDate: Date;
  launchType: LaunchType;
}

export interface CreateFormProgrammedRequest {
  formId: string;
  launchType: LaunchType;
  launchDate: Date;
  closeDate: Date;
}

export function NewFormProgrammedRequest(): CreateFormProgrammedRequest {
  return {
    formId: "",
    launchType: LaunchType.Open,
    launchDate: new Date(),
    closeDate: new Date(),
  };
}

export interface CreateFormAssignmentRequest {
  FormProgrammedId: string;
  ParticipantId: string;
  Metadata?: Metadata[];
}

export function NewFormAssignedRequest(): CreateFormAssignmentRequest {
  return {
    FormProgrammedId: "",
    ParticipantId: "",
    Metadata: [],
  };
}

export interface AccessKeyRequest {
  accessKey: string;
}

export interface FormPreviewDTO {
  formProgrammedId?: string;
  form_programmed_id?: string;
  formId: string;
  ResponseId?: string;
  formName: string;
  launchDate?: string;
  closeDate?: string;
  formAssignedId?: string;
  requiresAccessKey: boolean;
  metadata: Metadata[];
}

export interface Metadata {
  key: string;
  value: string;
  isPublic: boolean;
}

// Estructura de respuesta genérica del backend
export interface UpdateFormProgrammedRequest {
  formProgrammedId: string;
  launchDate: string;
  closeDate: string;
}
export interface GenericResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}
