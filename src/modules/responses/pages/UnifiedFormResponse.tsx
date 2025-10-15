import { useFormAPI } from "@api/endpoints/form.api";
import { useTenantCatalogsAPI } from "@api/endpoints/tenantCatalogs";
import { GenericCard } from "@components/GenericCard";
import { addToast, Button, Form } from "@heroui/react";
import { Metadata } from "@modules/forms/types/FormInterfaces";
import { FormInfoDTO, LaunchType } from "@modules/forms/types/FormTypes";
import { CreateParticipantRequest } from "@modules/participants/types/ParticipantTypes";
import { useFormSections } from "hooks/useFormSections";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { CatalogDTO } from "shared/interfaces/CatalogsInterfaces";
import { StaticFieldDTO } from "shared/interfaces/CustomFieldInterfaces";
import { FormStepIndicator } from "../components/FormStepIndicator";
import { RenderSequentialFields } from "../components/RenderSequentialFields ";
import { FormHeader } from "../components/ResponeHelper/FormHeader";
import { FormHelpers, validateField } from "../components/ResponeHelper/FormHelper";
import { FormSubmitSection } from "../components/ResponeHelper/FormSubitSection";
import { ParticipantInformationSection } from "../components/ResponeHelper/ParticipantInformationSection";
import {
  AnonymousFormResponseRequest,
  AssignedFormResponseRequest,
  CreateResponseRequest,
  FormStatus,
  OpenFormResponseRequest,
  ResponseUpdateRequest,
} from "../types/ResponseTypes";
import { useResponsesAPI } from "@api/endpoints/Responses.api";
import { FeedBackModal } from "../components/ResponeHelper/FeedBackModal";
import { ConfirmActionModal } from "@components/ConfirmActionModal";
import { Icon } from "@iconify/react/dist/iconify.js";
import { GenericModal } from "@components/GenericModal";
import InfoCard from "@components/InfoCard";

