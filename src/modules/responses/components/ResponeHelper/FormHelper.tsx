import { addToast } from "@heroui/react";
import { LaunchType, TagDTO } from "@modules/forms/types/FormTypes";
import { CreateParticipantRequest } from "@modules/participants/types/ParticipantTypes";
import { FieldDTO, ResponseTagsDTO } from "@modules/responses/types/ResponseTypes";
import { FieldTypeEnum, StaticFieldDTO } from "shared/interfaces/CustomFieldInterfaces";
import { SelectOption } from "shared/interfaces/DatatypeInterfaces";

interface ValidationResult {
  isValid: boolean;
  errors?: any;
  missingFields?: string;
}

export class FormHelpers {
  // ============ VALIDACIONES ============
  static shouldLoadForm(formAssignedId: string, formProgrammedId: string): boolean {
    return !!(formAssignedId || formProgrammedId);
  }

  static validateParticipantData(
    launchType: LaunchType | null,
    participantData: CreateParticipantRequest,
    t: any
  ): ValidationResult {
    if (launchType !== LaunchType.Open) {
      return { isValid: true };
    }

    const errors: { firstName?: string; lastName?: string } = {};

    if (!participantData.firstName?.trim()) {
      errors.firstName = t("validation.nameRequired");
    }
    if (!participantData.lastName?.trim()) {
      errors.lastName = t("validation.lastNameRequired");
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  }

  static validateRequiredFields(fieldsInfoEdited: StaticFieldDTO[], t: any): ValidationResult {
    if (fieldsInfoEdited.length === 0) {
      return { isValid: false, missingFields: t("validation.noFieldsInForm") };
    }

    const missingFields = fieldsInfoEdited.filter((field: StaticFieldDTO) => {
      if (!field.isRequired) return false;

      if (field.type === FieldTypeEnum.Boolean) {
        return !field.isEdited;
      }

      return (field.value == null || field.value === "" || field.value.trim() === "") && field.type !== FieldTypeEnum.Float;
    });

    if (missingFields.length > 0) {
      const missingFieldNames = missingFields.map((field) => field.name).join(", ");
      return { isValid: false, missingFields: missingFieldNames };
    }

    return { isValid: true };
  }

  // ============ UTILIDADES DE TIPO ============
  static isOpenForm(launchType: LaunchType | null): boolean {
    return launchType === LaunchType.Open;
  }

  static isAssignedForm(launchType: LaunchType | null): boolean {
    return launchType === LaunchType.WithAssignments;
  }

  static isAnonymousForm(launchType: LaunchType | null): boolean {
    return launchType === LaunchType.Anonymous;
  }

  static determineLaunchType(formData: any, type: string): LaunchType {
    const backendLaunchType = formData.launchType || formData.LaunchType || formData.formType;
    const numericLaunchType = typeof backendLaunchType === "string" ? parseInt(backendLaunchType) : backendLaunchType;
    if (numericLaunchType && Object.values(LaunchType).includes(numericLaunchType)) {
      return numericLaunchType as LaunchType;
    }
    return type === "anonymous" ? LaunchType.Anonymous : LaunchType.Open;
  }

  // ============ PROCESAMIENTO DE DATOS ============
  static getCompletedFieldsCount(fieldsInfoEdited: StaticFieldDTO[]): number {
    if (fieldsInfoEdited.length === 0) return 0;

    return fieldsInfoEdited.filter((field) => {
      if (!field.isEdited && !field.isRequired) {
        return false;
      }
      const value = field.value;

      switch (field.type) {
        case FieldTypeEnum.String:
          return value != null && value.toString().trim() !== "";

        case FieldTypeEnum.Integer:
        case FieldTypeEnum.Float:
          return value != null && value.toString().trim() !== "" && value !== "0";

        case FieldTypeEnum.Boolean:
          return field.isEdited === true;

        case FieldTypeEnum.Date:
        case FieldTypeEnum.Datetime:
          return value != null && value.toString().trim() !== "";

        case FieldTypeEnum.CustomCatalog:
          return value != null && value.toString().trim() !== "";

        case FieldTypeEnum.Image:
        case FieldTypeEnum.Archive:
          return value != null && value.toString().trim() !== "";

        default:
          return value != null && value.toString().trim() !== "";
      }
    }).length;
  }

  static calculateProgress(fieldsInfoEdited: StaticFieldDTO[]): number {
    if (fieldsInfoEdited.length === 0) return 0;

    const completedFields = fieldsInfoEdited.filter((field) => {
      if (!field.isEdited && !field.isRequired) {
        return false;
      }
      const value = field.value;

      switch (field.type) {
        case FieldTypeEnum.String:
          return value != null && value.toString().trim() !== "";

        case FieldTypeEnum.Integer:
        case FieldTypeEnum.Float:
          return value != null && value.toString().trim() !== "" && value !== "0";

        case FieldTypeEnum.Boolean:
          return field.isEdited === true;

        case FieldTypeEnum.Date:
        case FieldTypeEnum.Datetime:
          return value != null && value.toString().trim() !== "";

        case FieldTypeEnum.CustomCatalog:
          return value != null && value.toString().trim() !== "";

        case FieldTypeEnum.Image:
        case FieldTypeEnum.Archive:
          return value != null && value.toString().trim() !== "";

        default:
          return value != null && value.toString().trim() !== "";
      }
    }).length;

    const totalFields = fieldsInfoEdited.length;
    const progress = totalFields > 0 ? (completedFields / totalFields) * 100 : 0;

    return Math.min(Math.round(progress), 100);
  }

  static convertFormFields(fields: any[]): StaticFieldDTO[] {
    return fields.map((field: any) => ({
      id: field.id || field._id || "",
      name: field.name || "",
      type: field.type !== undefined ? field.type : field.field_type !== undefined ? field.field_type : FieldTypeEnum.String,
      catalogId: field.catalogId || field.catalog_id || "",
      section: field.section || "General",
      subSection: field.subSection,
      order: field.order || 0,
      isRequired: field.isRequired || field.is_required || false,
      isActive: field.isActive !== undefined ? field.isActive : field.is_active !== undefined ? field.is_active : true,
      value: this.getInitialValue(field.type !== undefined ? field.type : field.field_type !== undefined ? field.field_type : FieldTypeEnum.String),
      isEdited: false,
      placeholder: field.placeholder || "",
      description: field.description || "",
      options: field.options || [],
      minValue: field.minValue || field.min_value || null,
      maxValue: field.maxValue || field.max_value || null,
      format: field.format || null,
      allowMultiple: field.allowMultiple || field.allow_multiple || false,
      maxFileSize: field.maxFileSize || field.max_file_size || null,
      allowedExtensions: field.allowedExtensions || field.allowed_extensions || [],
      isMultiple: field.isMultiple || field.is_multiple || false,
      fieldVariation: field.fieldVariation,
      staticValue: field.staticValue || null,
    }));
  }

  private static getInitialValue(fieldType: FieldTypeEnum): string {
    switch (fieldType) {
      case FieldTypeEnum.String:
        return "";
      case FieldTypeEnum.Integer:
        return "0";
      case FieldTypeEnum.Float:
        return "0";
      case FieldTypeEnum.Boolean:
        return "";
      case FieldTypeEnum.Date:
      case FieldTypeEnum.Datetime:
        return "";
      case FieldTypeEnum.CustomCatalog:
        return "";
      case FieldTypeEnum.Image:
      case FieldTypeEnum.Archive:
        return "";
      default:
        return "";
    }
  }

  static extractCatalogIds(schemaFields: StaticFieldDTO[]): string[] {
    return Array.from(new Set(schemaFields.filter((schema) => schema.catalogId != null && schema.catalogId !== "").map((schemaField) => schemaField.catalogId as string)));
  }

  static mapTagsToOptions(tags: TagDTO[]): SelectOption[] {
    return (
      tags?.map((tag) => ({
        value: tag.id,
        label: tag.name,
        color: tag.color,
        subcategory: tag.subcategory,
      })) || []
    );
  }

  static shouldIncludeField(field: StaticFieldDTO): boolean {
    if (field.type === FieldTypeEnum.Boolean) {
      return field.isEdited === true;
    }

    if (!field.isEdited) return false;

    const isValueEmpty = field.value == null || field.value === "" || field.value.trim() === "";

    if (field.isRequired && isValueEmpty) return true;
    if (!field.isRequired && isValueEmpty) return false;

    return true;
  }

  // ============ CONVERSIÓN DE DATOS PARA BACKEND ============
  static convertTagsToDTO(tags: TagDTO[]): ResponseTagsDTO[] {
    return tags.map((tag) => ({
      id: tag.id,
      name: tag.name,
      color: tag.color,
      subcategory: tag.subcategory || "",
    }));
  }

  static convertFieldsToDTO(fields: StaticFieldDTO[]): FieldDTO[] {
    return fields
      .filter((field) => this.shouldIncludeField(field))
      .map((field) => ({
        id: field.id,
        name: field.name,
        value: field.value || "",
        catalogId: field.catalogId || undefined,
        section: field.section,
        subSection: field.subSection,
        order: field.order,
        type: field.type,
        isRequired: field.isRequired,
        isActive: field.isActive,
        fieldVariation: field.fieldVariation,
        staticValue: field.staticValue
      }));
  }

  // ============ VALIDACIÓN DE DISPONIBILIDAD ============
  static async checkFormAvailability(
    formData: any,
    setIsFormOpen: (value: boolean) => void,
    setFormStatus: (status: string) => void,
    setTimeRemaining: (time: string) => void,
    t: any,
  ): Promise<void> {
    const currentDate = new Date();
    if (formData.launchDate && formData.closeDate) {
      const launchDate = new Date(formData.launchDate);
      const closeDate = new Date(formData.closeDate);
      if (currentDate < launchDate) {
        setIsFormOpen(false);
        setFormStatus(t("form.notYetOpen"));
        return;
      }
      if (currentDate > closeDate) {
        setIsFormOpen(false);
        setFormStatus(t("form.closed"));
        return;
      }
      const timeDiff = closeDate.getTime() - currentDate.getTime();
      const daysRemaining = Math.ceil(timeDiff / (1000 * 3600 * 24));
      setTimeRemaining(`${daysRemaining} ${t("form.daysRemaining")}`);
    }
  }

  // ============ MANEJO DE ERRORES ============
  static handleMissingParameters(t: any, navigate: any): void {
    const errorMessage = `${t("errors.missingParameters")} - ${t("errors.requiresFormIds")}`;
    addToast({
      title: t("common:Comunes.Respuestas.Error"),
      description: errorMessage,
      color: "danger",
    });
    navigate("/dashboard/responses");
  }

  // ============ UI HELPERS ============
  static getFormTypeTitle(launchType: LaunchType | null, t: any): string {
    switch (launchType) {
      case LaunchType.WithAssignments:
        return t("form.assignedForm");
      case LaunchType.Open:
        return t("form.publicForm");
      case LaunchType.Anonymous:
        return t("form.anonymousForm");
      default:
        return t("form.form");
    }
  }

  static getChipColor(launchType: LaunchType | null): "primary" | "success" | "warning" | "default" {
    switch (launchType) {
      case LaunchType.WithAssignments:
        return "primary";
      case LaunchType.Open:
        return "success";
      case LaunchType.Anonymous:
        return "warning";
      default:
        return "default";
    }
  }

  static getChipText(launchType: LaunchType | null, t: any): string {
    switch (launchType) {
      case LaunchType.WithAssignments:
        return t("form.labels.assigned");
      case LaunchType.Open:
        return t("form.labels.public");
      case LaunchType.Anonymous:
        return t("form.labels.anonymous");
      default:
        return t("form.labels.unknown");
    }
  }
}

export const validateField = (field: StaticFieldDTO): boolean => {
  const value = field.value;

  switch (field.type) {
    case FieldTypeEnum.String:
      return value != null && value.toString().trim() !== "";
    case FieldTypeEnum.Integer:
    case FieldTypeEnum.Float:
      return value != null && value.toString().trim() !== "" && !isNaN(Number(value));
    case FieldTypeEnum.Boolean:
      return value != null;
    case FieldTypeEnum.Date:
    case FieldTypeEnum.Datetime:
      return value != null && value.toString().trim() !== "";
    case FieldTypeEnum.CustomCatalog:
      return value != null && value.toString().trim() !== "";
    case FieldTypeEnum.Archive:
    case FieldTypeEnum.Image:
      if (!value) return false;
      try {
        const parsedValue = JSON.parse(value.toString());
        return Array.isArray(parsedValue) && parsedValue.length > 0;
      } catch (error) {
        const stringValue = value.toString().trim();
        return stringValue !== "";
      }
    default:
      return value != null && value.toString().trim() !== "";
  }
};
