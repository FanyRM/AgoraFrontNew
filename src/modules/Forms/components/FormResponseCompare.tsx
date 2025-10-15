import { ColumnDefinition, GenericTable } from "@components/GenericTable";
import { FieldTypeEnum, StaticFieldDTO } from "shared/interfaces/CustomFieldInterfaces";
import { GenericInput } from "@components/GenericInput";
import { Icon } from "@iconify/react/dist/iconify.js";
import { ReactNode, useEffect, useMemo, useState } from "react";
import { FieldDTO, ResponseDTO } from "@modules/responses/types/ResponseTypes";
import { useFormFieldsAPI } from "@api/endpoints/formFields.api";
import { useResponsesAPI } from "@api/endpoints/Responses.api";
import { useTranslation } from "react-i18next";
import { useFormAPI } from "@api/endpoints/form.api";
import { FormProgrammedDTO } from "../types/FormInterfaces";
import { ChipTag } from "@components/ChipTag";
import { getLaunchTypeColor, getLaunchTypeTranslationKey, LaunchType } from "../types/FormTypes";
import { SelectOption } from "shared/interfaces/DatatypeInterfaces";
import { GenericSelect } from "@components/GenericSelect";
import { useDisclosure } from "@heroui/react";
import { FormFeedbackModal } from "./FormFeedbackModal";

interface FormResponseCompareProps {
  formId: string;
}

