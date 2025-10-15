import { useTenantAPI } from "@api/endpoints/tenant.api";
import { useAccountAPI } from "@api/endpoints/account.api";
import { ActionButton } from "@components/ActionButton";
import { ConfirmActionModal } from "@components/ConfirmActionModal";
import { GenericCard } from "@components/GenericCard";
import { GenericModal } from "@components/GenericModal";
import { GenericTable } from "@components/GenericTable";
import { PageTitle } from "@components/PageTitle";
import { TextButton } from "@components/TextButton";
import { addToast, Input, useDisclosure, Button } from "@heroui/react";
import { Icon } from "@iconify/react/dist/iconify.js";
import { DashboardBreadcumbs } from "@layout/DashboardBreadcumbs";
import { ReactNode, useEffect, useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import { SystemViews } from "SystemViews";
import { NewTenant, TenantDTO, CreateTenantRequest } from "../types/TenantTypes";
import { SelectOption } from "shared/interfaces/DatatypeInterfaces";
import UserCreatedModal from "@modules/authentication/components/UserCreatedModal";

export function TenantRegister() {
  const { t } = useTranslation(["tenant", "common", "user"]);
  const { getTenants, deleteTenantById } = useTenantAPI();
  const { createTenantUser } = useAccountAPI();

  const { isOpen: isDeleteModalOpen, onOpen: onOpenDeleteModal, onOpenChange: onOpenChangeDeleteModal, onClose: onCloseDeleteModal } = useDisclosure();
  const { isOpen: isCreateAdminModalOpen, onOpen: onOpenCreateAdminModal, onOpenChange: onOpenChangeCreateAdminModal, onClose: onCloseCreateAdminModal } = useDisclosure();
  const { isOpen: isUserCreatedModalOpen, onOpen: onOpenUserCreatedModal, onClose: onCloseUserCreatedModal } = useDisclosure();
  const { isOpen: isOpenUnsavedWarning, onOpen: onOpenUnsavedWarning, onOpenChange: onOpenChangeUnsavedWarning, onClose: onCloseUnsavedWarning } = useDisclosure();

  const [tenants, setTenants] = useState<TenantDTO[]>([]);
  const [newTenant, setNewTenant] = useState<TenantDTO>(NewTenant());
  const [deleteOption, setDeleteOption] = useState<SelectOption>({ value: "", label: "" });
  const [updateTable, setUpdateTable] = useState<boolean>(false);
  const [createdTenant, setCreatedTenant] = useState<{ id: string; name: string } | null>(null);
  const [adminEmail, setAdminEmail] = useState("");
  const [createdUsername, setCreatedUsername] = useState("");
  const [createdPassword, setCreatedPassword] = useState("");
  const [nameTenant, setNameTenant] = useState<string>("");

  useEffect(() => {
    fetchTenants();
  }, []);

  useEffect(() => {
    if (updateTable) {
      fetchTenants();
      setUpdateTable(false);
    }
  }, [updateTable]);

  const fetchTenants = async () => {
    try {
      const response = await getTenants();
      setTenants(response.data.response || []);
    } catch (error) { }
  };

  const addTenant = async (tenantName: string) => {
    if (!tenantName) {
      addToast({
        title: t("common:Comunes.Respuestas.InformacionSistema"),
        description: t("TenantRegister.Toaster.DescAvisoNombreTenant"),
        color: "primary",
      });
      return;
    }

    if (!adminEmail.trim()) {
      addToast({
        title: t("common:Comunes.Respuestas.Error"),
        description: "El email es requerido para crear el usuario administrador",
        color: "danger",
      });
      return;
    }

    try {
      const request: CreateTenantRequest = {
        name: tenantName,
        email: adminEmail.trim()
      };

      const response = await createTenantUser(request);

      setAdminEmail(""); // se limpia despues de crear el user
      setNewTenant(NewTenant());
      const userCreated = response.data;

      setCreatedUsername(userCreated.usuario);
      setCreatedPassword(userCreated.passwordTemporal);

      onCloseCreateAdminModal();
      onOpenUserCreatedModal();

      addToast({
        title: t("common:Comunes.Respuestas.OperacionExitosa"),
        description: t("TenantRegister.Toaster.UsuarioAdminExito"),
        color: "success",
      });

      setCreatedTenant(null);// aqui se vuelve null la avriable de useefect
      setAdminEmail("");
      setUpdateTable(true);

    } catch (error) {
      addToast({
        title: t("common:Comunes.Respuestas.Error"),
        description: t("TenantRegister.Toaster.HuboErrorAgregar"),
        color: "danger",
      });
    }
  };

  const deleteTenant = async (idDelete: string) => {
    try {
      await deleteTenantById(idDelete);
      setTenants((prevFields) => prevFields.filter((field) => field.id !== idDelete));
      setDeleteOption({ value: "", label: "" });
      onCloseDeleteModal();
      addToast({
        title: t("common:Comunes.Respuestas.OperacionExitosa"),
        description: t("TenantRegister.Toaster.ExitoEliminar"),
        color: "success",
      });

      setUpdateTable(true);
    } catch (error) {
      addToast({
        title: t("common:Comunes.Respuestas.Error"),
        description: t("common:Comunes.Respuestas.Error"),
        color: "danger",
      });
    }
  };

  const openDeleteTenant = (idTenant: string, sNombre: string) => {
    setDeleteOption({ value: idTenant, label: sNombre });
    onOpenDeleteModal();
  };

  const columns = [
    { name: t("common:Comunes.Campos.Nombre"), uid: "tenantName", sortable: true },
    { name: t("common:Comunes.Campos.Acciones"), uid: "actions" },
  ];

  const renderCell = (field: TenantDTO, columnKey: string): ReactNode => {
    switch (columnKey) {
      case "actions":
        return <ActionButton onPress={() => openDeleteTenant(field.id, field.tenantName)} typeButton="delete" />;
      default:
        return field[columnKey as keyof TenantDTO] as ReactNode;
    }
  };

  // Nuevas funciones para manejar el cierre del modal de credenciales con advertencia
  const handleCloseUserCreatedModalWithWarning = (isOpen: boolean) => {
    if (!isOpen) {
      onOpenUnsavedWarning();
    } else {
      onOpenUserCreatedModal();
    }
  };

  const handleDiscardChanges = () => {
    onCloseUnsavedWarning();
    onCloseUserCreatedModal();
  };

  const handleContinueEditing = () => {
    onCloseUnsavedWarning();
  };

  return (
    <>
      <PageTitle view={SystemViews.TenantRegister} />
      <DashboardBreadcumbs routes={[SystemViews.Dashboard, SystemViews.TenantRegister]} />

      <GenericCard>
        <div className="flex w-full gap-4">
          <div className="flex-1 max-w-md">
            <Input
              value={newTenant?.tenantName}
              onValueChange={(e) =>
                setNewTenant({
                  ...newTenant,
                  tenantName: e,
                } as TenantDTO)
              }
              type="text"
              label={t("TenantRegister.Nombre")}
              labelPlacement="outside-top"
              placeholder={t("TenantRegister.NombreTenant")}
              classNames={{
                inputWrapper: "border border-gray-400 focus-within:border-blue-500 bg-gray-10 dark:bg-default-100",
                input: "text-black dark:text-white placeholder:text-gray-400",
              }}
            />
          </div>
          <div className="flex-grow flex items-center justify-end gap-4">
            <TextButton typeButton="add" onPress={() => {
              if (newTenant.tenantName?.trim()) {
                setNameTenant(newTenant.tenantName);
                onOpenCreateAdminModal();
              } else {
                addToast({
                  title: t("common:Comunes.Respuestas.InformacionSistema"),
                  description: t("TenantRegister.Toaster.DescAvisoNombreTenant"),
                  color: "warning",
                });
              }
            }} />
          </div>
        </div>
      </GenericCard>

      <GenericCard sClassExtra="flex-grow">
        <GenericTable
          data={tenants}
          columns={columns}
          initialVisibleColumns={["tenantName", "actions"]}
          renderCell={renderCell}
          searchField="name"
          defaultRowsPerPage={10}
          defaultSortColumn="name"
          defaultSortDirection="ascending"
        />
      </GenericCard>

      {/* Modal confirmar eliminacion de tenant */}
      <ConfirmActionModal
        isOpen={isDeleteModalOpen}
        onOpenChange={onOpenChangeDeleteModal}
        title={
          <div className="flex items-center gap-2 text-red-500 dark:text-red-400 text-xl font-semibold">
            <Icon icon="heroicons:trash" className="w-6 h-6" />
            {t("common:Comunes.ConfirmActionModal.Eliminar")}
          </div>
        }
        description={<Trans i18nKey="common:Comunes.ConfirmActionModal.EliminarElemento" values={{ name: deleteOption.label }} components={{ strong: <strong /> }} />}
        textToConfirm={deleteOption.label}
        onConfirm={() => deleteTenant(deleteOption.value)}
        onCancel={onCloseDeleteModal}
      />
      <GenericModal
        isOpen={isCreateAdminModalOpen}
        onOpenChange={onOpenChangeCreateAdminModal}
        title={
          <div className="flex items-center gap-3">
            {/* Icono con gradiente */}
            <div className="p-2 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl">
              <Icon icon="heroicons:user-plus" className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-xl text-slate-800 dark:text-slate-100">
                {t("TenantRegister.ModalAdmin.Titulo")}
              </h2>
            </div>
          </div>
        }
        body={
          <div className="space-y-8">
            {/* Icono central destacado */}
            <div className="flex justify-center">
              <div className="flex-shrink-0 p-4 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full shadow-lg">
                <Icon icon="heroicons:building-office-2" className="w-12 h-12 text-white" />
              </div>
            </div>

            {/* Línea divisoria difuminada */}
            <div className="flex items-center gap-3 mb-6">
              <div className="h-px bg-gradient-to-r from-transparent via-slate-300 dark:via-slate-600 to-transparent flex-1" />
              <div className="h-px bg-gradient-to-r from-transparent via-slate-300 dark:via-slate-600 to-transparent flex-1" />
            </div>

            {/* Formulario */}
            <div className="relative">
              <form className="space-y-6 ml-10">
                {/* Email */}
                <div className="relative group">
                  <label className="flex flex-col space-y-2">
                    <span className="text-sm font-medium text-slate-600 dark:text-slate-400 flex items-center gap-2">
                      <Icon icon="heroicons:envelope" className="w-4 h-4 text-green-500" />
                      {t("TenantRegister.ModalAdmin.EmailLabel")}
                    </span>
                    <Input
                      value={adminEmail}
                      onValueChange={setAdminEmail}
                      type="email"
                      placeholder={t("TenantRegister.ModalAdmin.EmailPlaceholder")}
                      size="lg"
                      variant="flat"
                      className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl transition-colors duration-200 focus:border-green-500 group-hover:border-green-500"
                    />
                  </label>
                  {/* Línea difuminada debajo */}
                  <div className="h-px bg-gradient-to-r from-transparent via-slate-300 dark:via-slate-600 to-transparent mt-2" />
                </div>

                {/* Información adicional */}
                <div className="text-lg text-gray-600 dark:text-gray-400 bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                  <div className="flex items-start gap-2">
                    <Icon icon="heroicons:information-circle" className="w-5 h-5 text-blue-500 mt-1" />
                    <div>
                      <h5 className="text-lg font-semibold text-blue-700 dark:text-blue-300 mb-2">
                        {t("TenantRegister.ModalAdmin.InfoPreTitulo")}
                      </h5>
                      <p>
                        • {t("TenantRegister.ModalAdmin.InfoPreNombre")}:{" "}
                        {createdTenant?.name?.split(" ")[0] || "Admin"}
                      </p>
                      <p>
                        • {t("TenantRegister.ModalAdmin.InfoPreApellido")}:{" "}
                        {createdTenant?.name?.split(" ").slice(1).join(" ") || nameTenant}
                      </p>

                      <p>
                        • {t("TenantRegister.ModalAdmin.InfoPreRol")}: {t("common:Comunes.Roles.Administrator")}
                      </p>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </div>
        }
        footer={
          <div className="flex items-center justify-between p-4">
            {/* Icono en el footer */}
            {/* <Icon icon="mdi:key-variant" className="w-6 h-6 text-green-600" /> */}
            <div className="flex gap-2">
              <Button itemType="add" onPress={() => addTenant(nameTenant)} disabled={!adminEmail.trim()}>
                {t("TenantRegister.ModalAdmin.BotonCrear")}
              </Button>
            </div>
          </div>
        }
      />

      {/* Modal con datos de usuario creado */}
      <UserCreatedModal
        isOpen={isUserCreatedModalOpen}
        onClose={() => handleCloseUserCreatedModalWithWarning(false)}
        username={createdUsername}
        temporaryPassword={createdPassword}
      />

      {/* Modal de advertencia de guardar información del usuario */}
      <ConfirmActionModal
        isOpen={isOpenUnsavedWarning}
        onOpenChange={onOpenChangeUnsavedWarning}
        title={
          <div className="flex items-center gap-2 text-orange-500 dark:text-orange-400 text-xl font-semibold">
            <Icon icon="heroicons:exclamation-triangle" className="w-6 h-6" />
            {t("user:UserRegister.ModalWarning.Advertencia")}
          </div>
        }
        description={t("user:UserRegister.ModalWarning.Descripcion")}
        confirmText={t("user:UserRegister.ModalWarning.Confirmar")}
        cancelText={t("user:UserRegister.ModalWarning.Cancelar")}
        onConfirm={handleDiscardChanges}
        onCancel={handleContinueEditing}
      />
    </>
  );
}