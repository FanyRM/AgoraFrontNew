import { addToast, Input, useDisclosure } from "@heroui/react";
import { DashboardBreadcumbs } from "@layout/DashboardBreadcumbs";
import { PageTitle } from "@components/PageTitle";
import { SystemViews } from "SystemViews";
import { Trans, useTranslation } from "react-i18next";
import { useAccountAPI } from "@api/endpoints/account.api";
import { accountDTO, NewAccount, NewUser, optionRol, userDTO } from "../types/accountTypes";
import { useEffect, useRef, useState } from "react";
import { MultiColorSelect } from "@components/MultiColorSelect";
import { TextButton } from "@components/TextButton";
import { ColorVariant } from "shared/interfaces/ColorInterfaces";
import { ActionButton } from "@components/ActionButton";
import { GenericCard } from "@components/GenericCard";
import { GenericModal } from "@components/GenericModal";
import { GenericTable } from "@components/GenericTable";
import { ConfirmActionModal } from "@components/ConfirmActionModal";
import { Icon } from "@iconify/react/dist/iconify.js";
import { ChipRole } from "@layout/components/ChipRole";
import { ExpandableFormCard } from "@components/ExpandableFormCard";
import UserCreatedModal from "../components/UserCreatedModal";

export function validateUserForm(user: Partial<accountDTO>): boolean {
  const email = user.email?.trim() || "";
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  return !!user.name?.trim() && !!user.lastname?.trim() && !!email && !!isEmailValid && !!user.roles?.length;
}

