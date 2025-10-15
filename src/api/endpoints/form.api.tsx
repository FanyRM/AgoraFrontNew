import { direcciones, useAxiosPrivateAPI } from "@api/useAxiosPrivate.api";
import { CreateFormRequest, UpdateFormTagsRequest } from "@modules/forms/types/FormTypes";
import { NewStaticFieldDTO } from "shared/interfaces/CustomFieldInterfaces";
import { OpenFormResponseRequest } from "@modules/responses/types/ResponseTypes";
import { AccessKeyRequest, CreateFormAssignmentRequest, CreateFormProgrammedRequest, UpdateFormAssignedRequest, UpdateFormProgrammedRequest } from "@modules/forms/types/FormInterfaces";

export const useFormAPI = () => {
  const { backendAPIPrivate } = useAxiosPrivateAPI();

  //#region Admin Forms

  const createForm = async (request: CreateFormRequest) => backendAPIPrivate.post(direcciones.form, request);

  const getAllForms = async () => backendAPIPrivate.get(direcciones.form);

  const getByIdFormDTO = async (formId: string) => backendAPIPrivate.get(`${direcciones.form}/${formId}`);

  const updateForm = async (formId: string, updateRequest: UpdateFormTagsRequest) => backendAPIPrivate.put(`${direcciones.form}/${formId}`, updateRequest);

  const deleteFormById = async (formId: string) => backendAPIPrivate.delete(`${direcciones.form}/${formId}`);

  //#endregion

  //#region Get Forms Public or Private

  const getPublicFormPreviewDTO = (formProgrammedId: string) => backendAPIPrivate.get(`${direcciones.form}/public/preview/${formProgrammedId}`);

  const validatePublicFormAccess = (formProgrammedId: string, request: AccessKeyRequest) => backendAPIPrivate.post(`${direcciones.form}/public/access/${formProgrammedId}`, request);

  const getPublicFormProgrammed = (formProgrammedId: string) => backendAPIPrivate.get(`${direcciones.form}/public/${formProgrammedId}`);

  const getPrivateFormPreviewDTO = (assignmentId: string) => backendAPIPrivate.get(`${direcciones.form}/private/preview/${assignmentId}`);

  const validatePrivateFormAccess = (assignmentId: string, request: AccessKeyRequest) => backendAPIPrivate.post(`${direcciones.form}/private/access/${assignmentId}`, request);

  const getPrivateFormProgrammed = (assignmentId: string) => backendAPIPrivate.get(`${direcciones.form}/private/${assignmentId}`);

  //#endregion

  //#region Form Programmed

  const createFormProgrammed = async (form: CreateFormProgrammedRequest) => backendAPIPrivate.post(`${direcciones.form}/programmed`, form);

  const getAllFormsProgrammed = async (formId: string) => backendAPIPrivate.get(`${direcciones.form}/programmed/form/${formId}`);

  const getAccessKeyFormProgrammed = async (formIdProgrammed: string) => backendAPIPrivate.get(direcciones.form + `/programmed/accesskey/${formIdProgrammed}`);

  const getByIdFormProgrammedDTO = async (formProgrammedId: string) => backendAPIPrivate.get(`${direcciones.form}/programmed/${formProgrammedId}`);

  const updateFormProgrammed = async (formId: string, updateRequest: UpdateFormProgrammedRequest) => backendAPIPrivate.put(direcciones.form + `/programmed/${formId}`, updateRequest);

  const deleteFormProgrammedById = async (formId: string) => backendAPIPrivate.delete(direcciones.form + "/programmed" + `/${formId}`);

  //#endregion

  //#region Form Assigned

  const createFormAssigned = async (request: CreateFormAssignmentRequest) => backendAPIPrivate.post(direcciones.form + `/assigned`, request);

  const getFormAssigments = async (formIdProgrammed: string) => backendAPIPrivate.get(`${direcciones.form}/assignments/${formIdProgrammed}`);

  const getAccessKeyFormAssigned = async (formProgrammedId: string) => backendAPIPrivate.get(direcciones.form + `/assigned/accesskey/${formProgrammedId}`);

  const updateFormAssigned = async (FormAssignedId: string, updateRequest: UpdateFormAssignedRequest) =>
    backendAPIPrivate.put(direcciones.form + `/assigned/${FormAssignedId}`, updateRequest);

  const deleteFormAssigned = async (formAssignedId: string) => backendAPIPrivate.delete(`${direcciones.form}/assigned/${formAssignedId}`);

  //#endregion

  const HandleResponseOpenForm = async (request: OpenFormResponseRequest) => {
    return backendAPIPrivate.post(`${direcciones.responses}/public`, request);
  };

  const createFormField = async (newCustomerField: NewStaticFieldDTO) => backendAPIPrivate.post(direcciones.form, newCustomerField);

  const getAllFormFields = async () => backendAPIPrivate.get(direcciones.form);

  const deleteFormField = async (fieldId: string) => backendAPIPrivate.delete(direcciones.form + `/${fieldId}`);

  return {
    getAllForms,
    getByIdFormDTO,
    createForm,
    updateForm,
    deleteFormById,
    createFormProgrammed,
    getAllFormsProgrammed,
    getByIdFormProgrammedDTO,
    updateFormProgrammed,
    deleteFormProgrammedById,
    getFormAssigments,
    createFormAssigned,
    getAccessKeyFormProgrammed,
    getPublicFormPreviewDTO,
    getPrivateFormPreviewDTO,
    validatePublicFormAccess,
    validatePrivateFormAccess,
    getPublicFormProgrammed,
    getPrivateFormProgrammed,
    deleteFormAssigned,
    updateFormAssigned,
    HandleResponseOpenForm,
    getAccessKeyFormAssigned,
    createFormField,
    getAllFormFields,
    deleteFormField,
  };
};
