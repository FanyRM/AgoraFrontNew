import { direcciones, useAxiosPrivateAPI } from "@api/useAxiosPrivate.api";
import { CreateParticipantRequest, UpdateParticipantRequest } from "@modules/participants/types/ParticipantTypes";

export const useParticipantsAPI = () => {
  const { backendAPIPrivate } = useAxiosPrivateAPI();

  const createParticipant = async (request: CreateParticipantRequest) => backendAPIPrivate.post(direcciones.participants, request);

  const getAllParticipants = async () => backendAPIPrivate.get(direcciones.participants);

  const updateParticipant = async (participantId: string, request: UpdateParticipantRequest) => await backendAPIPrivate.put(direcciones.participants + `/${participantId}`, request);

  const deleteByIdParticipant = async (employeeId: string) => backendAPIPrivate.delete(direcciones.participants + `/${employeeId}`);

  return {
    createParticipant,
    getAllParticipants,
    deleteByIdParticipant,
    updateParticipant,
  };
};
