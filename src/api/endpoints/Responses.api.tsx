import { direcciones, useAxiosPrivateAPI } from "@api/useAxiosPrivate.api";
import {
  BorrowResponseRequest,
  CreateResponseRequest,
  DeleteResponseRequest,
  ResponseUpdateRequest,
  ReturnResponseRequest,
  AssignedFormResponseRequest,
  AnonymousFormResponseRequest,
  OpenFormResponseRequest,
} from "@modules/responses/types/ResponseTypes";

export interface FileRequest {
  keyPath: string;
}

export const useResponsesAPI = () => {
  const { backendAPIPrivate } = useAxiosPrivateAPI();

  //#region New Form Response Handlers
  const HandleResponseAssignedForm = async (request: AssignedFormResponseRequest) => backendAPIPrivate.post(direcciones.responses + "/assigned", request);

  const HandleResponseOpenForm = async (request: OpenFormResponseRequest) => backendAPIPrivate.post(direcciones.responses + "/open", request);

  const HandleResponseAnonymousForm = async (request: AnonymousFormResponseRequest) => backendAPIPrivate.post(direcciones.responses + "/anonymous", request);
  //#endregion

  //#region Response CRUD Operations
  const CreateResponse = async (newResponse: CreateResponseRequest) => backendAPIPrivate.post(direcciones.responses, newResponse);

  const GetResponses = async (formId: string) => backendAPIPrivate.get(direcciones.responses + `/form/${formId}`);

  const GetEntityByIdResponse = async (responseId: string) => backendAPIPrivate.get(direcciones.responses + `/${responseId}`);

  const UpdateResponse = async (responseId: string, updateRequest: ResponseUpdateRequest) => backendAPIPrivate.put(direcciones.responses + `/${responseId}`, updateRequest);

  const DeleteResponse = async (deleteRequest: DeleteResponseRequest) => backendAPIPrivate.delete(direcciones.responses, { data: deleteRequest });

  const getResponseFile = async (keyPath: FileRequest) => backendAPIPrivate.post(direcciones.responses + "/get-file", keyPath);
  //#endregion

  //#region Legacy Asset Operations (keeping for compatibility)
  const GetEntityByIdResponseQr = async (assetId: string, formId: string) => backendAPIPrivate.get(direcciones.responses + `/qr/${assetId}/${formId}`);

  const GetEntityByIdResponseAssigmentFiles = async (assetAssignedId: string) => backendAPIPrivate.get(direcciones.responses + `/asset-files/${assetAssignedId}`);

  const GetEntityByIdResponseHistory = async (assetId: string) => backendAPIPrivate.get(direcciones.responses + `/history/${assetId}`);

  const borrowAsset = async (borrowAssetRequest: BorrowResponseRequest) => backendAPIPrivate.post(direcciones.responses + "/borrow-asset", borrowAssetRequest);

  const returnAsset = async (borrowAssetRequest: ReturnResponseRequest) => backendAPIPrivate.post(direcciones.responses + "/return-asset", borrowAssetRequest);
  //#endregion

  return {
    // New form response handlers (PRIMARY)
    HandleResponseAssignedForm,
    HandleResponseOpenForm,
    HandleResponseAnonymousForm,

    // Response CRUD operations
    CreateResponse,
    GetResponses,
    GetEntityByIdResponse,
    UpdateResponse,
    DeleteResponse,
    getResponseFile,

    // Legacy operations (keeping for compatibility)
    GetEntityByIdResponseQr,
    GetEntityByIdResponseAssigmentFiles,
    GetEntityByIdResponseHistory,
    borrowAsset,
    returnAsset,
  };
};
