import { useFormAPI } from "@api/endpoints/form.api";
import { useParticipantsAPI } from "@api/endpoints/participants.api";
import { ChipTag } from "@components/ChipTag";
import { ConfirmActionModal } from "@components/ConfirmActionModal";
import { ExpandableFormCard } from "@components/ExpandableFormCard";
import { GenericCard } from "@components/GenericCard";
import { GenericDatePicker } from "@components/GenericDatePicker";
import { GenericModal } from "@components/GenericModal";
import { GenericTable } from "@components/GenericTable";
import { MultiColorSelect } from "@components/MultiColorSelect";
import { PageTitle } from "@components/PageTitle";
import { addToast, Button, CalendarDate, Dropdown, DropdownItem, DropdownMenu, DropdownSection, DropdownTrigger, useDisclosure } from "@heroui/react";
import { Icon } from "@iconify/react/dist/iconify.js";
import { DashboardBreadcumbs } from "@layout/DashboardBreadcumbs";
import { FormStatus } from "@modules/responses/types/ResponseTypes";
import { ReactNode, useEffect, useMemo, useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import { useParams, useLocation } from "react-router-dom";
import { ColorVariant } from "shared/interfaces/ColorInterfaces";
import { SelectOption } from "shared/interfaces/DatatypeInterfaces";
import { SystemViews } from "SystemViews";
import { UpdateFormAssignedRequest } from "../types/FormInterfaces";
import { FormAssignedDTO, getLaunchTypeTranslationKey } from "../types/FormTypes";
import { FormAssignedCredentialsModal } from "../components/FormAssignedCredentialsModal";
import InfoCard from "@components/InfoCard";

interface LocationState {
  id: string;
  name: string;
  folio?: string;
  launchDate?: string;
  closeDate?: string;
  launchType?: number;
}

export function FormAssignments() {
  const { t } = useTranslation(["form", "common"]);
  const { formId, formProgrammedId } = useParams<{ formId: string; formProgrammedId: string }>();
  const location = useLocation();
  const state = location.state as LocationState;
  const { getAllParticipants } = useParticipantsAPI();
  const { createFormAssigned, getFormAssigments, deleteFormAssigned, updateFormAssigned } = useFormAPI();
  const [formsAssigned, setFormsAssigned] = useState<FormAssignedDTO[]>([]);
  const [selectedFormAssigned, setSelectedFormAssigned] = useState<FormAssignedDTO>();
  const [participants, setParticipants] = useState<any[]>([]);
  const [participantsSelected, setParticipantsSelected] = useState<SelectOption[] | null>(null);
  const [selectedParticipant, setSelectedParticipant] = useState<SelectOption>({ value: "", label: "" });
  const [reloadTable, setReloadTable] = useState<boolean>();
  const [isExpanded, setIsExpanded] = useState(false);
  const [programmedLaunchDate] = useState<string | undefined>(state?.launchDate);
  const [programmedCloseDate] = useState<string | undefined>(state?.closeDate);
  const { isOpen: isAccessKeyOpen, onOpen: openAccessKeyModal, onOpenChange: toggleAccesskeyModal, onClose: closeAccessKeyModal } = useDisclosure();
  const { isOpen: isEditDateModalOpen, onOpen: openEditDateModal, onOpenChange: toggleEditDateModal, onClose: closeEditDateModal } = useDisclosure();
  const { isOpen: idDeleteModalOpen, onOpen: openDeleteModal, onOpenChange: toggleDeleteModal, onClose: closeDeleteModal } = useDisclosure();
  const iExpired = programmedLaunchDate && new Date(programmedLaunchDate) < new Date() && programmedCloseDate && new Date(programmedCloseDate) < new Date();

  useEffect(() => {
    fetchData();
    fetchParticipants();
  }, []);

  useEffect(() => {
    if (reloadTable) {
      fetchData();
      setReloadTable(false);
    }
  }, [reloadTable]);

  const fetchData = async () => {
    try {
      const resp = await getFormAssigments(formProgrammedId!);
      setFormsAssigned(resp.data.response);
    } catch (error) {}
  };

  const fetchParticipants = async () => {
    try {
      const response = await getAllParticipants();
      setParticipants(response.data.response);
    } catch (error) {}
  };

  const statusColorMap: Record<FormStatus, ColorVariant> = {
    [FormStatus.Assigned]: "red",
    [FormStatus.Open]: "orange",
    [FormStatus.InProgress]: "yellow",
    [FormStatus.Completed]: "green",
    [FormStatus.CompletedOutOfTime]: "rose",
    [FormStatus.Feedback]: "blue",
  };

  const participantsFiltered = useMemo(() => {
    const assignedIds = formsAssigned.map((f: any) => f.participantId);
    return participants
      .filter((p: any) => !assignedIds.includes(p.id))
      .map((p: any) => ({
        value: p.id,
        label: `${p.firstName} ${p.lastName}`,
        color: "purple",
      }));
  }, [participants, formsAssigned]);

  const handleSubmitAssignParticipant = async () => {
    if (!participantsSelected || participantsSelected.length === 0) {
      addToast({
        title: t("common:Comunes.Respuestas.OperacionFallida"),
        description: t("form:FormAssignment.Toaster.NoParticipantes"),
        color: "danger",
      });
      return;
    }

    try {
      const requestResults = await Promise.all(
        participantsSelected.map(async (participant) => {
          const payload = {
            FormProgrammedId: formProgrammedId!,
            ParticipantId: participant.value,
          };
          const response = await createFormAssigned(payload);
          return response.status;
        }),
      );

      const successCodes = [201, 204];
      if (requestResults.every((code) => successCodes.includes(code))) {
        addToast({
          title: t("common:Comunes.Respuestas.OperacionExitosa"),
          description: t("form:FormAssignment.Toaster.ParticipanteAsignado"),
          color: "success",
        });
      } else {
        addToast({
          title: t("common:Comunes.Respuestas.OperacionFallida"),
          description: t("form:FormAssignment.Toaster.ErrorOperacion"),
          color: "danger",
        });
      }
    } catch (error) {}

    setParticipantsSelected(null);
    setIsExpanded(true);
    setReloadTable(true);
  };

  const handleDeleteFormAssigned = async (id: string) => {
    try {
      const response = await deleteFormAssigned(id);
      if (response.status === 200 || response.status === 204) {
        setReloadTable(true);
        addToast({
          title: t("common:Comunes.Respuestas.OperacionExitosa"),
          description: t("form:FormAssignment.Toaster.ParticipanteDesasignado"),
          color: "success",
        });
      }
    } catch (error) {
      addToast({
        title: t("common:Comunes.Respuestas.OperacionFallida"),
        description: t("form:FormAssignment.Toaster.ErrorOperacion"),
        color: "danger",
      });
    }
  };

  const handleCancel = () => {
    setParticipantsSelected(null);
    setIsExpanded(false);
  };

  const handleEditFormAssigned = (form: FormAssignedDTO) => {
    setSelectedFormAssigned(form);
    openEditDateModal();
  };

  const handleSaveFormAssigned = async (newDate: string) => {
    if (!selectedFormAssigned || !newDate) {
      console.error(t("form:FormAssignment.Errors.FormularioFechaFaltante"));
      return;
    }

    const request: UpdateFormAssignedRequest = {
      formAssignedId: selectedFormAssigned.id,
      closeDate: new Date(newDate),
    };

    try {
      const response = await updateFormAssigned(selectedFormAssigned.id, request);
      if (response.status === 204) {
        setReloadTable(true);
        addToast({
          title: t("common:Comunes.Respuestas.OperacionExitosa"),
          description: t("form:FormAssignment.Toaster.CampoEditado"),
          color: "success",
        });
      }
      closeEditDateModal();
    } catch (error) {}
  };

  const renderCell = (form: FormAssignedDTO, columnKey: string): ReactNode => {
    const cellValue = form[columnKey as keyof FormAssignedDTO];
    switch (columnKey) {
      case "participantName":
        return <span>{form.participantName ?? t("common:Comunes.NoDisponible")}</span>;
      case "formStatus":
        return <ChipTag sColor={statusColorMap[form.formStatus] ?? "default"}>{t(`form:FormStatus.${FormStatus[form.formStatus]}`)}</ChipTag>;
      case "startDate":
        return <span>{form.startDate ? new Date(form.startDate).toLocaleDateString() : t("form:FormAssignment.FormularioNoAbierto")}</span>;
      case "lastModifiedDate":
        return <span>{form.lastModifiedDate ? new Date(form.lastModifiedDate).toLocaleDateString() : t("form:FormAssignment.FormularioNoAbierto")}</span>;
      case "actions":
        return (
          <Dropdown>
            <DropdownTrigger>
              <Button isIconOnly variant="light" size="sm" aria-label={t("common:Comunes.Descripciones.Acciones")}>
                <Icon icon="heroicons-solid:dots-vertical" />
              </Button>
            </DropdownTrigger>
            <DropdownMenu aria-label={t("common:Comunes.Descripciones.Acciones")}>
              <DropdownSection title={t("common:Comunes.Descripciones.Acciones")}>
                <DropdownItem
                  key="assiment"
                  startContent={<Icon icon="feather:info" className="w-6 h-6" />}
                  description={t("common:Comunes.Descripciones.VerAccesKey")}
                  onPress={() => {
                    setSelectedFormAssigned(form);
                    openAccessKeyModal();
                  }}
                >
                  {t("common:Comunes.Acciones.VerAccesKey")}
                </DropdownItem>
                <DropdownItem
                  key="edit"
                  startContent={<Icon icon="solar:pen-linear" className="w-6 h-6" />}
                  description={t("common:Comunes.Descripciones.Editar")}
                  onPress={() => {
                    handleEditFormAssigned(form);
                  }}
                >
                  {t("common:Comunes.Acciones.Editar")}
                </DropdownItem>
                <DropdownItem
                  key="delete"
                  startContent={<Icon icon="solar:trash-bin-2-linear" className="w-6 h-6" />}
                  className="text-danger"
                  description={t("common:Comunes.Descripciones.RemoverAsignacion")}
                  onPress={() => {
                    setSelectedParticipant({ value: form.id, label: form.participantName });
                    openDeleteModal();
                  }}
                >
                  {t("common:Comunes.Acciones.RemoverAsignacion")}
                </DropdownItem>
              </DropdownSection>
            </DropdownMenu>
          </Dropdown>
        );
      default:
        return cellValue as ReactNode;
    }
  };

  // Columnas
  const columns = [
    { name: t("form:FormAssignment.Table.Participante"), uid: "participantName" },
    { name: t("form:FormAssignment.Table.Estado"), uid: "formStatus" },
    { name: t("form:FormAssignment.Table.Inicio"), uid: "startDate" },
    { name: t("form:FormAssignment.Table.UltimaModificacion"), uid: "lastModifiedDate" },
    { name: t("form:FormAssignment.Table.Acciones"), uid: "actions" },
  ];

  return (
    <div className="space-y-4 sm:space-y-6">
      <>
        <PageTitle view={SystemViews.AssimentGeneral} />
        <DashboardBreadcumbs
          routes={[SystemViews.Dashboard, SystemViews.FormList, SystemViews.FormConfiguration, SystemViews.AssimentGeneral]}
          params={[{ route: SystemViews.FormConfiguration, param: formId! }]}
        />
        <GenericCard>
          {/* Encabezado de la tarjeta */}
          <div className="flex items-center gap-4 mb-4">
            <div className="bg-blue-500 dark:bg-blue-900 p-3 rounded-xl">
              <Icon icon="heroicons:user-group" className="w-6 h-6 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{t("form:FormEdit.Asignaciones")}</h2>
          </div>

          {/* Contenedor de las tarjetas de información refactorizadas */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 px-7">
            {/* Nombre del esquema */}
            <InfoCard
              icon="heroicons:document-text"
              iconColor="bg-blue-100 dark:bg-blue-800 text-blue-600 dark:text-blue-300"
              bgColor="bg-blue-50 dark:bg-blue-950"
              label={t("form:FormList.FormName")}
              value={state?.name || t("common:Comunes.NoDisponible")}
            />

            {/* Folio de lanzamiento */}
            <InfoCard
              icon="heroicons:tag"
              iconColor="bg-blue-100 dark:bg-blue-800 text-blue-600 dark:text-blue-300"
              bgColor="bg-blue-50 dark:bg-blue-950"
              label={t("form:FormEdit.Lanzamiento")}
              value={state?.folio || t("common:Comunes.NoDisponible")}
            />

            {/* Tipo de Lanzamiento */}
            <InfoCard
              icon="heroicons:rocket-launch"
              iconColor="bg-blue-100 dark:bg-blue-800 text-blue-600 dark:text-blue-300"
              bgColor="bg-blue-50 dark:bg-blue-950"
              label={t("form:FormLaunch.TypeForm")}
              value={state?.launchType !== undefined ? t(getLaunchTypeTranslationKey(state.launchType)) : t("common:Comunes.NoDisponible")}
            />
          </div>

          {/* Separador */}
          <div className="flex items-center gap-3 mb-6">
            <div className="h-px bg-gradient-to-r from-transparent via-slate-300 dark:via-slate-600 to-transparent flex-1" />
            <div className="h-px bg-gradient-to-r from-transparent via-slate-300 dark:via-slate-600 to-transparent flex-1" />
          </div>

          {/* Contenedor de las tarjetas de fechas refactorizadas */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-1 px-7">
            {/* Fecha de inicio */}
            <InfoCard
              icon="fluent:calendar-ltr-20-regular"
              iconColor="bg-green-100 dark:bg-green-800 text-green-600 dark:text-green-300"
              bgColor="bg-green-50 dark:bg-green-950"
              label={t("form:FormValidateAccessPublic.FormInfo.FechaInicio")}
              value={
                programmedLaunchDate
                  ? `${new Date(programmedLaunchDate).toLocaleDateString()} ${new Date(programmedLaunchDate).toLocaleTimeString([], { hour12: true })}`
                  : t("form:FormAssignment.NoDate")
              }
            />

            {/* Fecha de cierre */}
            <InfoCard
              icon="fluent:calendar-clock-20-regular"
              iconColor="bg-rose-100 dark:bg-rose-800 text-fuchsia-600 dark:text-fuchsia-300"
              bgColor="bg-rose-50 dark:bg-rose-950"
              label={t("form:FormValidateAccessPublic.FormInfo.FechaCierre")}
              value={
                programmedCloseDate
                  ? `${new Date(programmedCloseDate).toLocaleDateString()} ${new Date(programmedCloseDate).toLocaleTimeString([], { hour12: true })}`
                  : t("form:FormAssignment.NoDate")
              }
            />
          </div>

          {/* Alerta de caducidad */}
          {iExpired && (
            <div className="mt-6 rounded-lg bg-red-100 dark:bg-red-900/40 border border-red-300 dark:border-red-800 text-red-800 dark:text-red-200 px-5 py-4 flex items-center gap-3">
              <Icon icon="heroicons:exclamation-triangle" className="w-6 h-6" />
              <span className="text-base font-semibold">{t("form:FormAssignment.FormExpired")}</span>
            </div>
          )}
        </GenericCard>

        <ExpandableFormCard
          title={t("form:FormAssignment.AddNewParticipant")}
          expandedDescription={t("common:Comunes.CompleteInfo")}
          collapsedDescription={t("common:Comunes.ClickToExpand")}
          iconType="AssignedForms"
          submitText={t("common:Comunes.Acciones.Agregar")}
          cancelText={t("common:Comunes.ConfirmActionModal.Cancelar")}
          onSubmit={handleSubmitAssignParticipant}
          onCancel={handleCancel}
          isSubmitDisabled={!participantsSelected || participantsSelected.length === 0}
          isExpanded={isExpanded}
          onToggleExpanded={() => setIsExpanded(!isExpanded)}
          maxHeight="500px"
        >
          <MultiColorSelect
            value={participantsSelected}
            onChange={setParticipantsSelected}
            options={participantsFiltered}
            placeholder={t("form:FormAssignment.SelectAssiment")}
            showError
          />
        </ExpandableFormCard>

        <GenericCard>
          <GenericTable
            data={formsAssigned}
            columns={columns}
            initialVisibleColumns={["participantName", "formStatus", "startDate", "lastModifiedDate", "closeDate", "actions"]}
            searchField="participantName"
            defaultRowsPerPage={10}
            defaultSortColumn="participantName"
            defaultSortDirection="ascending"
            renderCell={renderCell}
          />
        </GenericCard>

        {/* Modal para editar fecha fin */}
        <GenericModal
          isOpen={isEditDateModalOpen}
          onOpenChange={toggleEditDateModal}
          title={t("form:FormAssignment.EditDateModal.Title")}
          body={
            <GenericDatePicker
              sLabel={t("form:FormAssignment.closeDate")}
              isRequired
              sValue={selectedFormAssigned?.closeDate ? new Date(selectedFormAssigned.closeDate).toISOString().split("T")[0] : undefined}
              onChange={(val: CalendarDate) => {
                if (selectedFormAssigned && val) {
                  handleSaveFormAssigned(val.toString());
                }
              }}
            />
          }
          footer={
            <div className="flex justify-end gap-2">
              <button onClick={closeEditDateModal}>{t("common:Comunes.ConfirmActionModal.Cancelar")}</button>
            </div>
          }
        />

        {/* Modal para ver las credenciales del formulario asignado */}
        <FormAssignedCredentialsModal
          isOpen={isAccessKeyOpen}
          onOpenChange={toggleAccesskeyModal}
          onCloseChange={closeAccessKeyModal}
          data={{ formAssignedId: selectedFormAssigned?.id ?? "" }}
        />

        {/* Modal para confirmar desasignacion de participante */}
        <ConfirmActionModal
          isOpen={idDeleteModalOpen}
          onOpenChange={toggleDeleteModal}
          title={
            <div className="flex items-center gap-2 text-red-500 dark:text-red-400 text-xl font-semibold">
              <Icon icon="heroicons:trash" className="w-6 h-6" />
              {t("common:Comunes.ConfirmActionModal.Eliminar")}
            </div>
          }
          description={<Trans i18nKey="common:Comunes.ConfirmActionModal.DesasignarElemento" values={{ name: selectedParticipant.label }} components={{ strong: <strong /> }} />}
          onConfirm={() => {
            if (selectedParticipant.value) handleDeleteFormAssigned(selectedParticipant.value);
          }}
          onCancel={() => {
            setSelectedParticipant({ value: "", label: "" });
            closeDeleteModal();
          }}
          confirmText={t("common:Comunes.ConfirmActionModal.Confirmar")}
          cancelText={t("common:Comunes.ConfirmActionModal.Cancelar")}
        />
      </>
    </div>
  );
}