export function FormResponseCompare({ formId }: FormResponseCompareProps) {
  const { t } = useTranslation(["form", "common"]);
  const { getAllFormFieldsById } = useFormFieldsAPI();
  const { GetResponses } = useResponsesAPI();
  const { getAllFormsProgrammed } = useFormAPI();

  const [columnsTable, setColumnsTable] = useState<ColumnDefinition[]>([]);
  const [responsesData, setResponsesData] = useState<ResponseDTO[]>([]);
  const [formsProgrammed, setFormsProgrammed] = useState<FormProgrammedDTO[]>([]);
  const [folioSelected, setFolioSelected] = useState<SelectOption | null>(null);
  const { isOpen: isFeedbackOpen, onOpen: openFeedbackModal, onOpenChange: toggleFeedbackModal, onClose: closFeedbackModal } = useDisclosure();
  const [modalFiles, setModalFiles] = useState<FieldDTO[]>([]);
  useEffect(() => {
    if (formId) {
      loadData(formId);
      fetchData();
    }
  }, [formId]);

  useEffect(() => {
    if (formId && formsProgrammed.length > 0) {
      getFieldsSchema(formId);
    }
  }, [formId, formsProgrammed]);

  const fetchData = async () => {
    try {
      const response = await getAllFormsProgrammed(formId);
      setFormsProgrammed(response.data.response);
    } catch (error) {}
  };

  const loadData = async (formId: string) => {
    const responses = await GetResponses(formId);
    setResponsesData(responses.data.response || []);
  };

  const folioFiltered = useMemo(() => {
    if (!responsesData || !formsProgrammed) return [];

    return responsesData
      .map((res: ResponseDTO) => {
        const form = formsProgrammed.find((fp) => fp.id === res.formProgrammedId);
        if (!form) return null;
        const launchTypeText = t(getLaunchTypeTranslationKey(form.launchType));
        return {
          value: form.folio,
          label: `${form.folio} (${launchTypeText})`,
        };
      })
      .filter(Boolean) as SelectOption[];
  }, [responsesData, formsProgrammed]);

  const getFieldsSchema = async (formId: string) => {
    const schemaFieldsResponse = await getAllFormFieldsById(formId);
    console.log("schemaFieldsResponse", schemaFieldsResponse);
    const fieldsBase: StaticFieldDTO[] = schemaFieldsResponse.data.response;

    const schemaFieldsOptions: ColumnDefinition[] = fieldsBase.map((x: StaticFieldDTO) => ({
      name: x.name,
      uid: "field" + x.type + "-" + x.id,
      sortable: true,
    }));

    const generalColumns: ColumnDefinition[] = [
      { name: t("form:FormList.LaunchFolio"), uid: "programmedFolio", sortable: true },
      { name: t("form:FormLaunch.TypeForm"), uid: "typeForm", sortable: true },
      { name: t("common:Comunes.Campos.Participant"), uid: "responsiblePerson", sortable: true },
    ];
    //comparar sobre el enum
    const hasRetroForm = formsProgrammed.some((fp) => fp.launchType === LaunchType.AssignedWithFeedback);

    if (hasRetroForm) {
      console.log("entro");
      generalColumns.push({
        name: t("form:FormList.Retro"),
        uid: "retro",
        sortable: true,
      });
    }
    console.log("generalColumns", generalColumns);
    setColumnsTable([...generalColumns, ...schemaFieldsOptions]);
  };

  const selectedForms = useMemo(() => {
    if (!folioSelected) return [];
    const form = formsProgrammed.find((fp) => fp.folio === folioSelected.value);
    return form ? [form] : [];
  }, [folioSelected, formsProgrammed]);

  //se agrega la columna de retro

  const renderCell = (response: ResponseDTO, columnKey: string): ReactNode => {
    if (columnKey === "programmedFolio") return response.formProgrammedFolio || "";
    if (columnKey === "responsiblePerson") return response.participantName || "";
    if (columnKey === "typeForm") {
      const match = formsProgrammed.find((f) => f.id === response.formProgrammedId);
      if (match) {
        const chipColor = getLaunchTypeColor(match.launchType);
        const chipText = t(getLaunchTypeTranslationKey(match.launchType));
        return (
          <ChipTag sColor={chipColor}>
            <span className="w-[100px] text-center">{chipText}</span>
          </ChipTag>
        );
      }
      return "";
    }
    // Nueva columna "retro"
    if (columnKey === "retro") {
      const match = formsProgrammed.find((f) => f.id === response.formProgrammedId);
      if (match?.launchType === 4) {
        return (
          <button
            className="p-1 hover:bg-gray-100 rounded"
            onClick={() => {
              console.log("preisonarse", response.fields);
              const mapped: FieldDTO[] = response.fields.map((f) => ({
                id: f.id,
                name: f.name,
                type: f.type,
                value: f.value,
                catalogId: f.catalogId,
                isRequired: f.isRequired,
                isActive: f.isActive,
                fieldVariation: f.fieldVariation,
              }));

              console.log("mapped fields", mapped);

              setModalFiles(mapped);
              openFeedbackModal();
            }}
          >
            <Icon icon="mdi:information-outline" width={24} height={24} className="text-blue-600" />
          </button>
        );
      }
      return "";
    }
    if (columnKey.startsWith("field")) {
      const parts = columnKey.split("-");
      const fieldType = parts[0].replace("field", "");
      const fieldId = parts[1];
      const field = response.fields.find((f) => f.id === fieldId);

      if (!field && fieldType !== FieldTypeEnum.Boolean.toString()) return "";

      if (fieldType === FieldTypeEnum.Boolean.toString()) {
        return field && field.value === "true" ? (
          <Icon icon="mdi:check-circle-outline" color="green" width="24" height="24" />
        ) : (
          <Icon icon="mdi:close-circle-outline" color="red" width="24" height="24" />
        );
      } else if (field?.type === FieldTypeEnum.Image || field?.type === FieldTypeEnum.Archive) {
        return <GenericInput fieldOrigin={field} fieldsInfoEdited={[]} setFieldsInfoEdited={() => {}} isEditable={false} tableMode={true} />;
      } else {
        return field?.value || "";
      }
    }
    return "";
  };

  const filteredResponses = useMemo(() => {
    return responsesData.filter((res) => {
      const matchForm = res.formId === formId;
      const matchFolio = !folioSelected ? true : folioSelected.value === res.formProgrammedFolio;
      return matchForm && matchFolio;
    });
  }, [responsesData, formId, folioSelected]);

  const infoItems = selectedForms.flatMap((form) =>
    [
      form?.launchDate && {
        icon: "heroicons:play",
        label: t("FormValidateAccessPublic.FormInfo.FechaInicio"),
        value: (
          <span>
            {new Date(form.launchDate).toLocaleDateString()} {new Date(form.launchDate).toLocaleTimeString([], { hour12: true })}
          </span>
        ),
        color: "text-emerald-600",
      },
      form?.closeDate && {
        icon: "heroicons:stop",
        label: t("FormValidateAccessPublic.FormInfo.FechaCierre"),
        value: (
          <span>
            {new Date(form.closeDate).toLocaleDateString()} {new Date(form.closeDate).toLocaleTimeString([], { hour12: true })}
          </span>
        ),
        color: "text-red-600",
      },
    ].filter(Boolean),
  );

  return (
    <>
      {/* Fila con Select y Cards */}
      <div className="flex gap-6 w-full">
        <div className="w-1/3">
          <GenericSelect value={folioSelected} onChange={setFolioSelected} options={folioFiltered!} placeholder={t("form:FormList.SelectFolio")} />
        </div>
        {/* Mostrado de fechas al seccionar una asignacion */}
        {infoItems.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {infoItems.map((item, index) => (
              <div
                key={index}
                className="bg-white/60 dark:bg-[#18191a] border border-slate-200/30 dark:border-slate-700/30 rounded-lg p-3 transition-all duration-300 hover:shadow-lg"
              >
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-md bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 flex items-center justify-center shadow-sm flex-shrink-0">
                    <Icon icon={item!.icon} className={`w-3 h-3 ${item!.color}`} />
                  </div>
                  <div className="flex-1 flex justify-between items-center min-w-0">
                    <p className="text-sm font-medium text-slate-600 dark:text-slate-400 truncate max-w-[60%]">{item!.label}</p>
                    <p className="text-base font-semibold text-slate-800 dark:text-slate-200 ml-2">{item!.value}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {columnsTable.length > 0 && (
        <div className="overflow-x-auto mt-7">
          <div className="min-w-max flex flex-col gap-4">
            <GenericTable data={filteredResponses || []} columns={columnsTable} renderCell={renderCell} />
          </div>
        </div>
      )}
      {/* Modal para ver las credenciales del formulario asignado */}
      <FormFeedbackModal isOpen={isFeedbackOpen} onOpenChange={toggleFeedbackModal} onCloseChange={closFeedbackModal} data={modalFiles} />
    </>
  );
}
