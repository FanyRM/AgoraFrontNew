import { useParticipantsAPI } from "@api/endpoints/participants.api";
import { useTenantTagsAPI } from "@api/endpoints/tenantTags.api";
import { ActionButton } from "@components/ActionButton";
import { ChipTag } from "@components/ChipTag";
import { ConfirmActionModal } from "@components/ConfirmActionModal";
import { ExpandableFormCard } from "@components/ExpandableFormCard";
import { GenericCard } from "@components/GenericCard";
import { GenericModal } from "@components/GenericModal";
import { GenericTable } from "@components/GenericTable";
import { MultiColorSelect } from "@components/MultiColorSelect";
import { PageTitle } from "@components/PageTitle";
import { TextButton } from "@components/TextButton";
import { addToast, Input, useDisclosure } from "@heroui/react";
import { Icon } from "@iconify/react/dist/iconify.js";
import { DashboardBreadcumbs } from "@layout/DashboardBreadcumbs";
import { TagDTO } from "@modules/forms/types/FormTypes";
import { TagCategories } from "@modules/tenants/types/TenantTypes";
import { ReactNode, useEffect, useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import { ColorVariant } from "shared/interfaces/ColorInterfaces";
import { SelectOption } from "shared/interfaces/DatatypeInterfaces";
import { SystemViews } from "SystemViews";
import { CreateParticipantRequest, NewCreateParticipantRequest, NewParticipant, ParticipantDTO, UpdateParticipantRequest } from "../types/ParticipantTypes";
import GenericInputPhone from "@components/GenericInputPhone";

export function ParticipantsRegister() {
  const { t } = useTranslation(["participant", "common"]);
  const { getAllTenantTags } = useTenantTagsAPI();
  const { createParticipant, getAllParticipants, updateParticipant, deleteByIdParticipant } = useParticipantsAPI();

  const [participants, setParticipants] = useState<ParticipantDTO[]>([]);
  const [participantToAdd, setParticipantToAdd] = useState<CreateParticipantRequest>(NewCreateParticipantRequest());

  const [participantSelected, setParticipantSelected] = useState<ParticipantDTO>(NewParticipant());
  const [optionsTags, setOptionsTags] = useState<SelectOption[]>([]);

  const [isParticipantFormExpanded, setIsParticipantFormExpanded] = useState(false);
  const [reloadTable, setReloadTable] = useState<boolean>(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { isOpen: isOpenModalEdit, onOpen: openModalEdit, onClose: closeModalEdit, onOpenChange: changeOpenModalEdit } = useDisclosure();
  const { isOpen: isOpenModalDelete, onOpen: openModalDelete, onClose: closeModalDelete, onOpenChange: changeOpenModalDelete } = useDisclosure();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [responseParticipants, responseTags] = await Promise.all([getAllParticipants(), getAllTenantTags([TagCategories.Personal])]);
        const tags: TagDTO[] = responseTags.data.response;

        setParticipants(responseParticipants.data.response);
        setOptionsTags(
          tags.map((tag) => ({
            value: tag.id,
            label: tag.name,
            color: tag.color,
          })),
        );
      } catch (error) {}
    };

    fetchData();
  }, []);

  useEffect(() => {
    if (reloadTable) {
      const reloadParticipants = async () => {
        try {
          const response = await getAllParticipants();
          setParticipants(response.data.response);
        } catch (error) {
        } finally {
          setReloadTable(false);
        }
      };
      reloadParticipants();
    }
  }, [reloadTable]);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!participantToAdd.firstName.trim()) {
      newErrors.firstName = t("ParticipantsRegister.NombreRequerido");
    }
    if (!participantToAdd.lastName.trim()) {
      newErrors.lastName = t("ParticipantsRegister.ApellidoRequerido");
    }
    if (!participantToAdd.email?.trim()) {
      newErrors.email = t("ParticipantsRegister.EmailRequerido");
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(participantToAdd.email)) {
      newErrors.email = t("ParticipantsRegister.EmailValido");
    }
    if (!participantToAdd.phoneNumber?.trim()) {
      newErrors.phoneNumber = t("ParticipantsRegister.NumeroRequerido");
    } else if (!/^[0-9+ ]+$/.test(participantToAdd.phoneNumber)) {
      newErrors.phoneNumber = t("ParticipantsRegister.NumeroValido");
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const addParticipant = async () => {
    if (validateForm()) {
      try {
        await createParticipant(participantToAdd);

        addToast({
          title: t("common:Comunes.Respuestas.OperacionExitosa"),
          description: t("ParticipantsRegister.PersonalRegistrado"),
          color: "success",
        });

        setParticipantToAdd(NewCreateParticipantRequest());
        setErrors({});
        setIsParticipantFormExpanded(false);
        setReloadTable(true);
      } catch (error) {}
    }
  };

  const editParticipant = async () => {
    if (!participantSelected.firstName.trim() || !participantSelected.lastName.trim() || !participantSelected.phoneNumber.trim() || !participantSelected.email.trim()) {
      addToast({
        title: t("common:Comunes.Respuestas.InformacionSistema"),
        description: t("common:Comunes.Respuestas.FaltaInformacion"),
        color: "primary",
      });
      return;
    }
    try {
      const updateRequest: UpdateParticipantRequest = {
        firstName: participantSelected.firstName.trim(),
        lastName: participantSelected.lastName.trim(),
        email: participantSelected.email.trim(),
        phoneNumber: participantSelected.phoneNumber.trim(),
      };

      await updateParticipant(participantSelected.id, updateRequest);

      addToast({
        title: t("common:Comunes.Respuestas.OperacionExitosa"),
        description: t("common:Comunes.Respuestas.ExitoActualizacion"),
        color: "success",
      });

      closeModalEdit();
      setReloadTable(true);
    } catch (error) {}
  };

  const deleteParticipant = async (id: string) => {
    try {
      await deleteByIdParticipant(id);
      addToast({
        title: t("common:Comunes.Respuestas.OperacionExitosa"),
        description: t("ParticipantsRegister.Toaster.ParticipanteEliminado"),
        color: "success",
      });
      setReloadTable(true);
    } catch (error) {}
  };

  const openEditParticipant = (data: ParticipantDTO) => {
    setParticipantSelected(data);
    openModalEdit();
  };

  const openDeleteParticipant = (data: ParticipantDTO) => {
    setParticipantSelected(data);
    openModalDelete();
  };

  const handleCancelForm = () => {
    setParticipantToAdd(NewCreateParticipantRequest());
    setErrors({});
  };

  const isParticipantFormValid = participantToAdd.firstName.trim() && participantToAdd.lastName.trim() && participantToAdd.email?.trim() && participantToAdd.phoneNumber?.trim();

  const columnsTable = [
    { name: t("ParticipantsRegister.Nombre"), uid: "firstName", sortable: true },
    { name: t("ParticipantsRegister.Apellido"), uid: "lastName" },
    { name: t("ParticipantsRegister.Email"), uid: "email" },
    { name: t("ParticipantsRegister.Telefono"), uid: "phoneNumber" },
    { name: t("ParticipantsRegister.Etiquetas"), uid: "tags" },
    { name: t("common:Comunes.Campos.Acciones"), uid: "actions" },
  ];

  const renderCell = (data: ParticipantDTO, columnKey: string): ReactNode => {
    const cellValue = data[columnKey as keyof ParticipantDTO];
    switch (columnKey) {
      case "phoneNumber":
        return <span className="font-mono text-sm">{data.phoneNumber ? data.phoneNumber.replace(/(\+\d{1,3})(\d{3})(\d{3})(\d{4})/, "$1 $2-$3-$4") : "N/A"}</span>;
      case "tags":
        return (
          <>
            {Array.isArray(data.tags) && data.tags.length > 0 ? (
              data.tags.map((tag, index) => <ChipTag key={index} display="name" children={tag.name} sColor={tag.color as ColorVariant} />)
            ) : (
              <span>N/A</span>
            )}
          </>
        );
      case "actions":
        return (
          <div className="flex gap-2 justify-center">
            <ActionButton onPress={() => openEditParticipant(data)} typeButton="edit" />
            <ActionButton onPress={() => openDeleteParticipant(data)} typeButton="delete" />
          </div>
        );
      default:
        return cellValue as ReactNode;
    }
  };

  return (
    <>
      <PageTitle view={SystemViews.Participant} />
      <DashboardBreadcumbs routes={[SystemViews.Dashboard, SystemViews.Participant]} />

      {/* Formulario expandible usando ExpandableFormCard */}
      <ExpandableFormCard
        title={t("RegistrarParticipantes")}
        expandedDescription={t("common:Comunes.CompleteInfo")}
        collapsedDescription={t("common:Comunes.ClickToExpand")}
        iconType="Employee" // cambiar por el nuevo icono
        isExpanded={isParticipantFormExpanded} //isParticipantFormExpanded
        onToggleExpanded={setIsParticipantFormExpanded}
        onCancel={handleCancelForm}
        onSubmit={addParticipant}
        submitText={t("common:Comunes.Acciones.Agregar")}
        cancelText={t("common:Comunes.ConfirmActionModal.Cancelar")}
        isSubmitDisabled={!isParticipantFormValid}
        maxHeight="500px"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Icon icon="heroicons:user" className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{t("ParticipantsRegister.Nombre")}</span>
            </div>
            <Input
              value={participantToAdd.firstName}
              onValueChange={(e) => {
                setParticipantToAdd((prev) => ({ ...prev, firstName: e.replace(/\s+/g, " ").trimStart() }));
              }}
              type="text"
              placeholder={t("ParticipantsRegister.Nombre")}
              labelPlacement="outside"
              isInvalid={!!errors.firstName}
              errorMessage={errors.firstName}
              isRequired
              classNames={{
                inputWrapper: "border border-gray-400 dark:border-gray-800 focus-within:border-blue-500 bg-gray-10 dark:bg-default-100",
                input: "text-black dark:text-white placeholder:text-gray-900 dark:placeholder:text-gray-300",
              }}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Icon icon="heroicons:identification" className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{t("ParticipantsRegister.Apellido")}</span>
            </div>

            <Input
              value={participantToAdd.lastName}
              onValueChange={(e) =>
                setParticipantToAdd((prev) => ({
                  ...prev,
                  lastName: e.replace(/\s+/g, " ").trimStart(),
                }))
              }
              type="text"
              placeholder={t("ParticipantsRegister.Apellido")}
              labelPlacement="outside"
              isInvalid={!!errors.lastName}
              errorMessage={errors.lastName}
              isRequired
              className="border-none shadow-none outline-none ring-0 focus:ring-0 focus:outline-none"
              classNames={{
                inputWrapper: "border border-gray-400 dark:border-gray-800 focus-within:border-blue-500 bg-gray-10 dark:bg-default-100",
                input: "text-black dark:text-white placeholder:text-gray-900 dark:placeholder:text-gray-300",
              }}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Icon icon="heroicons:envelope" className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{t("ParticipantsRegister.Email")}</span>
            </div>
            <Input
              value={participantToAdd.email}
              onValueChange={(e) => setParticipantToAdd((prev) => ({ ...prev, email: e }))}
              type="email"
              placeholder={t("ParticipantsRegister.Email")}
              labelPlacement="outside"
              isInvalid={!!errors.email}
              errorMessage={errors.email}
              isRequired
              classNames={{
                inputWrapper: "border border-gray-400 dark:border-gray-800 focus-within:border-blue-500 bg-gray-10 dark:bg-default-100",
                input: "text-black dark:text-white placeholder:text-gray-900 dark:placeholder:text-gray-300",
              }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Icon icon="heroicons:phone" className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{t("ParticipantsRegister.Telefono")}</span>
            </div>
            <div className="relative">
              <GenericInputPhone value={participantToAdd.phoneNumber} onChange={(e) => setParticipantToAdd((prev) => ({ ...prev, phoneNumber: e }))} />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Icon icon="heroicons:tag" className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{t("ParticipantsRegister.Etiquetas")}</span>
            </div>

            <MultiColorSelect
              options={optionsTags}
              placeholder={t("ParticipantsRegister.Etiquetas")}
              value={optionsTags.filter((option) => participantToAdd.tags?.some((tag) => tag.id === option.value))}
              onChange={(selectedOptions) => {
                const options = selectedOptions || [];
                setParticipantToAdd((prev) => ({
                  ...prev,
                  tags: options.map((option) => ({
                    id: option.value,
                    name: option.label,
                    color: option.color as ColorVariant,
                  })),
                }));
              }}
            />
          </div>
        </div>
      </ExpandableFormCard>

      {/* Tabla  */}
      <GenericCard sClassExtra="flex-grow">
        <GenericTable
          data={participants}
          columns={columnsTable}
          initialVisibleColumns={["firstName", "lastName", "email", "phoneNumber", "tags", "actions"]}
          renderCell={renderCell}
          searchField="name"
          defaultRowsPerPage={10}
          defaultSortColumn="name"
          defaultSortDirection="ascending"
        />
      </GenericCard>

      {/* Modal edicion de empleado */}
      <GenericModal
        isOpen={isOpenModalEdit}
        onOpenChange={changeOpenModalEdit}
        title={
          <div className="flex items-center gap-3">
            {/* Nuevo ícono de círculo con gradiente */}
            <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl">
              <Icon icon="mdi:account-edit" className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-xl text-slate-800 dark:text-slate-100">{t("common:Comunes.Acciones.Editar")}</h2>
              {participantSelected && (
                <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
                  {participantSelected.firstName} {participantSelected.lastName}
                </p>
              )}
            </div>
          </div>
        }
        body={
          <div className="space-y-8">
            {/* Formulario de edición con una línea vertical */}
            <div className="relative">
              <div className="absolute inset-y-0 left-3 w-1 bg-gradient-to-b from-blue-500 to-purple-600 rounded-full opacity-50" />
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  editParticipant();
                }}
                className="space-y-6 ml-10"
              >
                {/* Nombre y Apellido */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="relative group">
                    <label className="flex flex-col space-y-2">
                      <span className="text-sm font-medium text-slate-600 dark:text-slate-400 flex items-center gap-2">
                        <Icon icon="solar:user-bold" className="w-4 h-4 text-blue-500" />
                        {t("ParticipantsRegister.Nombre")}
                      </span>
                      <Input
                        value={participantSelected?.firstName}
                        onValueChange={(e) =>
                          setParticipantSelected((prev) => ({
                            ...prev,
                            firstName: e,
                          }))
                        }
                        type="text"
                        placeholder={t("ParticipantsRegister.Nombre")}
                        size="lg"
                        variant="flat"
                        className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl transition-colors duration-200 focus:border-blue-500 group-hover:border-blue-500"
                      />
                    </label>
                  </div>

                  <div className="relative group">
                    <label className="flex flex-col space-y-2">
                      <span className="text-sm font-medium text-slate-600 dark:text-slate-400 flex items-center gap-2">
                        <Icon icon="mdi:text-box" className="w-4 h-4 text-purple-500" />
                        {t("ParticipantsRegister.Apellido")}
                      </span>
                      <Input
                        value={participantSelected?.lastName}
                        onValueChange={(e) =>
                          setParticipantSelected((prev) => ({
                            ...prev,
                            lastName: e,
                          }))
                        }
                        type="text"
                        placeholder={t("ParticipantsRegister.Apellido")}
                        size="lg"
                        variant="flat"
                        className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl transition-colors duration-200 focus:border-purple-500 group-hover:border-purple-500"
                      />
                    </label>
                  </div>
                </div>

                {/* Email y Teléfono */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="relative group">
                    <label className="flex flex-col space-y-2">
                      <span className="text-sm font-medium text-slate-600 dark:text-slate-400 flex items-center gap-2">
                        <Icon icon="solar:letter-bold" className="w-4 h-4 text-emerald-500" />
                        {t("ParticipantsRegister.Email")}
                      </span>
                      <Input
                        value={participantSelected?.email}
                        onValueChange={(e) =>
                          setParticipantSelected((prev) => ({
                            ...prev,
                            email: e,
                          }))
                        }
                        type="text"
                        placeholder={t("ParticipantsRegister.Email")}
                        size="lg"
                        variant="flat"
                        className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl transition-colors duration-200 focus:border-emerald-500 group-hover:border-emerald-500"
                      />
                    </label>
                  </div>

                  <div className="relative group">
                    <label className="flex flex-col space-y-2">
                      <span className="text-sm font-medium text-slate-600 dark:text-slate-400 flex items-center gap-2">
                        <Icon icon="solar:phone-bold" className="w-4 h-4 text-orange-500" />
                        {t("ParticipantsRegister.Telefono")}
                      </span>
                      <GenericInputPhone
                        value={participantSelected?.phoneNumber}
                        onChange={(e) =>
                          setParticipantSelected((prev) => ({
                            ...prev,
                            phoneNumber: e,
                          }))
                        }
                      />
                    </label>
                  </div>
                </div>
              </form>
            </div>
          </div>
        }
        footer={<TextButton typeButton="edit" onPress={() => editParticipant()} />}
      />

      {/* Modal confirmar eliminacion de empleado */}
      <ConfirmActionModal
        isOpen={isOpenModalDelete}
        onOpenChange={changeOpenModalDelete}
        title={
          <div className="flex items-center gap-2 text-red-500 dark:text-red-400 text-xl font-semibold">
            <Icon icon="heroicons:trash" className="w-6 h-6" />
            {t("common:Comunes.ConfirmActionModal.Eliminar")}
          </div>
        }
        description={<Trans i18nKey="common:Comunes.ConfirmActionModal.EliminarElemento" values={{ name: participantSelected.firstName }} components={{ strong: <strong /> }} />}
        textToConfirm={participantSelected.firstName}
        onConfirm={() => deleteParticipant(participantSelected.id)}
        onCancel={closeModalDelete}
      />
    </>
  );
}
