import { ActionButton } from "@components/ActionButton";
import { addToast, Input, useDisclosure, Card, CardBody, Divider } from "@heroui/react";
import { CatalogDTO, CatalogRequest, UpdateCatalogValuesRequest } from "shared/interfaces/CatalogsInterfaces";
import { ChipTag } from "@components/ChipTag";
import { ConfirmActionModal } from "@components/ConfirmActionModal";
import { ExpandableFormCard } from "@components/ExpandableFormCard";
import { GenericCard } from "@components/GenericCard";
import { GenericModal } from "@components/GenericModal";
import { GenericTable } from "@components/GenericTable";
import { Icon } from "@iconify/react/dist/iconify.js";
import { ReactNode, useEffect, useRef, useState } from "react";
import { TextButton } from "@components/TextButton";
import { useTenantCatalogsAPI } from "@api/endpoints/tenantCatalogs";
import { Trans, useTranslation } from "react-i18next";
import { ColorVariant } from "shared/interfaces/ColorInterfaces";
import { TagDTO } from "@modules/forms/types/FormTypes";
import { RenderTags } from "@components/RenderTagsProps";

export interface CatalogValues {
  id: string;
  value: string;
}

export function CatalogsConfiguration() {
  const { t } = useTranslation(["tenant", "common"]);
  const { createTenantCatalog, getAllTenantCatalogs, deleteTenantCatalog, updateTenantCatalogValues } = useTenantCatalogsAPI();
  
  // Modal controls
  const { isOpen: isOpenDeleteCatalog, onOpen: onOpenDeleteCatalog, onOpenChange: onOpenChangeDeleteCatalog, onClose: onCloseDeleteCatalog } = useDisclosure();
  const { isOpen: isOpenEditCatalog, onOpen: onOpenEditCatalog, onClose: onCloseEditCatalog } = useDisclosure();
  const { isOpen: isOpenUnsavedWarning, onOpen: onOpenUnsavedWarning, onOpenChange: onOpenChangeUnsavedWarning, onClose: onCloseUnsavedWarning } = useDisclosure();
  
  // State variables
  const [newCatalog, setNewCatalog] = useState<string>("");
  const [newCatalogOption, setNewCatalogOption] = useState<string>("");
  const [catalogsList, setCatalogsList] = useState<CatalogDTO[]>([]);
  const [catalogToDelete, setCatalogToDelete] = useState<Record<string, string>>();
  const [catalogEdit, setCatalogEdit] = useState<CatalogDTO>();
  const [catalogEditValues, setCatalogEditValues] = useState<CatalogValues[]>();
  const [updateTable, setUpdateTable] = useState<boolean>(false);
  const [isCatalogFormExpanded, setIsCatalogFormExpanded] = useState(false);
  const [originalCatalogValues, setOriginalCatalogValues] = useState<CatalogValues[]>();
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const pendingCloseRef = useRef(false);

  const isCatalogFormValid = newCatalog.trim() !== "";

  // Effects
  useEffect(() => {
    getCatalogList();
  }, []);

  useEffect(() => {
    getCatalogList();
  }, [updateTable]);

  // Función para comparar arrays de valores
  const arraysEqual = (a: CatalogValues[], b: CatalogValues[]) => {
    if (a.length !== b.length) return false;
    const sortedA = [...a].sort((x, y) => x.value.localeCompare(y.value));
    const sortedB = [...b].sort((x, y) => x.value.localeCompare(y.value));
    return sortedA.every((item, index) => item.value === sortedB[index].value);
  };

  const convertToTagDTO = (values: string[]): TagDTO[] => {
    return values.map((value, index) => ({
      id: index.toString(),
      name: value,
      color: "generic" as ColorVariant,
    }));
  };

  // Detectar cambios no guardados
  useEffect(() => {
    if (originalCatalogValues && catalogEditValues) {
      const hasChanges = !arraysEqual(originalCatalogValues, catalogEditValues);
      setHasUnsavedChanges(hasChanges);
    }
  }, [catalogEditValues, originalCatalogValues]);

  // API Functions
  const getCatalogList = async () => {
    const response = await getAllTenantCatalogs();
    const responseData = response.data.response;
    setCatalogsList(responseData || []);
  };

  const handleSubmitCatalog = async () => {
    if (newCatalog != "") {
      const catalog: CatalogRequest = {
        name: newCatalog.trim(),
        values: [],
      };
      await createTenantCatalog(catalog);
      setNewCatalog("");
      setIsCatalogFormExpanded(false);
      setUpdateTable(!updateTable);
      addToast({
        title: t("common:Comunes.Respuestas.OperacionExitosa"),
        description: t("CatalogsConfiguration.Toaster.CatalogoAgregado"),
        color: "success",
      });
      return;
    }
    addToast({
      title: t("common:Comunes.Respuestas.InformacionSistema"),
      description: t("CatalogsConfiguration.Toaster.FaltanDatos"),
      color: "primary",
    });
  };

  const handleCancelCatalog = () => {
    setNewCatalog("");
  };

  const handleSubmitOption = async () => {
    if (newCatalogOption !== "") {
      const isOptionExists = catalogEditValues?.some((option) => option.value.trim() === newCatalogOption.trim());
      if (!isOptionExists) {
        const newIdTemporal = new Date().getTime().toString();
        const option = {
          id: newIdTemporal,
          value: newCatalogOption,
        };
        setNewCatalogOption("");
        setCatalogEditValues([...(catalogEditValues || []), option]);
      } else {
        addToast({
          title: t("common:Comunes.Respuestas.InformacionSistema"),
          description: t("CatalogsConfiguration.Toaster.ValoresDuplicados"),
          color: "primary",
        });
      }
      return;
    }
    addToast({
      title: t("common:Comunes.Respuestas.InformacionSistema"),
      description: t("CatalogsConfiguration.Toaster.FaltanDatosValor"),
      color: "primary",
    });
  };

  const handleSubmitCatalogOptions = async () => {
    if (catalogEditValues && catalogEdit?.id != undefined) {
      let data: UpdateCatalogValuesRequest = { values: catalogEditValues?.map((x) => x.value) };
      await updateTenantCatalogValues(catalogEdit?.id, data);
      addToast({
        title: t("common:Comunes.Respuestas.OperacionExitosa"),
        description: t("CatalogsConfiguration.Toaster.ValoresGuardados"),
        color: "success",
      });
      setUpdateTable(!updateTable);
      setHasUnsavedChanges(false);
      setOriginalCatalogValues(undefined);
      onCloseEditCatalog();
      return;
    }
  };

  const deleteCatalog = async (catalogId: string) => {
    try {
      await deleteTenantCatalog(catalogId);
      addToast({
        title: t("common:Comunes.Respuestas.OperacionExitosa"),
        description: t("CatalogsConfiguration.Toaster.CatalogoEliminado"),
        color: "success",
      });
      setUpdateTable(!updateTable);
    } catch { }
  };

  const openDeleteCatalogModal = (id: string, name: string) => {
    setCatalogToDelete({ id, name });
    onOpenDeleteCatalog();
  };

  const openEditCatalogModal = (catalog: CatalogDTO) => {
    let values = catalog.values.map((value, index) => ({
      id: (index + 1).toString(),
      value: value,
    }));
    setCatalogEditValues(values);
    setOriginalCatalogValues([...values]);
    setCatalogEdit(catalog);
    setHasUnsavedChanges(false);
    onOpenEditCatalog();
  };

  const deleteOption = (id: string) => {
    setCatalogEditValues((prevValues) => {
      const updatedValues = prevValues?.filter((x) => x.id !== id);
      return updatedValues;
    });
    addToast({
      title: t("common:Comunes.Respuestas.OperacionExitosa"),
      description: t("CatalogsConfiguration.Toaster.ValorEliminado"),
      color: "success",
    });
  };

  // Modal handling functions
  const handleCloseEditModal = () => {
    if (hasUnsavedChanges) {
      pendingCloseRef.current = true;
      onOpenUnsavedWarning();
    } else {
      closeEditModalDirectly();
    }
  };

  const closeEditModalDirectly = () => {
    setHasUnsavedChanges(false);
    setOriginalCatalogValues(undefined);
    setCatalogEditValues(undefined);
    setCatalogEdit(undefined);
    setNewCatalogOption("");
    pendingCloseRef.current = false;
    onCloseEditCatalog();
  };

  const handleDiscardChanges = () => {
    onCloseUnsavedWarning();
    closeEditModalDirectly();
  };

  const handleContinueEditing = () => {
    pendingCloseRef.current = false;
    onCloseUnsavedWarning();
  };

  // Table configuration
  const columns = [
    { name: t("common:Comunes.Campos.Nombre"), uid: "name", sortable: true },
    { name: t("common:Comunes.Campos.Valores"), uid: "noData", sortable: true },
    { name: t("common:Comunes.Campos.Valores"), uid: "data", sortable: true },
    { name: t("common:Comunes.Campos.Acciones"), uid: "actions" },
  ];

  const columnsEdit = [
    { name: t("common:Comunes.Campos.Nombre"), uid: "value", sortable: true },
    { name: t("common:Comunes.Campos.Acciones"), uid: "actions" },
  ];

  const renderCell = (field: CatalogDTO, columnKey: string): ReactNode => {
    const cellValue = field[columnKey as keyof CatalogDTO];
    switch (columnKey) {
      case "data":
        if (field.values.length === 0) {
          return <ChipTag children={t("CatalogsConfiguration.SinDatos")} sColor={"red"} />;
        }
        const tagsData = convertToTagDTO(field.values);
        return <RenderTags tagsList={tagsData} maxSize={5} />;
      case "noData":
        return <>{field.values.length > 0 ? field.values.length : 0}</>;
      case "actions":
        return (
          <div className="flex gap-2 justify-center">
            <ActionButton typeButton="edit" onPress={() => openEditCatalogModal(field)} />
            <ActionButton typeButton="delete" onPress={() => openDeleteCatalogModal(field.id, field.name)} />
          </div>
        );
      default:
        return cellValue as ReactNode;
    }
  };

  const renderCellEdit = (field: CatalogValues, columnKey: string): ReactNode => {
    const cellValue = field[columnKey as keyof CatalogValues];
    switch (columnKey) {
      case "actions":
        return (
          <div className="flex gap-2 justify-center">
            <ActionButton typeButton="delete" onPress={() => deleteOption(field.id)} />
          </div>
        );
      default:
        return cellValue as ReactNode;
    }
  };

  // Enhanced Modal Components
  const modalTitle = (
    <div className="flex items-center gap-3 md:gap-4 px-2">
      <div className="w-8 h-8 md:w-10 md:h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
        <Icon icon="fluent:text-bullet-list-square-edit-20-regular" className="w-4 h-4 md:w-5 md:h-5 text-white" />
      </div>
      <div className="flex-1">
        <h2 className="text-lg md:text-xl font-bold text-gray-900 dark:text-gray-100">{t("CatalogsConfiguration.EditarValores")}</h2>
        {hasUnsavedChanges && (
          <div className="flex items-center gap-1 text-orange-500 text-xs md:text-sm">
            <Icon icon="heroicons:exclamation-triangle" className="w-3 h-3 md:w-4 md:h-4" />
            <span>{t("CatalogsConfiguration.ModalCatalogos.CambiosNoGuardados")}</span>
          </div>
        )}
      </div>
    </div>
  );

  const modalBody = (
    <div className="space-y-4 md:space-y-6 px-3 md:px-6">
      {/* Información del catálogo */}
      <Card className="bg-gradient-to-r from-slate-50 to-gray-50 dark:from-slate-900/50 dark:to-gray-900/50 border-0 shadow-sm">
        <CardBody className="py-3 md:py-5 px-3 md:px-5">
          {/* Desktop Layout */}
          <div className="hidden lg:flex items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/50 rounded-xl flex items-center justify-center">
                <Icon icon="fluent:text-bullet-list-square-20-regular" className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">{t("CatalogsConfiguration.NombreCatalogo")}</p>
                <h3 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-gray-100">{catalogEdit?.name}</h3>
              </div>
            </div>
            <div className="flex items-center gap-4 flex-1 max-w-md">
              <Input
                value={newCatalogOption}
                onValueChange={(e) => setNewCatalogOption(e)}
                type="text"
                label={t("CatalogsConfiguration.NombreRegistro")}
                labelPlacement="outside"
                placeholder={t("CatalogsConfiguration.NombreRegistro")}
                startContent={<Icon icon="tabler:edit" className="w-4 h-4 text-gray-500" />}
              />
            </div>
            <div className="flex justify-end">
              <TextButton typeButton="add" onPress={handleSubmitOption} />
            </div>
          </div>
          
          {/* Mobile Layout */}
          <div className="lg:hidden space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/50 rounded-xl flex items-center justify-center">
                <Icon icon="fluent:text-bullet-list-square-20-regular" className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-gray-500 dark:text-gray-400">{t("CatalogsConfiguration.NombreCatalogo")}</p>
                <h3 className="text-lg md:text-xl font-bold text-gray-900 dark:text-gray-100">{catalogEdit?.name}</h3>
              </div>
            </div>
            <div className="flex gap-2 items-center">
              <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/50 rounded-xl flex items-center justify-center">
                <Icon icon="tabler:edit" className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              </div>
              <div className="flex-1">
                <Input 
                  value={newCatalogOption} 
                  onValueChange={(e) => setNewCatalogOption(e)} 
                  type="text" 
                  placeholder={t("CatalogsConfiguration.NombreRegistro")} 
                  size="sm" 
                />
              </div>
              <TextButton typeButton="add" onPress={handleSubmitOption} />
            </div>
          </div>
        </CardBody>
      </Card>
      
      <Divider />
      
      {/* Tabla de valores */}
      <div className="space-y-1">
        <div className="">
          <GenericCard sClassExtra="flex-grow">
            <GenericTable
              data={catalogEditValues || []}
              columns={columnsEdit}
              initialVisibleColumns={["value", "actions"]}
              renderCell={renderCellEdit}
              searchField="value"
              defaultRowsPerPage={5}
              defaultSortColumn="value"
              defaultSortDirection="ascending"
            />
          </GenericCard>
        </div>
        {catalogEditValues && catalogEditValues.length === 0 && (
          <div className="p-6 text-center text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
            <Icon icon="heroicons:inbox" className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p className="text-sm">{t("CatalogsConfiguration.SinValores")}</p>
          </div>
        )}
      </div>
    </div>
  );

  const modalFooter = (
    <div className="flex justify-end gap-2 px-3 md:px-6 py-3 md:py-0">
      <TextButton typeButton="save" onPress={handleSubmitCatalogOptions} isDisabled={!hasUnsavedChanges} />
    </div>
  );

  return (
    <>
      {/* Formulario expandible */}
      <ExpandableFormCard
        title={t("CatalogsConfiguration.AddNewCatalog")}
        expandedDescription={t("common:Comunes.CompleteInfo")}
        collapsedDescription={t("common:Comunes.ClickToExpand")}
        iconType="Catalog"
        submitText={t("common:Comunes.Acciones.Agregar")}
        cancelText={t("common:Comunes.ConfirmActionModal.Cancelar")}
        onSubmit={handleSubmitCatalog}
        onCancel={handleCancelCatalog}
        isSubmitDisabled={!isCatalogFormValid}
        isExpanded={isCatalogFormExpanded}
        onToggleExpanded={setIsCatalogFormExpanded}
        maxHeight="300px"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Icon icon="fluent:text-bullet-list-square-20-regular" className="w-4 h-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{t("CatalogsConfiguration.NombreCatalogo")}</span>
          </div>
          <Input
            value={newCatalog}
            onValueChange={(e) => {
              setNewCatalog(e.replace(/\s+/g, " ").trimStart());
            }}
            type="text"
            placeholder={t("CatalogsConfiguration.NombreCatalogo")}
            labelPlacement="outside"
            isRequired
            classNames={{
              inputWrapper: "border border-gray-300 dark:border-gray-600 focus-within:border-blue-500 bg-white dark:bg-gray-800 transition-colors duration-200",
              input: "text-black dark:text-white placeholder:text-gray-400",
            }}
          />
          <div className="p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg border-l-4 border-amber-400">
            <div className="flex items-center gap-2">
              <Icon icon="heroicons:exclamation-triangle" className="w-4 h-4 text-amber-600" />
              <p className="text-xs text-amber-800 dark:text-amber-200">* {t("common:Comunes.NombreInmutable")}</p>
            </div>
          </div>
        </div>
      </ExpandableFormCard>

      {/* Tabla principal */}
      <GenericCard sClassExtra="flex-grow">
        <GenericTable
          data={catalogsList}
          columns={columns}
          initialVisibleColumns={["name", "noData", "data", "actions"]}
          renderCell={renderCell}
          searchField="name"
          defaultRowsPerPage={10}
          defaultSortColumn="name"
          defaultSortDirection="ascending"
        />
      </GenericCard>

      {/* Enhanced Delete Modal */}
      {catalogToDelete && (
        <ConfirmActionModal
          isOpen={isOpenDeleteCatalog}
          onOpenChange={onOpenChangeDeleteCatalog}
          title={
            <div className="flex items-center gap-3 md:gap-4 px-2">
              <div className="w-8 h-8 md:w-10 md:h-10 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg">
                <Icon icon="heroicons:trash" className="w-4 h-4 md:w-5 md:h-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg md:text-xl font-bold text-gray-900 dark:text-gray-100">{t("common:Comunes.ConfirmActionModal.Eliminar")}</h2>
                <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400">{t("CatalogsConfiguration.ConfirmarEliminacion")}</p>
              </div>
            </div>
          }
          description={<Trans i18nKey="common:Comunes.ConfirmActionModal.EliminarElemento" values={{ name: catalogToDelete.name }} components={{ strong: <strong className="font-bold text-red-600 dark:text-red-400" /> }} />}
          textToConfirm={catalogToDelete.name}
          onConfirm={() => {
            deleteCatalog(catalogToDelete.id);
          }}
          onCancel={onCloseDeleteCatalog}
        />
      )}

      {/* Enhanced Edit Modal */}
      <GenericModal
        isOpen={isOpenEditCatalog}
        onOpenChange={(open) => {
          if (!open) {
            handleCloseEditModal();
          }
        }}
        title={modalTitle}
        body={modalBody}
        footer={modalFooter}
      />

      {/* Enhanced Unsaved Changes Warning Modal */}
      <ConfirmActionModal
        isOpen={isOpenUnsavedWarning}
        onOpenChange={onOpenChangeUnsavedWarning}
        title={
          <div className="flex items-center gap-3 md:gap-4 px-2">
            <div className="w-8 h-8 md:w-10 md:h-10 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg">
              <Icon icon="heroicons:exclamation-triangle" className="w-4 h-4 md:w-5 md:h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg md:text-xl font-bold text-gray-900 dark:text-gray-100">{t("CatalogsConfiguration.ModalCatalogos.CambiosNoGuardados")}</h2>
              <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400">{t("CatalogsConfiguration.ModalCatalogos.AdvertenciaCambios")}</p>
            </div>
          </div>
        }
        description={t("CatalogsConfiguration.ModalCatalogos.Descripcion")}
        confirmText={t("CatalogsConfiguration.ModalCatalogos.ConfirmarDescartar")}
        cancelText={t("CatalogsConfiguration.ModalCatalogos.Cancelar")}
        onConfirm={handleDiscardChanges}
        onCancel={handleContinueEditing}
      />
    </>
  );
}