export function UserRegister() {
  const { t } = useTranslation(["user", "common"]);
  const { createUser, updateUser, deleteUserById, getUsers, getAllGroups } = useAccountAPI();

  const [userToAdd, setUserToAdd] = useState<accountDTO>(NewAccount);
  type userTableDTO = userDTO & { id: string };
  const [users, setUsers] = useState<userTableDTO[]>([]);

  const [groupOptions, setGroupOptions] = useState<optionRol[]>([]);
  const [selectedGroups, setSelectedGroups] = useState<optionRol[] | null>(null);
  const [_, setSelectedTags] = useState<{ id: string; name: string; color: ColorVariant }[]>([]);
  const [userSelected, setUserSelected] = useState<userDTO>(NewUser);

  const [reloadTable, setReloadTable] = useState<boolean>(false);
  const { isOpen: isOpenModalEdit, onOpen: openModalEdit, onClose: closeModalEdit, onOpenChange: changeOpenModalEdit } = useDisclosure();
  const { isOpen: isOpenModalDelete, onOpen: openModalDelete, onClose: closeModalDelete, onOpenChange: changeOpenModalDelete } = useDisclosure();
  const { isOpen: isUserCreatedModalOpen, onOpen: onOpenUserCreatedModalOpen, onClose: onClosecUserCreatedModalOpen } = useDisclosure();
  const { isOpen: isOpenUnsavedWarning, onOpen: onOpenUnsavedWarning, onOpenChange: onOpenChangeUnsavedWarning, onClose: onCloseUnsavedWarning } = useDisclosure();

  const [createdUsername, setCreatedUsername] = useState("");
  const [createdPassword, setCreatedPassword] = useState("");
  const [isUserFormExpanded, setIsUserFormExpanded] = useState(false);

  const pendingCloseRef = useRef(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [responseUsers, responseGroups] = await Promise.all([getUsers(), getAllGroups()]);
        const groups = responseGroups.data;

        const mappedUsers = responseUsers.data.users.map((user: userDTO) => ({
          ...user,
          id: user.username,
        }));

        setUsers(mappedUsers);

        const options: optionRol[] = groups.map((group: any) => ({
          label: t(`common:Comunes.Roles.${group.groupName}`, group.groupName),
          value: group.groupName,
          //TO DO:Agregar colores a los roles
          //color: groupColorMap[group.groupName] || "gray",
        }));

        setGroupOptions(options);
      } catch (error) {}
    };

    fetchData();
  }, []);

  useEffect(() => {
    if (reloadTable) {
      const reloadUsers = async () => {
        try {
          const response = await getUsers();
          const mappedUsers = response.data.users.map((user: userDTO) => ({
            ...user,
            id: user.username,
          }));
          setUsers(mappedUsers);
        } catch (error) {}
        setReloadTable(false);
      };
      reloadUsers();
    }
  }, [reloadTable]);

  /* COMMENT: 
      Se usa el mapeo de usuarios por dos razones, la primera es por la carga de información en la tabla generica, esta 
      por su composición exige que se tenga obligatoriamente que contenga una clave "id", pero la información mandada de 
      la API manda "customerId" y "username".
  */

  const addUser = async () => {
    try {
      const response = await createUser(userToAdd);
      const userCreated = response.data;

      setCreatedUsername(userCreated.usuario);
      setCreatedPassword(userCreated.passwordTemporal);

      onOpenUserCreatedModalOpen();
      addToast({
        title: t("common:Comunes.Respuestas.OperacionExitosa"),
        description: t("UserRegister.UsuarioRegistrado"),
        color: "success",
      });

      setUserToAdd(NewAccount());
      setSelectedGroups(null);
      setReloadTable(true);
    } catch (error: unknown) {
      const axiosError = error as any;

      if (axiosError.response && axiosError.response.data.message === "User account already exists") {
        addToast({
          title: t("common:Comunes.Respuestas.Error"),
          description: t("UserRegister.Toaster.UsuarioExistente"),
          color: "danger",
        });
      }
    }
  };

  const editUser = async () => {
    try {
      const userName = userSelected.username;

      const updatedUser = {
        name: userSelected.name,
        lastname: userSelected.lastName,
        email: userSelected.email,
        roles: userSelected.roles,
      };

      if (!validateUserForm(updatedUser)) {
        addToast({
          title: t("common:Comunes.Respuestas.Error"),
          description: t("UserRegister.Toaster.ErrorCamposRequeridos"),
          color: "primary",
        });
        return;
      }

      await updateUser(userName, updatedUser);

      addToast({
        title: t("common:Comunes.Respuestas.OperacionExitosa"),
        description: t("UserRegister.Toaster.UsuarioActualizado"),
        color: "success",
      });

      closeModalEdit();
      setReloadTable(true);
    } catch (error) {
      addToast({
        title: t("common:Comunes.Respuestas.Error"),
        description: t("UserRegister.Toaster.ErrorActualizacion"),
        color: "danger",
      });
    }
  };

  const deleteUser = async () => {
    try {
      await deleteUserById(userSelected.username);

      addToast({
        title: t("common:Comunes.Respuestas.OperacionExitosa"),
        description: t("UserRegister.Toaster.UsuarioEliminado"),
        color: "success",
      });

      closeModalDelete();
      setReloadTable(true);
    } catch (error) {
      addToast({
        title: t("common:Comunes.Respuestas.Error"),
        description: t("UserRegister.Toaster.ErrorEliminacion"),
        color: "danger",
      });
    }
  };

  const openEditUser = (data: userTableDTO) => {
    setUserSelected(data);
    openModalEdit();
  };

  const openDeleteUser = (data: userTableDTO) => {
    setUserSelected(data);
    openModalDelete();
  };

  const columnsTable = [
    { name: t("UserRegister.Nombre"), uid: "name", sortable: true },
    { name: t("UserRegister.Apellido"), uid: "lastName", sortable: true },
    { name: t("UserRegister.Email"), uid: "email", sortable: true },
    { name: t("UserRegister.Roles"), uid: "roles", sortable: true },
    { name: t("common:Comunes.Campos.Acciones"), uid: "actions" },
  ];

  const renderCell = (user: userTableDTO, columnKey: string) => {
    switch (columnKey) {
      case "actions":
        return (
          <div className="flex gap-2 justify-center">
            <ActionButton onPress={() => openEditUser(user)} typeButton="edit" />
            <ActionButton onPress={() => openDeleteUser(user)} typeButton="delete" />
          </div>
        );
      case "roles":
        return (
          <>
            {user.roles
              ?.slice()
              .sort((a, b) => a.localeCompare(b))
              .map((group, index) => <ChipRole key={index} group={group} />)}
          </>
        );
      default:
        return user[columnKey as keyof userTableDTO];
    }
  };

  // Función para confirmar el descarte de cambios
  const handleDiscardChanges = () => {
    onCloseUnsavedWarning();
    closeEditModalDirectly();
  };

  // Función para cerrar el modal directamente
  const closeEditModalDirectly = () => {
    pendingCloseRef.current = false;
    onClosecUserCreatedModalOpen();
  };

  // Función para cancelar el descarte (continuar editando)
  const handleContinueEditing = () => {
    pendingCloseRef.current = false;
    onCloseUnsavedWarning();
  };

  // Función para manejar el cierre del modal con verificación
  const handleCloseEditModal = () => {
    pendingCloseRef.current = true;
    onOpenUnsavedWarning();
  };

  return (
    <>
      <PageTitle view={SystemViews.UserRegister} />
      <DashboardBreadcumbs routes={[SystemViews.Dashboard, SystemViews.UserRegister]} />

      {/* Formulario */}
      <ExpandableFormCard
        title={t("UserRegister.RegistrarUsuario")}
        expandedDescription={t("common:Comunes.CompleteInfo")}
        collapsedDescription={t("common:Comunes.ClickToExpand")}
        iconType="Employee"
        submitText={t("common:Comunes.Acciones.Agregar")}
        cancelText={t("common:Comunes.ConfirmActionModal.Cancelar")}
        onCancel={() => {
          setIsUserFormExpanded(false);
          setUserToAdd(NewAccount);
          setSelectedGroups([]);
          setSelectedTags([]);
        }}
        onSubmit={addUser}
        isSubmitDisabled={!validateUserForm(userToAdd)}
        isExpanded={isUserFormExpanded}
        onToggleExpanded={setIsUserFormExpanded}
      >
        {/*Fila uno: Nombre, Apellido, Email*/}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Nombre */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Icon icon="heroicons:user" className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{t("UserRegister.Nombre")}</span>
            </div>
            <Input
              value={userToAdd.name}
              onValueChange={(e) => setUserToAdd((prev) => ({ ...prev, name: e }))}
              type="text"
              placeholder={t("UserRegister.Nombre")}
              labelPlacement="outside"
              isRequired
              classNames={{
                inputWrapper: "border border-gray-400 focus-within:border-blue-500 bg-gray-10 dark:bg-default-100",
                input: "text-black dark:text-white placeholder:text-gray-400",
              }}
            />
          </div>

          {/* Apellido */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Icon icon="heroicons:identification" className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{t("UserRegister.Apellido")}</span>
            </div>
            <Input
              value={userToAdd.lastname}
              onValueChange={(e) => setUserToAdd((prev) => ({ ...prev, lastname: e }))}
              type="text"
              placeholder={t("UserRegister.Apellido")}
              labelPlacement="outside"
              classNames={{
                inputWrapper: "border border-gray-400 focus-within:border-blue-500 bg-gray-10 dark:bg-default-100",
                input: "text-black dark:text-white placeholder:text-gray-400",
              }}
            />
          </div>

          {/* Email */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Icon icon="heroicons:envelope" className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{t("UserRegister.Email")}</span>
            </div>
            <Input
              value={userToAdd.email}
              onValueChange={(e) => setUserToAdd((prev) => ({ ...prev, email: e }))}
              type="email"
              placeholder={t("UserRegister.Email")}
              labelPlacement="outside"
              classNames={{
                inputWrapper: "border border-gray-400 focus-within:border-blue-500 bg-gray-10 dark:bg-default-100",
                input: "text-black dark:text-white placeholder:text-gray-400",
              }}
            />
          </div>
        </div>

        {/*Fila dos: Roles*/}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
          {/* Roles */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Icon icon="fluent:person-tag-24-regular" className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{t("UserRegister.Roles")}</span>
            </div>
            <MultiColorSelect
              options={groupOptions}
              placeholder={t("UserRegister.Roles")}
              value={selectedGroups || []}
              onChange={(selectedOptions) => {
                const options = selectedOptions || [];
                setSelectedGroups(options);
                setUserToAdd((prev) => ({
                  ...prev,
                  roles: options.map((o) => o.value),
                }));
                setSelectedTags(
                  options.map((option) => ({
                    id: option.value,
                    name: option.label,
                    color: option.color as ColorVariant,
                  })),
                );
              }}
              isRequired
            />
          </div>
        </div>
      </ExpandableFormCard>

      {/* Tabla */}
      <GenericCard sClassExtra="flex-grow">
        <GenericTable
          data={users}
          columns={columnsTable}
          initialVisibleColumns={["name", "lastName", "email", "roles", "actions"]}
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
            <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl">
              <Icon icon="mdi:account-edit" className="w-6 h-6 text-white" />
            </div>

            <div>
              <h2 className="font-bold text-xl text-slate-800 dark:text-slate-100">{t("common:Comunes.Acciones.Editar")}</h2>
              {userSelected && (
                <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
                  {userSelected.name} {userSelected.lastName}
                </p>
              )}
            </div>
          </div>
        }
        body={
          <div className="space-y-8">
            <div className="relative">
              <div className="absolute inset-y-0 left-3 w-1 bg-gradient-to-b from-blue-500 to-purple-600 rounded-full opacity-50" />
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  editUser();
                }}
                className="space-y-6 ml-10"
              >
                {/* Nombre y Apellido */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="relative group">
                    <label className="flex flex-col space-y-2">
                      <span className="text-sm font-medium text-slate-600 dark:text-slate-400 flex items-center gap-2">
                        <Icon icon="solar:user-bold" className="w-4 h-4 text-blue-500" />
                        {t("UserRegister.Nombre")}
                      </span>
                      <Input
                        value={userSelected?.name}
                        onValueChange={(e) =>
                          setUserSelected((prev) => ({
                            ...prev,
                            name: e,
                          }))
                        }
                        type="text"
                        placeholder={t("UserRegister.Nombre")}
                        size="lg"
                        variant="flat"
                        className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl transition-colors duration-200 focus:border-blue-500 group-hover:border-blue-500"
                      />
                    </label>
                  </div>
                  <div className="relative group">
                    <label className="flex flex-col space-y-2">
                      <span className="text-sm font-medium text-slate-600 dark:text-slate-400 flex items-center gap-2">
                        <Icon icon="mdi:text-box" className="w-4 h-4 text-purple-500" /> {t("UserRegister.Apellido")}
                      </span>
                      <Input
                        value={userSelected?.lastName}
                        onValueChange={(e) =>
                          setUserSelected((prev) => ({
                            ...prev,
                            lastName: e,
                          }))
                        }
                        type="text"
                        placeholder={t("UserRegister.Apellido")}
                        size="lg"
                        variant="flat"
                        className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl transition-colors duration-200 focus:border-purple-500 group-hover:border-purple-500"
                      />
                    </label>
                  </div>
                </div>
                {/* Email y Roles */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="relative group">
                    <label className="flex flex-col space-y-2">
                      <span className="text-sm font-medium text-slate-600 dark:text-slate-400 flex items-center gap-2">
                        <Icon icon="solar:letter-bold" className="w-4 h-4 text-emerald-500" /> {t("UserRegister.Email")}
                      </span>
                      <Input
                        value={userSelected?.email}
                        onValueChange={(e) =>
                          setUserSelected((prev) => ({
                            ...prev,
                            email: e,
                          }))
                        }
                        type="email"
                        placeholder={t("UserRegister.Email")}
                        size="lg"
                        variant="flat"
                        className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl transition-colors duration-200 focus:border-emerald-500 group-hover:border-emerald-500"
                      />
                    </label>
                  </div>
                  <div className="relative group">
                    <label className="flex flex-col space-y-2">
                      <span className="text-sm font-medium text-slate-600 dark:text-slate-400 flex items-center gap-2">
                        <Icon icon="mdi:tag-outline" className="w-4 h-4 text-orange-500" /> {t("UserRegister.Roles")}
                      </span>
                      <MultiColorSelect
                        options={groupOptions}
                        value={groupOptions.filter((opt) => userSelected.roles?.includes(opt.value))}
                        onChange={(selectedOptions) => {
                          const newRoles = selectedOptions?.map((opt) => opt.value) || [];
                          setUserSelected((prev) => ({ ...prev, roles: newRoles }));
                        }}
                        placeholder={t("UserRegister.Roles")}
                        showError
                        isRequired
                      />
                    </label>
                  </div>
                </div>
              </form>
            </div>
          </div>
        }
        footer={<TextButton typeButton="edit" onPress={() => editUser()} />}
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
        description={<Trans i18nKey="common:Comunes.ConfirmActionModal.EliminarElemento" values={{ name: userSelected.name }} components={{ strong: <strong /> }} />}
        textToConfirm={userSelected.name}
        onConfirm={() => deleteUser()}
        onCancel={closeModalDelete}
      />

      {/* Modal con datos de usuario */}
      <UserCreatedModal
        isOpen={isUserCreatedModalOpen}
        onClose={() => {
          handleCloseEditModal();
        }}
        username={createdUsername}
        temporaryPassword={createdPassword}
      />

      {/* Modal de advertencia de guardar información del usuario */}
      <ConfirmActionModal
        isOpen={isOpenUnsavedWarning}
        onOpenChange={onOpenChangeUnsavedWarning}
        title={
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl">
              <Icon icon="heroicons:exclamation-triangle" className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-xl text-slate-800 dark:text-slate-100">{t("UserRegister.ModalWarning.Advertencia")}</h2>
            </div>
          </div>
        }
        description={t("UserRegister.ModalWarning.Descripcion")}
        confirmText={t("UserRegister.ModalWarning.Confirmar")}
        cancelText={t("UserRegister.ModalWarning.Cancelar")}
        onConfirm={handleDiscardChanges}
        onCancel={handleContinueEditing}
      />
    </>
  );
}
