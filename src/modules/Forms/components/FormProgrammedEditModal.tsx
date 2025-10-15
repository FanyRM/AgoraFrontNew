import { useFormAPI } from "@api/endpoints/form.api";
import { GenericContentModal } from "@components/GenericModalNew";
import { SectionDivider } from "@components/SectionDivider";
import { Button, Input } from "@heroui/react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { FormProgrammedDTO, UpdateFormProgrammedRequest } from "../types/FormInterfaces";
import { GenericDateTimePicker } from "@components/GenericDateTimePicker";

interface Props {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onCloseChange: () => void;
  formProgrammed: FormProgrammedDTO;
}

export function FormProgrammedEditModal({ 
  isOpen, 
  onOpenChange, 
  onCloseChange, 
  formProgrammed 
}: Props) {
  const { t } = useTranslation(["form", "common"]);
  const { updateFormProgrammed } = useFormAPI();
  const [name, setName] = useState("");
  const [launchDate, setLaunchDate] = useState<string>("");
  const [closeDate, setCloseDate] = useState<string>("");

  // Obtener zona horaria del usuario
  const userTimeZone = getUserTimeZone();

  useEffect(() => {
    if (isOpen && formProgrammed) {
      setName(formProgrammed.formName);

      // Convertir fechas a zona horaria local del usuario
      const launchDateLocal = convertToLocalDateTimeString(formProgrammed.launchDate);
      const closeDateLocal = convertToLocalDateTimeString(formProgrammed.closeDate);

      setLaunchDate(launchDateLocal);
      setCloseDate(closeDateLocal);
    }
  }, [isOpen, formProgrammed]);

  const handleSave = async () => {
    if (!formProgrammed || !launchDate || !closeDate) return;
    
    try {
      const launchDateISO = convertLocalToISO(launchDate);
      const closeDateISO = convertLocalToISO(closeDate);

      const updateRequest: UpdateFormProgrammedRequest = {
        formProgrammedId: formProgrammed.id,
        launchDate: launchDateISO,
        closeDate: closeDateISO,
      };
      
      await updateFormProgrammed(formProgrammed.id, updateRequest);
      onCloseChange();
    } catch (error) {
      console.error("Error updating form:", error);
    }
  };

  const handleCancel = () => {
    if (formProgrammed) {
      setName(formProgrammed.formName);
      const launchDateLocal = convertToLocalDateTimeString(formProgrammed.launchDate);
      const closeDateLocal = convertToLocalDateTimeString(formProgrammed.closeDate);
      setLaunchDate(launchDateLocal);
      setCloseDate(closeDateLocal);
    }
    onCloseChange();
  };

  return (
    <GenericContentModal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      onCloseChange={handleCancel}
      title={t("form:FormAssignment.EditDates")}
      icon="solar:pen-linear"
      customFooter={
        <div className="flex justify-end gap-2">
          <Button variant="light" color="danger" onClick={handleCancel}>
            {t("common:Comunes.Cancelar")}
          </Button>
          <Button color="primary" onClick={handleSave}>
            {t("common:Comunes.Acciones.Guardar")}
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        {/* Sección nombre de la encuesta */}
        <SectionDivider 
          icon="solar:document-linear" 
          text={t("form:FormAssignment.NombreEncuesta")} 
        />
        <div>
          <Input 
            value={name} 
            onChange={(e) => setName(e.target.value)} 
            placeholder={t("form:FormAssignment.surveyNamePlaceholder")} 
          />
        </div>
        
        {/* Sección fechas */}
        <SectionDivider 
          icon="solar:calendar-linear" 
          text={t("form:FormAssignment.periodoDisponibilidad")} 
        />
        <div className="flex flex-col md:flex-row gap-4">
          <GenericDateTimePicker 
            key={`launch-${launchDate}`}
            sLabel={t("form:FormAssignment.launchDate")}
            isRequired={true}
            sValue={launchDate}
            timeZone={userTimeZone}
            onChange={(val) => setLaunchDate(val?.toString() || "")}
          />
          <GenericDateTimePicker 
            key={`close-${closeDate}`}
            sLabel={t("form:FormAssignment.closeDate")}
            isRequired={true}
            sValue={closeDate}
            timeZone={userTimeZone}
            onChange={(val) => setCloseDate(val?.toString() || "")}
          />
        </div>
      </div>
    </GenericContentModal>
  );
}

// Funciones utilitarias para manejo de zonas horarias
function getUserTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    return "UTC";
  }
}

function convertToLocalDateTimeString(dateInput: string | Date): string {
  try {
    const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
    if (isNaN(date.getTime())) return "";

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  } catch (error) {
    console.error("Error converting to local datetime string:", error);
    return "";
  }
}

function convertLocalToISO(localDateTimeString: string): string {
  try {
    const date = new Date(localDateTimeString);
    return date.toISOString();
  } catch (error) {
    console.error("Error converting local to ISO:", error);
    return localDateTimeString;
  }
}
