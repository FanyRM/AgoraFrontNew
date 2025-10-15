import { TagDTO } from "@modules/forms/types/FormTypes";

export interface ParticipantDTO {
  id: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  email: string;
  tags: Array<TagDTO>;
}

export function NewParticipant(): ParticipantDTO {
  return {
    id: "",
    firstName: "",
    lastName: "",
    phoneNumber: "",
    email: "",
    tags: [],
  };
}

export interface CreateParticipantRequest {
  externalId?: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  email?: string;
  tags?: TagDTO[];
}


export function NewCreateParticipantRequest(): CreateParticipantRequest {
  return {
    externalId: "",
    firstName: "",
    lastName: "",
    phoneNumber: "",
    email: "",
    tags: [],
  };
}

export interface UpdateParticipantRequest {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  email: string;
}