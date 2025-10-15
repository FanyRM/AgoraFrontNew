import { useFormAPI } from "@api/endpoints/form.api";
import { ChipTag } from "@components/ChipTag";
import { ConfirmActionModal } from "@components/ConfirmActionModal";
import { ExpandableFormCard } from "@components/ExpandableFormCard";
import { GenericCard } from "@components/GenericCard";
import { GenericDateTimePicker } from "@components/GenericDateTimePicker";
import { GenericSelect } from "@components/GenericSelect";
import { GenericTable } from "@components/GenericTable";
import { addToast, Button, Dropdown, DropdownItem, DropdownMenu, DropdownSection, DropdownTrigger, useDisclosure } from "@heroui/react";
import { Icon } from "@iconify/react/dist/iconify.js";
import { ReactNode, useEffect, useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { FormProgrammedCredentialsModal } from "../components/FormProgrammedCredentialsModal";
import { FormProgrammedEditModal } from "../components/FormProgrammedEditModal";
import { CreateFormProgrammedRequest, FormProgrammedDTO, NewFormProgrammedRequest } from "../types/FormInterfaces";
import { getLaunchTypeColor, getLaunchTypeTranslationKey, LaunchType } from "../types/FormTypes";
import { SelectOption } from "shared/interfaces/DatatypeInterfaces";

interface FormLaunchProps {
  formId: string;
}

export default function FormLaunch({ formId }: FormLaunchProps) {
  const navigate = useNavigate();
  const { t } = useTranslation(["form", "common"]);
  const { createFormProgrammed, getAllFormsProgrammed, deleteFormProgrammedById } = useFormAPI();

  const [formRequest, setFormData] = useState<CreateFormProgrammedRequest>(NewFormProgrammedRequest());
  const [formsProgrammed, setFormsProgrammed] = useState<FormProgrammedDTO[]>([]);
  const [formProgrammedSelected, setFormProgrammedSelected] = useState<FormProgrammedDTO>();
  const [isSchemaFormExpanded, setIsSchemaFormExpanded] = useState(false);
  const [reloadTable, setReloadTable] = useState<boolean>();

  // Estados separados para controlar las fechas
  const [launchDate, setLaunchDate] = useState<string | undefined>(undefined);
  const [closeDate, setCloseDate] = useState<string | undefined>(undefined);

  const { isOpen: isFormEditModalOpen, onOpen: openFormEditModal, onOpenChange: toggleUserFormEditModal, onClose: closeUserFormEditModal } = useDisclosure();
  const { isOpen: isAccessKeyOpen, onOpen: openAccessKeyModal, onOpenChange: toggleAccesskeyModal, onClose: closeAccessKeyModal } = useDisclosure();
  const { isOpen: isDeleteProgrammedOpen, onOpen: openDeleteProgrammed, onOpenChange: toggleDeleteProgrammed, onClose: closeDeleteProgrammed } = useDisclosure();


  const launchOptions: SelectOption[] = Object.values(LaunchType)
    .filter(value => typeof value === 'number')
    .map(value => ({
      value: value.toString(),
      label: t(getLaunchTypeTranslationKey(value as LaunchType)),
    }));

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (reloadTable) {
      fetchData();
      setReloadTable(false);
    }
  }, [reloadTable]);

  useEffect(() => {
    if (!isFormEditModalOpen && formProgrammedSelected) {
      setReloadTable(true);
    }
  }, [isFormEditModalOpen]);

  const fetchData = async () => {
    try {
      const response = await getAllFormsProgrammed(formId);
      setFormsProgrammed(response.data.response);
    } catch (error) { }
  };

  const handleClickDelete = (item: FormProgrammedDTO) => {
    setFormProgrammedSelected(item);
    openDeleteProgrammed();
  };

  const handleDeleteFormProgrammed = async () => {
    try {
      if (!formProgrammedSelected) return;
      const result = await deleteFormProgrammedById(formProgrammedSelected.id);
      if (result.status === 204) {
        setReloadTable(true);
        addToast({
          title: t("common:Comunes.Respuestas.OperacionExitosa"),
          description: t("form:FormLaunch.Toaster.ExitoEliminar"),
          color: "success",
        });
      }
    } catch (error) { }
    setFormProgrammedSelected(undefined);
    closeDeleteProgrammed();
  };

  const handleChange = (field: string, value: string | number) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleDateChange = (field: 'launchDate' | 'closeDate', value: any) => {
    if (!value) {
      // Si el valor es null/undefined, limpiar el campo
      if (field === 'launchDate') {
        setLaunchDate(undefined);
        handleChange('launchDate', '');
      } else {
        setCloseDate(undefined);
        handleChange('closeDate', '');
      }
      return;
    }
    // El valor ya viene como ISO string desde el GenericDateTimePicker
    const stringValue = typeof value === 'string' ? value : value.toString();

    if (field === 'launchDate') {
      setLaunchDate(stringValue);
      handleChange('launchDate', stringValue);
    } else {
      setCloseDate(stringValue);
      handleChange('closeDate', stringValue);
    }
  };

  const handleSave = async () => {
    try {
      formRequest.formId = formId;
      await createFormProgrammed(formRequest);

      addToast({
        title: t("common:Comunes.Respuestas.OperacionExitosa"),
        description: t("form:FormLaunch.Toaster.CampoAgregado"),
        color: "success",
      });

      setFormData(NewFormProgrammedRequest());
      // Resetear las fechas
      setLaunchDate(undefined);
      setCloseDate(undefined);
      setIsSchemaFormExpanded(false);
      setReloadTable(true);
    } catch (error) { }
  };

  // Función para navegar a asignaciones con toda la información
  const navigateToAssignments = (item: FormProgrammedDTO) => {
    navigate(`/dashboard/forms/configuration/assignments/${formId}/${item.id}`, {
      state: {
        id: item.id,
        name: item.formName,
        folio: item.folio,
        launchDate: item.launchDate,
        closeDate: item.closeDate,
        launchType: item.launchType
      },
    });
  };

  const columns = [
    { name: t("FormLaunch.folio"), uid: "folio", sortable: true },
    { name: t("FormLaunch.launchDate"), uid: "launchDate", sortable: true },
    { name: t("FormLaunch.CloseDate"), uid: "closeDate", sortable: true },
    { name: t("FormLaunch.Status"), uid: "status" },
    { name: t("FormLaunch.TypeForm"), uid: "launchType" },
    { name: t("common:Comunes.Campos.Acciones"), uid: "actions" },
  ];

  const renderCell = (item: FormProgrammedDTO, columnKey: string): ReactNode => {
    switch (columnKey) {
      case "folio":
        return (
          <div className="flex flex-col">
            <span className="font-medium">{item.folio}</span>
          </div>
        );

      case "launchDate":
        return (
          <div className="flex flex-col">
            <span className="font-medium">{new Date(item.launchDate).toLocaleDateString()}</span>
            <span className="text-sm text-gray-500">{new Date(item.launchDate).toLocaleTimeString([], { hour12: true })}</span>
          </div>
        );

      case "closeDate":
        return (
          <div className="flex flex-col">
            <span className="font-medium">{new Date(item.closeDate).toLocaleDateString()}</span>
            <span className="text-sm text-gray-500">{new Date(item.closeDate).toLocaleTimeString([], { hour12: true })}</span>
          </div>
        );

      case "status":
        const now = new Date();
        const launchDate = new Date(item.launchDate);
        const closeDate = new Date(item.closeDate);

        return (
          <>
            {now > closeDate ?
              (<ChipTag sColor={"red"}>
                <span className="w-[100px] text-center">{t("FormLaunch.LaunchStatus.Closed")}</span>
              </ChipTag>) :
              now >= launchDate ?
                (<ChipTag sColor={"blue"}>
                  <span className="w-[100px] text-center">{t("FormLaunch.LaunchStatus.InProgress")}</span>
                </ChipTag>)
                :
                (<ChipTag sColor={"yellow"}>
                  <span className="w-[100px] text-center">{t("FormLaunch.LaunchStatus.NotStarted")}</span>
                </ChipTag>)
            }
          </>
        );

      case "launchType":
        const getLaunchChip = () => {
          const color = getLaunchTypeColor(item.launchType);
          const label = t(getLaunchTypeTranslationKey(item.launchType));

          let onClick: () => void = () => { };
          switch (item.launchType) {
            case LaunchType.WithAssignments: case LaunchType.AssignedWithFeedback:
              onClick = () => navigateToAssignments(item);
              break;
            case LaunchType.Anonymous: case LaunchType.Open:
              onClick = () => {
                setFormProgrammedSelected(item);
                openAccessKeyModal();
              };
              break;
            default:

          }
          return (
            <div onClick={onClick} style={{ cursor: "pointer" }}>
              <ChipTag sColor={color}>
                <span className="w-[100px] text-center">{label}</span>
              </ChipTag>
            </div>
          );
        };
        return getLaunchChip();

      case "actions":
        const getLaunchTypeAction = () => {
          let icon = "";
          let description = "";
          let label = "";
          let onClick: () => void = () => { };
          switch (item.launchType) {
            case LaunchType.WithAssignments: case LaunchType.AssignedWithFeedback:
              icon = "fluent:form-new-28-regular";
              description = t("common:Comunes.Descripciones.Assignment");
              label = t("common:Comunes.Acciones.Assignment");
              onClick = () => navigateToAssignments(item);
              break;
            case LaunchType.Anonymous:
              icon = "feather:info";
              description = t("common:Comunes.Descripciones.VerAccesKey");
              label = t("common:Comunes.Acciones.VerAccesKey");
              onClick = () => {
                setFormProgrammedSelected(item);
                openAccessKeyModal();
              };
              break;
            case LaunchType.Open:
              icon = "feather:info";
              description = t("common:Comunes.Descripciones.VerAccesKey");
              label = t("common:Comunes.Acciones.VerAccesKey");
              onClick = () => {
                setFormProgrammedSelected(item);
                openAccessKeyModal();
              };
              break;
            default:
              icon = "mdi:alert-circle-outline";
              description = t("common:Comunes.Descripciones.SinAccion");
              label = t("common:Comunes.Acciones.SinAccion");
          }
          return (
            <DropdownItem key="launchTypeAction" startContent={<Icon icon={icon} className="w-6 h-6" />} description={description} onPress={onClick}>
              {label}
            </DropdownItem>
          );
        };
        return (
          <Dropdown>
            <DropdownTrigger>
              <Button isIconOnly variant="light" size="sm" aria-label={t("common:Comunes.Descripciones.Acciones")}>
                <Icon icon="heroicons-solid:dots-vertical" />
              </Button>
            </DropdownTrigger>
            <DropdownMenu aria-label={t("common:Comunes.Descripciones.Acciones")}>
              <DropdownSection title={t("common:Comunes.Descripciones.Acciones")}>
                {getLaunchTypeAction()}
                <DropdownItem
                  key="edit"
                  startContent={<Icon icon="solar:pen-linear" className="w-6 h-6" />}
                  description={t("common:Comunes.Descripciones.Editar")}
                  onPress={() => {
                    setFormProgrammedSelected(item);
                    openFormEditModal();
                  }}
                >
                  {t("common:Comunes.Acciones.Editar")}
                </DropdownItem>
                <DropdownItem
                  key="delete"
                  startContent={<Icon icon="solar:trash-bin-2-linear" className="w-6 h-6" />}
                  className="text-danger"
                  description={t("common:Comunes.Descripciones.Borrar")}
                  onPress={() => handleClickDelete(item)}
                >
                  {t("common:Comunes.Acciones.Borrar")}
                </DropdownItem>
              </DropdownSection>
            </DropdownMenu>
          </Dropdown>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <ExpandableFormCard
        title={t("form:FormLaunch.CreateFormLaunch")}
        expandedDescription={t("common:Comunes.CompleteInfo")}
        collapsedDescription={t("common:Comunes.ClickToExpand")}
        iconType="ScheduledForms"
        submitText={t("common:Comunes.Acciones.Agregar")}
        cancelText={t("common:Comunes.ConfirmActionModal.Cancelar")}
        onSubmit={handleSave}
        isExpanded={isSchemaFormExpanded}
        onToggleExpanded={setIsSchemaFormExpanded}
        maxHeight="500px"
      >
        <GenericCard sClassExtra="p-6 space-y-6 font-sans">
          {/* Select de tipo de encuesta */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Icon icon="fluent:form-20-regular" className="w-5 h-5 text-gray-500" />
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t("form:FormLaunch.TypeForm")}:</h2>
            </div>
            <GenericSelect
              placeholder={t("common:Comunes.ConfirmActionModal.MotivoPlaceholder")}
              options={launchOptions}
              value={launchOptions.find((opt) => opt.value === formRequest.launchType?.toString()) || null}
              onChange={(selectedOption) => {
                if (selectedOption) {
                  handleChange("launchType", Number(selectedOption.value));
                } else {
                  handleChange("launchType", 0);
                }
              }}
              isRequired={true}
              disableColorFeatures={true}
            />
          </div>
          <br></br>
          {/* Fecha inicio / fin */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col space-y-2">
              <div className="flex items-center gap-2">
                <Icon icon="fluent:calendar-ltr-20-regular" className="w-5 h-5 text-gray-500" />
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t("form:FormAssignment.launchDate")}</h2>
              </div>
              <GenericDateTimePicker
                sLabel={t("form:FormAssignment.launchDate")}
                isRequired={true}
                sValue={launchDate}
                onChange={(val) => handleDateChange('launchDate', val)}
              />
            </div>
            <div className="flex flex-col space-y-2">
              <div className="flex items-center gap-2">
                <Icon icon="fluent:calendar-clock-20-regular" className="w-5 h-5 text-gray-500" />
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t("form:FormAssignment.closeDate")}</h2>
              </div>
              <GenericDateTimePicker
                sLabel={t("form:FormAssignment.closeDate")}
                isRequired={true}
                sValue={closeDate}
                onChange={(val) => handleDateChange('closeDate', val)}
              />
            </div>
          </div>
        </GenericCard>
      </ExpandableFormCard>
      {/* Card de Tabla */}
      <GenericCard sClassExtra="p-6">
        <GenericTable
          topContentExtras={<div className="flex items-center justify-between mb-4"></div>}
          data={formsProgrammed}
          columns={columns}
          initialVisibleColumns={["folio", "launchDate", "closeDate", "launchType", "status", "actions"]}
          renderCell={renderCell}
          searchField="name"
          defaultRowsPerPage={10}
          defaultSortColumn="name"
          defaultSortDirection="ascending"
        />
      </GenericCard>
      {/* Modal para obtener las credenciales del formulario programado */}
      {formProgrammedSelected && isAccessKeyOpen && (
        <FormProgrammedCredentialsModal
          isOpen={isAccessKeyOpen}
          onOpenChange={toggleAccesskeyModal}
          onCloseChange={closeAccessKeyModal}
          formProgrammedId={formProgrammedSelected!.id}
        />
      )}
      {/* Modal de edicion del lanzamiento del formulario */}
      {formProgrammedSelected && isFormEditModalOpen && (
        <FormProgrammedEditModal
          isOpen={isFormEditModalOpen}
          onOpenChange={toggleUserFormEditModal}
          onCloseChange={closeUserFormEditModal}
          formProgrammed={formProgrammedSelected!}
        />
      )}
      {/* Modal de confirmacion de eliminado */}
      <ConfirmActionModal
        isOpen={isDeleteProgrammedOpen}
        onOpenChange={toggleDeleteProgrammed}
        title={
          <div className="flex items-center gap-2 text-red-500 dark:text-red-400 text-xl font-semibold">
            <Icon icon="heroicons:trash" className="w-6 h-6" />
            {t("common:Comunes.ConfirmActionModal.Eliminar")}
          </div>
        }
        description={<Trans i18nKey="common:Comunes.ConfirmActionModal.EliminarElemento" values={{ name: "" }} components={{ strong: <strong /> }} />}
        onConfirm={handleDeleteFormProgrammed}
        onCancel={closeDeleteProgrammed}
      />

    </div>
  );
}