export function UnifiedFormResponse() {
  const navigate = useNavigate();
  const location = useLocation();
  const { formId } = useParams<{ formId: string }>();
  const [searchParams] = useSearchParams();
  const { t } = useTranslation(["response", "common"]);
  const formRef = useRef<HTMLFormElement>(null);

  const formProgrammedId = searchParams.get("formProgrammedId") || "";
  const formAssignedId = searchParams.get("formAssignedId") || "";
  const type = searchParams.get("type") || "";

  const [isAuthorized, setIsAuthorized] = useState<boolean>(false);
  const { getPrivateFormProgrammed, getPublicFormProgrammed, getPrivateFormPreviewDTO } = useFormAPI();
  const { getByIdTenantCatalog } = useTenantCatalogsAPI();
  const { HandleResponseAssignedForm, HandleResponseOpenForm, HandleResponseAnonymousForm, GetEntityByIdResponse, UpdateResponse } = useResponsesAPI();

  const [schemaInfo, setSchemaInfo] = useState<FormInfoDTO>();
  const [fieldsInfoEdited, setFieldsInfoEdited] = useState<StaticFieldDTO[]>([]);
  const [catalogList, setCatalogList] = useState<CatalogDTO[]>([]);
  const [isFormOpen, setIsFormOpen] = useState<boolean>(true);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [isSavingPartial, setIsSavingPartial] = useState<boolean>(false);
  const [formStatus, setFormStatus] = useState<string>("");
  const [formAssignedStatus, setAssignedFormStatus] = useState<number>(0);
  const [timeRemaining, setTimeRemaining] = useState<string>("");
  const [launchType, setLaunchType] = useState<LaunchType | null>(null);
  const [completionProgress, setCompletionProgress] = useState<number>(0);
  const [formMetadata, setFormMetadata] = useState<Metadata[]>([]);
  const [existingResponseId, setExistingResponseId] = useState<string | null>(null);
  const [participantData, setParticipantData] = useState<CreateParticipantRequest>({ firstName: "", lastName: "" });
  const [participantDataErrors, setParticipantDataErrors] = useState<Partial<Record<keyof CreateParticipantRequest, string>>>({});

  const [isConfirmIncompleteOpen, setIsConfirmIncompleteOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<"partial" | "final" | null>(null);
  const [_, setIncompleteFields] = useState<string[]>([]);

  const [currentStep, setCurrentStep] = useState<number>(0);
  const [validationErrors, setValidationErrors] = useState<Set<string>>(new Set());
  const sections = useFormSections(fieldsInfoEdited);

  const [launchTypeGlobal, setLaunchTypeGlobal] = useState<LaunchType | null>(null);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  const [showPartialSaveModal, setShowPartialSaveModal] = useState<boolean>(false);

  // COMMENT: Verifica si es Form asignado o reto
  const isAssignedForm = (): boolean => {
    return FormHelpers.isAssignedForm(launchType) || !!formAssignedId;
  };

  // Función para obtener campos de una sección específica
  const getFieldsFromSection = (sectionIndex: number): StaticFieldDTO[] => {
    if (!sections || sectionIndex < 0 || sectionIndex >= sections.length) {
      return [];
    }
    const section = sections[sectionIndex];
    return section.subSections.flatMap((subSection) => subSection.fields);
  };

  // Función para validar campos de sección específica
  const validateSectionRequiredFields = (sectionIndex: number): { isValid: boolean; invalidFields: string[] } => {
    const sectionFields = getFieldsFromSection(sectionIndex);
    const requiredFields = sectionFields.filter((field) => field.isRequired);
    const invalidFields: string[] = [];
    const newErrors = new Set<string>();

    requiredFields.forEach((field) => {
      if (!validateField(field)) {
        invalidFields.push(field.name);
        newErrors.add(field.id || field.name);
      }
    });

    setValidationErrors(newErrors);
    return {
      isValid: invalidFields.length === 0,
      invalidFields,
    };
  };

  const validateAllRequiredFields = (): { isValid: boolean; invalidFields: string[] } => {
    const requiredFields = fieldsInfoEdited.filter((field) => field.isRequired);
    const invalidFields: string[] = [];
    const newErrors = new Set<string>();

    requiredFields.forEach((field) => {
      if (!validateField(field)) {
        invalidFields.push(field.name);
        newErrors.add(field.id || field.name);
      }
    });

    setValidationErrors(newErrors);
    return {
      isValid: invalidFields.length === 0,
      invalidFields,
    };
  };

  const validateRequiredFields = (): { isValid: boolean; invalidFields: string[] } => {
    const requiredFields = fieldsInfoEdited.filter((field) => field.isRequired);
    const invalidFields: string[] = [];

    requiredFields.forEach((field) => {
      if (!validateField(field)) {
        invalidFields.push(field.name);
      }
    });

    return {
      isValid: invalidFields.length === 0,
      invalidFields,
    };
  };

  const validateNoRequiredFields = (): { isValid: boolean; invalidFields: string[] } => {
    const requiredFields = fieldsInfoEdited.filter((field) => !field.isRequired);
    const invalidFields: string[] = [];

    requiredFields.forEach((field) => {
      if (!validateField(field)) {
        invalidFields.push(field.name);
      }
    });

    return {
      isValid: invalidFields.length === 0,
      invalidFields,
    };
  };

  // Función para validar y proceder a la siguiente sección
  const handleNextStep = () => {
    if (sections.length <= 1) return;

    const sectionValidation = validateSectionRequiredFields(currentStep);

    if (!sectionValidation.isValid) {
      addToast({
        title: t("common:Comunes.Respuestas.InformacionSistema"),
        description: `${t("response:validation.completeSectionFields")}`,
        color: "primary",
      });
      return;
    }

    const nextStep = currentStep + 1;
    if (nextStep < sections.length) {
      setCurrentStep(nextStep);
      setValidationErrors(new Set());
    }
  };

  // Función para validar solo la sección final antes de enviar
  const validateFinalSection = (): { isValid: boolean; invalidFields: string[] } => {
    if (sections.length > 1) {
      return validateSectionRequiredFields(currentStep);
    }
    return validateAllRequiredFields();
  };

  const handleFieldUpdateDispatch: React.Dispatch<React.SetStateAction<StaticFieldDTO[]>> = (value) => {
    if (typeof value === "function") {
      setFieldsInfoEdited(value(fieldsInfoEdited));
    } else {
      handleFieldUpdate(value);
    }
  };

  const handleFieldUpdate = (updatedFields: StaticFieldDTO[]) => {
    if (validationErrors.size > 0) {
      const newErrors = new Set(validationErrors);
      let hasChanges = false;

      updatedFields.forEach((field) => {
        const fieldKey = field.id || field.name;
        if (newErrors.has(fieldKey) && validateField(field)) {
          newErrors.delete(fieldKey);
          hasChanges = true;
        }
      });

      if (hasChanges) {
        setValidationErrors(newErrors);
      }
    }

    setFieldsInfoEdited(updatedFields);
  };

  const handleCancelSubmit = () => {
    setIsConfirmIncompleteOpen(false);
    return;
  };

  const handleConfirmSubmit = () => {
    setIsConfirmIncompleteOpen(false);

    if (pendingAction === "partial") {
      handlePartialSave();
    } else if (pendingAction === "final") {
      handleSubmit();
    }
    setIsConfirmIncompleteOpen(false);
    return;
  };

  const interceptSave = (action: "partial" | "final") => {
    const fieldsValidation = validateRequiredFields();
    const result = validateNoRequiredFields();

    if (action === "final" && !fieldsValidation.isValid) {
      const fieldsValidation = validateFinalSection();
      if (!fieldsValidation.isValid) {
        const message = sections.length > 1 ? `${t("response:validation.completeSectionFields")}` : `${t("response:validation.missingFields")}`;
        addToast({
          title: t("common:Comunes.Respuestas.InformacionSistema"),
          description: message,
          color: "primary",
        });
        return;
      }
    }

    if (fieldsValidation.isValid && !result.isValid) {
      setIncompleteFields(result.invalidFields);
      setPendingAction(action);
      setIsConfirmIncompleteOpen(true);
      return;
    }

    if (action === "partial") {
      handlePartialSave();
    } else {
      handleSubmit();
    }
  };

  // COMMENT: Guardado parcial
  const handlePartialSaveModalConfirm = () => {
    setShowPartialSaveModal(false);

    setIsAuthorized(false);

    // Redirigir a la página de acceso correspondiente
    let redirectPath = "";
    if (formAssignedId) {
      redirectPath = `/form/access/assigned/${formAssignedId}`;
    } else if (formProgrammedId) {
      redirectPath = `/form/access/public/${formProgrammedId}`;
    } else {
      redirectPath = "/";
    }
    navigate(redirectPath, { replace: true });
  };

  // Función de guardado parcial simplificada - siempre redirige a página de acceso
  const handlePartialSave = async () => {
    if (!formRef.current || !isFormOpen || !isAuthorized || !isAssignedForm()) return;

    setIsSavingPartial(true);

    try {
      const participantValidation = FormHelpers.validateParticipantData(launchType, participantData, t);
      if (!participantValidation.isValid) {
        setParticipantDataErrors(participantValidation.errors);
        addToast({
          title: t("common:Comunes.Respuestas.InformacionSistema"),
          description: t("response:validation.completePersonalData"),
          color: "primary",
        });
        return;
      }

      const createResponse: CreateResponseRequest = {
        formId: schemaInfo?.id || "",
        formName: schemaInfo?.formName || "",
        tags: FormHelpers.convertTagsToDTO([]),
        fields: FormHelpers.convertFieldsToDTO(fieldsInfoEdited),
      };

      if (existingResponseId) {
        const updateRequest: ResponseUpdateRequest = {
          fields: FormHelpers.convertFieldsToDTO(fieldsInfoEdited),
          formAssignedId: formAssignedId,
        };
        await UpdateResponse(existingResponseId, updateRequest);
      } else {
        const assignedRequest: AssignedFormResponseRequest = {
          formProgrammedId: formProgrammedId || "",
          formAssignedId: formAssignedId || "",
          createResponse,
        };
        const response = await HandleResponseAssignedForm(assignedRequest);
        if (response?.data?.response?.id) {
          setExistingResponseId(response.data.response.id);
        }
      }

      // Mostrar mensaje de éxito y modal
      addToast({
        title: t("common:Comunes.Respuestas.OperacionExitosa"),
        description: t("response:success.partialResponseSaved"),
        color: "success",
      });

      setShowPartialSaveModal(true);
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || t("errors.errorSavingPartialResponse");
      addToast({
        title: t("common:Comunes.Respuestas.Error"),
        description: errorMessage,
        color: "danger",
      });
    } finally {
      setIsSavingPartial(false);
    }
  };

  // COMMENT: VERIFICAR AUTORIZACIÓN AL CARGAR EL COMPONENTE
  useEffect(() => {
    const checkAuthorization = () => {
      const navigationState = location.state as { authorized?: boolean; accessKey?: string } | null;
      if (navigationState?.authorized === true) {
        setIsAuthorized(true);
      } else {
        handleUnauthorizedAccess();
      }
    };
    checkAuthorization();
  }, [location.state, formId, formAssignedId, formProgrammedId]);

  useEffect(() => {
    return () => {
      setIsAuthorized(false);
    };
  }, []);

  // COMMENT: DETECTAR CAMBIOS DE RUTA PARA LIMPIAR AUTORIZACIÓN
  useEffect(() => {
    const currentPath = location.pathname;
    if (!currentPath.includes("/responses/")) {
      setIsAuthorized(false);
    }
  }, [location.pathname]);

  const handleUnauthorizedAccess = () => {
    setIsAuthorized(false);
    let validationPath = "";
    if (formAssignedId) {
      validationPath = `/form/access/assigned/${formAssignedId}`;
    } else if (formProgrammedId) {
      validationPath = `/form/access/public/${formProgrammedId}`;
    } else {
      navigate("/", { replace: true });
      return;
    }
    navigate(validationPath, { replace: true });
  };

  useEffect(() => {
    const progress = FormHelpers.calculateProgress(fieldsInfoEdited);
    setCompletionProgress(progress);
  }, [fieldsInfoEdited]);

  useEffect(() => {
    if (isAuthorized && FormHelpers.shouldLoadForm(formAssignedId, formProgrammedId)) {
      loadFormData();
    } else if (isAuthorized) {
      FormHelpers.handleMissingParameters(t, navigate);
    }
  }, [isAuthorized]);

  useEffect(() => {
    if (schemaInfo && isAuthorized) {
      const arrCatalogs = FormHelpers.extractCatalogIds(schemaInfo.schemaFields);
      if (arrCatalogs.length > 0) {
        getCatalog(arrCatalogs);
      }
    }
  }, [schemaInfo, launchType, isAuthorized]);

  const loadFormData = useCallback(async () => {
    if (!isAuthorized) return;

    try {
      let formResponse;
      let formData;
      let determinedLaunchType: LaunchType;
      let responseData = null;

      if (formAssignedId) {
        formResponse = await getPrivateFormProgrammed(formAssignedId);
        formData = formResponse.data.response;
        console.log("formResponse.data.response", formResponse.data.response);
        console.log("formResponse.data.response", formData.launchType);
        setLaunchTypeGlobal(formData.launchType);
        //formAssignedStatus
        determinedLaunchType = LaunchType.WithAssignments;

        try {
          const previewResponse = await getPrivateFormPreviewDTO(formAssignedId);
          const previewData = previewResponse.data.response;

          if (previewData.metadata && Array.isArray(previewData.metadata)) {
            setFormMetadata(previewData.metadata);
          }

          if (previewData.formStatus) {
            setAssignedFormStatus(previewData.formStatus);
          }

          if (previewData.responseId) {
            setExistingResponseId(previewData.responseId);
            try {
              const responseResponse = await GetEntityByIdResponse(previewData.responseId);
              responseData = responseResponse.data.response;
            } catch (error) { }
          }
        } catch (previewError) {
          setFormMetadata([]);
        }
      } else {
        formResponse = await getPublicFormProgrammed(formProgrammedId);
        formData = formResponse.data.response;
        determinedLaunchType = FormHelpers.determineLaunchType(formData, type);
        setFormMetadata([]);
      }

      setLaunchType(determinedLaunchType);

      await FormHelpers.checkFormAvailability(formData, setIsFormOpen, setFormStatus, setTimeRemaining, t);

      let convertedFields = FormHelpers.convertFormFields(formData.formFields || formData.schemaFields || []);

      if (responseData) {
        const responseFields = responseData.Fields || responseData.fields;
        if (responseFields && Array.isArray(responseFields)) {
          convertedFields = convertedFields.map((field) => {
            const responseField = responseFields.find((f: any) => f.Id === field.id || f.id === field.id);
            if (responseField) {
              const fieldValue = responseField.Value || responseField.value;
              return {
                ...field,
                value: fieldValue,
                isEdited: true,
              };
            }
            return field;
          });
        }
      }

      const schemaData: FormInfoDTO = {
        id: formData.id,
        formName: formData.formName || formData.name,
        formProgrammedId: formData.formProgrammedId,
        formProgrammedFolio: formData.formProgrammedFolio,
        schemaFields: convertedFields,
        tags: formData.tags || [],
        numberFields: formData.countSchemaFields || convertedFields.length,
        createdAt: new Date(formData.createdAt),
      };

      setSchemaInfo(schemaData);
      setFieldsInfoEdited(convertedFields);
      console.log("Datos en el unificador:", convertedFields);
    } catch (error) {
      console.error("Error loading form data:", error);
    }
  }, [formAssignedId, formProgrammedId, type, t, navigate, GetEntityByIdResponse, isAuthorized]);

  const getCatalog = async (idCatalogs: string[]) => {
    if (!isAuthorized) return;

    try {
      const promises = idCatalogs.map((catalogId) => {
        return getByIdTenantCatalog(catalogId, formProgrammedId);
      });

      const responses = await Promise.all(promises);
      const resultados = responses.map((response) => response.data.response);
      setCatalogList(resultados);
    } catch (error) {
      addToast({
        title: t("common:Comunes.Respuestas.Error"),
        description: t("catalog.errorLoadingCatalogs"),
        color: "danger",
      });
    }
  };

  const handleParticipantDataChange = (field: keyof CreateParticipantRequest, value: string) => {
    setParticipantData((prev) => ({ ...prev, [field]: value }));
    if (participantDataErrors[field]) {
      setParticipantDataErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleCancelFeedbackSubmit = () => {
    setIsConfirmModalOpen(false);
    return;
  };

  const handleConfirmFeedbackSubmit = async (feedbackKey: string) => {
    setIsConfirmModalOpen(false);
    try {
      await submitForm(feedbackKey);
    } catch (error: any) { }
  };

  const handleSubmit = async () => {
    if (!formRef.current || !isFormOpen || !isAuthorized) return;

    setValidationErrors(new Set());

    // Validar datos del participante
    const participantValidation = FormHelpers.validateParticipantData(launchType, participantData, t);
    if (!participantValidation.isValid) {
      setParticipantDataErrors(participantValidation.errors);
      addToast({
        title: t("common:Comunes.Respuestas.InformacionSistema"),
        description: t("response:validation.completePersonalData"),
        color: "primary",
      });
      return;
    }

    if (formAssignedStatus == FormStatus.Feedback) {
      setIsConfirmModalOpen(true);
      return;
    }

    try {
      await submitForm();
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || t("errors.errorSubmittingResponse");
      addToast({
        title: t("common:Comunes.Respuestas.Error"),
        description: errorMessage,
        color: "danger",
      });
    }
  };

  const submitForm = async (feedbackKey?: string) => {
    if (!isAuthorized) return;

    const createResponse: CreateResponseRequest = {
      formId: schemaInfo?.id || "",
      formName: schemaInfo?.formName || "",
      tags: FormHelpers.convertTagsToDTO([]),
      fields: FormHelpers.convertFieldsToDTO(fieldsInfoEdited),
    };

    if (FormHelpers.isAssignedForm(launchType)) {
      if (existingResponseId) {
        const updateRequest: ResponseUpdateRequest = {
          fields: FormHelpers.convertFieldsToDTO(fieldsInfoEdited),
          formAssignedId: formAssignedId,
          feedbackKey: feedbackKey,
        };
        try {
          await UpdateResponse(existingResponseId, updateRequest);
          addToast({
            title: t("common:Comunes.Respuestas.OperacionExitosa"),
            description: t("success.responseUpdated"),
            color: "success",
          });
        } catch (error: any) {
          const keyError = error.response?.data?.errors;
          setFeedbackError(keyError); // Guardar mensaje de error
          throw error;
        }
      } else {
        const assignedRequest: AssignedFormResponseRequest = {
          formProgrammedId: formProgrammedId || "",
          formAssignedId: formAssignedId || "",
          createResponse,
        };
        await HandleResponseAssignedForm(assignedRequest);
        addToast({
          title: t("common:Comunes.Respuestas.OperacionExitosa"),
          description: t("success.responseSent"),
          color: "success",
        });
      }
    } else if (FormHelpers.isOpenForm(launchType)) {
      const createParticipant: CreateParticipantRequest = {
        firstName: participantData.firstName.trim(),
        lastName: participantData.lastName.trim(),
      };

      const openRequest: OpenFormResponseRequest = {
        formProgrammedId: formProgrammedId || "",
        participant: createParticipant,
        createResponse: createResponse,
      };

      await HandleResponseOpenForm(openRequest);
      addToast({
        title: t("common:Comunes.Respuestas.OperacionExitosa"),
        description: t("success.responseSent"),
        color: "success",
      });
    } else if (FormHelpers.isAnonymousForm(launchType)) {
      const anonymousRequest: AnonymousFormResponseRequest = {
        formProgrammedId: formProgrammedId || "",
        createResponse,
      };
      await HandleResponseAnonymousForm(anonymousRequest);
      addToast({
        title: t("common:Comunes.Respuestas.OperacionExitosa"),
        description: t("success.responseSent"),
        color: "success",
      });
    }
    setIsAuthorized(false);
    // COMMENT: NAVEGAR SIN PASAR ESTADO DE AUTORIZACIÓN
    navigate("/response/success", { replace: true });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-100 dark:from-[#18191a] dark:via-[#1a1b1c] dark:to-[#1c1d1e]">
      <FormHeader schemaInfo={schemaInfo} launchType={launchType} timeRemaining={timeRemaining} isFormOpen={isFormOpen} formMetadata={formMetadata} />
      {isFormOpen && sections.length > 1 && (
        <FormStepIndicator
          className="py-4"
          sections={sections}
          currentStep={currentStep}
          onStepChange={setCurrentStep}
          onValidateSection={validateSectionRequiredFields}
          onNextStep={handleNextStep}
        />
      )}
      <div className="flex-1 pr-72 max-w-[90vw] xl:max-w-[95vw] 2xl:max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-0">
        {!isFormOpen ? (
          <div className="bg-white dark:bg-[#18191a] rounded-3xl shadow-xl border border-red-200 dark:border-red-600 p-20 text-center max-w-4xl mx-auto">
            <div className="w-24 h-24 mx-auto mb-8 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
              <svg className="w-12 h-12 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
              </svg>
            </div>
            <h3 className="text-3xl font-semibold text-red-800 dark:text-red-400 mb-6">{t("form.formNotAvailable")}</h3>
            <p className="text-red-600 dark:text-red-400 text-xl">{formStatus}</p>
          </div>
        ) : (
          <Form ref={formRef} className="space-y-4 w-full mx-auto" aria-label={`${t("form.form")}: ${schemaInfo?.formName || t("form.responseForm")}`}>
            {FormHelpers.isOpenForm(launchType) && (
              <ParticipantInformationSection participant={participantData} errors={participantDataErrors} onChange={handleParticipantDataChange} />
            )}
            {formMetadata && formMetadata.length > 0 && (
              <GenericCard sClassExtra="w-full max-w-19xl justify-center mx-auto mb-0 p-5">
                <div className="flex flex-wrap gap-4">
                  {formMetadata.map((item) => {
                    let icon = "heroicons:information-circle";
                    let iconColor = "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300";
                    let bgColor = "bg-gray-50 dark:bg-gray-950";

                    switch (item.key) {
                      case "Nombre Evaluado":
                        icon = "heroicons:user";
                        iconColor = "bg-blue-100 dark:bg-blue-800 text-blue-600 dark:text-blue-300";
                        bgColor = "bg-blue-50 dark:bg-blue-950";
                        break;
                      case "Puesto":
                        icon = "heroicons:briefcase";
                        iconColor = "bg-purple-100 dark:bg-purple-800 text-purple-600 dark:text-purple-300";
                        bgColor = "bg-purple-50 dark:bg-purple-950";
                        break;
                      case "Area":
                        icon = "heroicons:building-office";
                        iconColor = "bg-green-100 dark:bg-green-800 text-green-600 dark:text-green-300";
                        bgColor = "bg-green-50 dark:bg-green-950";
                        break;
                      case "Nivel":
                        icon = "heroicons:arrow-trending-up";
                        iconColor = "bg-yellow-100 dark:bg-yellow-800 text-yellow-600 dark:text-yellow-300";
                        bgColor = "bg-yellow-50 dark:bg-yellow-950";
                        break;
                      default:
                        icon = "heroicons:tag";
                        iconColor = "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300";
                        bgColor = "bg-slate-50 dark:bg-slate-950";
                        break;
                    }

                    return (
                      <InfoCard
                        key={item.key}
                        icon={icon}
                        iconColor={iconColor}
                        bgColor={bgColor}
                        label={item.key}
                        value={item.value}
                        sClassExtra="min-w-[200px] max-w-[500px] whitespace-normal break-words"
                      />
                    );
                  })}
                </div>
              </GenericCard>
            )}

            <GenericCard sClassExtra="w-full max-w-19xl mx-auto mb-0 p-5">
              <div className="flex items-start space-x-2 mb-1">
                <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-2xl flex items-center justify-center flex-shrink-0">
                  <svg className="w-8 h-8 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">{t("form.formQuestions")}</h3>
                  <p className="text-danger-400 text-sm leading-relaxed">{t("form.formQuestionsDesc")}</p>
                </div>
              </div>
              <div className="space-y-8">
                <RenderSequentialFields
                  catalogList={catalogList}
                  fieldsInfoEdited={fieldsInfoEdited}
                  setFieldsInfoEdited={handleFieldUpdateDispatch}
                  currentStep={currentStep}
                  onStepChange={setCurrentStep}
                  completionProgress={completionProgress}
                  onSubmit={handleSubmit}
                  validationErrors={validationErrors}
                  onValidateSection={validateSectionRequiredFields}
                  onNextStep={handleNextStep}
                  showModalAlert={formAssignedStatus === FormStatus.Feedback && launchTypeGlobal === LaunchType.AssignedWithFeedback}
                />
              </div>
            </GenericCard>
          </Form>
        )}
      </div>
      {/* Sidebar del formulario*/}
      {isFormOpen && (
        <FormSubmitSection
          isFormOpen={isFormOpen}
          completionProgress={completionProgress}
          fieldsInfoEdited={fieldsInfoEdited}
          onSubmit={() => interceptSave("final")}
          t={t}
          isAssignedForm={isAssignedForm()}
          onPartialSave={() => interceptSave("partial")}
          isSavingPartial={isSavingPartial}
          formStatus={formAssignedStatus}
        />
      )}

      {/* Modal de Guardado Parcial */}
      <GenericModal
        isOpen={showPartialSaveModal}
        onOpenChange={setShowPartialSaveModal}
        title={
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-green-500 to-green-600 rounded-xl">
              <Icon icon="heroicons:check-circle" className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-xl text-slate-800 dark:text-slate-100">{t("response:partialSave.title")}</h2>
            </div>
          </div>
        }
        body={
          <div className="space-y-4">
            <div className="relative">
              <div className="absolute inset-y-0 left-3 w-1 bg-gradient-to-b from-green-500 to-green-600 rounded-full opacity-50" />
              <div className="ml-10 space-y-4">
                <div className="text-slate-600 dark:text-slate-300">
                  <p className="mb-4 text-base leading-relaxed">{t("response:partialSave.description")}</p>
                  <div className="bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-700 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <Icon icon="heroicons:information-circle" className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-blue-800 dark:text-blue-300 leading-relaxed">{t("response:partialSave.info")}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        }
        footer={
          <div className="flex justify-end">
            <Button
              color="primary"
              variant="solid"
              onPress={() => {
                handlePartialSaveModalConfirm();
                setShowPartialSaveModal(false);
              }}
              className="font-medium"
              startContent={<Icon icon="heroicons:hand-thumb-up" className="w-4 h-4" />}
            >
              {t("common:Comunes.Acciones.Confirmar")}
            </Button>
          </div>
        }
      />

      <FeedBackModal
        isOpen={isConfirmModalOpen}
        onOpenChange={setIsConfirmModalOpen}
        title={t("response:feedback.title")}
        description={t("response:feedback.descripcion")}
        onConfirm={(feedbackKey) => handleConfirmFeedbackSubmit(feedbackKey)}
        onCancel={handleCancelFeedbackSubmit}
        confirmText={t("common:Comunes.Acciones.Confirmar")}
        cancelText={t("common:Comunes.Cancelar")}
        placeholder={""}
        error={feedbackError ?? ""}
      />
      <ConfirmActionModal
        isOpen={isConfirmIncompleteOpen}
        onOpenChange={setIsConfirmIncompleteOpen}
        title={
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl">
              <Icon icon="heroicons:exclamation-triangle" className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-xl text-slate-800 dark:text-slate-100">{t("common:Comunes.Respuestas.InformacionSistema")}</h2>
            </div>
          </div>
        }
        description={
          <div>
            <p className="mt-3 mb-2">{t("common:Comunes.ConfirmActionModal.WarningSaveFormResponse")}</p>
            <p className="mt-6">{t("common:Comunes.ConfirmActionModal.ConfirSaveFormResponseQuestion")}</p>
          </div>
        }
        onConfirm={handleConfirmSubmit}
        onCancel={handleCancelSubmit}
      />
    </div>
  );
}
