import { direcciones, useAxiosPrivateAPI } from "@api/useAxiosPrivate.api";
import { NewFormFieldDTO, UpdateFormFieldRequest } from "@modules/forms/types/FormTypes";
import { ReorderFormFieldsRequest } from "shared/interfaces/CustomFieldInterfaces";

export const useFormFieldsAPI = () => {
  const { backendAPIPrivate } = useAxiosPrivateAPI();

  const createFormField = async (formId: string, newSchema: NewFormFieldDTO) => backendAPIPrivate.post(direcciones.formFields + `/${formId}`, newSchema);

  const getAllFormFieldsById = async (formId: string) => backendAPIPrivate.get(direcciones.formFields + `/${formId}`);

  const updateFormField = async (formId: string, request: UpdateFormFieldRequest) => backendAPIPrivate.put(direcciones.formFields + `/${formId}`, request);

  const updateFormFieldsOrder = async (formId: string, request: ReorderFormFieldsRequest[]) => backendAPIPrivate.put(direcciones.formFields + `/order/${formId}`, request);

  const deleteSchemaFieldById = async (formId: string, fieldId: string) => backendAPIPrivate.delete(direcciones.formFields + `/${formId}/${fieldId}`);

  const getByIdFormVariations = async (fieldType: number) => backendAPIPrivate.get(direcciones.formFields + `/variations/${fieldType}`);

  return {
    createFormField,
    getAllFormFieldsById,
    updateFormField,
    updateFormFieldsOrder,
    deleteSchemaFieldById,
    getByIdFormVariations
  };
};
