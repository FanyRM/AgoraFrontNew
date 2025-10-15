import { useFormFieldsAPI } from "@api/endpoints/formFields.api";
import { ActionButton } from "@components/ActionButton";
import { ConfirmActionModal } from "@components/ConfirmActionModal";
import { Tab } from "@headlessui/react";
import { DragDropContext, Draggable, Droppable } from "@hello-pangea/dnd";
import { addToast, useDisclosure } from "@heroui/react";
import { Icon } from "@iconify/react/dist/iconify.js";
import { createTempField, getFieldsToShow, getPredefinedFields, getTranslatedOptions, reorder, validateField } from "@modules/forms/components/FormEditHelper";
import {
  CustomFieldDTO,
  FieldTypeEnum,
  FieldVariationTypeEnum,
  getFieldVariationTranslationKey,
  NewFormFieldDTO,
  TagDTO,
  UpdateFormFieldRequest,
} from "@modules/forms/types/FormTypes";
import { ArrowDown, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Eye, EyeOff, GripVertical, MousePointer2, Plus, Sparkles, Upload } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Trans, useTranslation } from "react-i18next";
import { generateId, getTypeIcon } from "shared/functions/FormFunctions";
import { CatalogDTO } from "shared/interfaces/CatalogsInterfaces";
import { ReorderFormFieldsRequest } from "shared/interfaces/CustomFieldInterfaces";
import { SelectOption } from "shared/interfaces/DatatypeInterfaces";
import { FormFieldEditor } from "./FormFieldEditor";

interface FormEditProps {
  formId: string;
  formData: any;
  tags: TagDTO[];
  catalogValues: CatalogDTO[];
  refetchFormData: () => Promise<void>;
}

interface SectionOrder {
  [sectionName: string]: number;
}

interface TabInfo {
  key: string;
  label: string;
  count: number;
  icon: any;
  order: number;
}

interface SectionConfig {
  mode: "general" | "specific";
  generalSectionName: string;
  autoSwitchToSection: boolean;
  autoFocusNewFields: boolean;
}

export function FormEdit({ formId, catalogValues }: FormEditProps) {
  const { t } = useTranslation(["form", "common"]);
  const { getAllFormFieldsById, createFormField, updateFormField, updateFormFieldsOrder, deleteSchemaFieldById, getByIdFormVariations } = useFormFieldsAPI();
  const { isOpen, onOpen, onOpenChange, onClose } = useDisclosure();
  const [formFields, setFormFields] = useState<CustomFieldDTO[]>([]);
  const [fieldToDelete, setFieldToDelete] = useState<Record<string, string>>();
  const [collapsedFields, setCollapsedFields] = useState(new Set<string>());
  const [editingFields, setEditingFields] = useState(new Set<string>());
  const [sidebarVisible, setSidebarVisible] = useState<boolean>(true);
  const [savingOrder, setSavingOrder] = useState<boolean>(false);

  const [sectionOptions, setSectionOptions] = useState<SelectOption[]>([]);
  const [subSectionOptions, setSubSectionOptions] = useState<SelectOption[]>([]);

  const [activeTab, setActiveTab] = useState<string>("all");
  const tabListRef = useRef<HTMLDivElement>(null);
  const [showLeftButton, setShowLeftButton] = useState<boolean>(false);
  const [showRightButton, setShowRightButton] = useState<boolean>(false);

  const [sectionOrder, setSectionOrder] = useState<SectionOrder>({});
  const [sectionFilter,] = useState<string | null>(null);
  const [lastCreatedFieldId, setLastCreatedFieldId] = useState<string | null>(null);
  const [expandedSections, setExpandedSections] = useState({
    predefinedFields: true,
    actions: true,
    filters: true,
    sectionManager: false,
    configuration: false,
  });
  const [fieldVariationOptionsMap, setFieldVariationOptionsMap] = useState<Record<string, SelectOption[]>>({});

  const [sectionConfig] = useState<SectionConfig>({
    mode: "specific",
    generalSectionName: "all",
    autoSwitchToSection: true,
    autoFocusNewFields: true,
  });

  const fieldRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const previousFieldPositions = useRef<{ [key: string]: string }>({});

  const setFieldRef = useCallback((fieldId: string, element: HTMLDivElement | null) => {
    if (element) {
      fieldRefs.current[fieldId] = element;
    } else {
      delete fieldRefs.current[fieldId];
    }
  }, []);

  const scrollToField = useCallback(
    (fieldId: string, retryCount = 0) => {
      if (!sectionConfig.autoFocusNewFields) return;

      const maxRetries = 6;
      const retryDelay = 100;
      const performScroll = () => {
        const fieldElement = fieldRefs.current[fieldId];
        if (fieldElement) {
          const rect = fieldElement.getBoundingClientRect();
          const isInDOM = rect.width > 0 && rect.height > 0;
          if (!isInDOM && retryCount < maxRetries) {
            setTimeout(() => scrollToField(fieldId, retryCount + 1), retryDelay);
            return;
          }

          const scrollOptions: ScrollIntoViewOptions = {
            behavior: "smooth",
            block: "center",
            inline: "nearest",
          };

          try {
            fieldElement.scrollIntoView(scrollOptions);
            setTimeout(() => {
              const newRect = fieldElement.getBoundingClientRect();
              const isVisible = newRect.top >= 0 && newRect.bottom <= window.innerHeight;
              if (!isVisible && retryCount < maxRetries - 2) {
                fieldElement.scrollIntoView({
                  behavior: "auto",
                  block: "center",
                });
              }
            }, 200);
            setTimeout(() => {
              if (lastCreatedFieldId === fieldId) {
                setLastCreatedFieldId(null);
              }
            }, 800);
          } catch (error) { }
        } else if (retryCount < maxRetries) {
          setTimeout(() => scrollToField(fieldId, retryCount + 1), retryDelay);
        } else {
          if (lastCreatedFieldId === fieldId) {
            setLastCreatedFieldId(null);
          }
        }
      };

      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
      scrollTimeoutRef.current = setTimeout(performScroll, 50);
    },
    [lastCreatedFieldId, sectionConfig.autoFocusNewFields],
  );

  const handleScroll = useCallback(() => {
    if (tabListRef.current) {
      const { scrollLeft, scrollWidth, offsetWidth } = tabListRef.current;
      setShowLeftButton(scrollLeft > 0);
      setShowRightButton(Math.floor(scrollLeft + offsetWidth) < scrollWidth);
    }
  }, [setShowLeftButton, setShowRightButton]);

  const scrollLeft = useCallback(() => {
    if (tabListRef.current) {
      tabListRef.current.scrollBy({ left: -200, behavior: "smooth" });
    }
  }, []);

  const scrollRight = useCallback(() => {
    if (tabListRef.current) {
      tabListRef.current.scrollBy({ left: 200, behavior: "smooth" });
    }
  }, []);

  const validateFieldSection = useCallback((field: CustomFieldDTO): boolean => {
    return !!(field.section && field.section.trim() !== "");
  }, []);

  const showSectionValidationError = useCallback(
    (fieldName: string) => {
      addToast({
        title: t("common:Comunes.Respuestas.Error"),
        description: t("FormEdit.SeccionObligatoria", { fieldName }),
        color: "primary",
      });
    },
    [t],
  );

  const calculateSequentialSectionOrder = useCallback((fields: CustomFieldDTO[], config: SectionConfig): SectionOrder => {
    const sectionOrder: SectionOrder = {};
    const sectionFirstAppearance: { [sectionName: string]: number } = {};

    // Ordenar campos por su orden global
    const sortedFields = [...fields].sort((a, b) => (a.order || 0) - (b.order || 0));

    // Encontrar la primera aparición de cada sección
    sortedFields.forEach((field, globalIndex) => {
      const sectionKey = field.section || "general";
      if (sectionFirstAppearance[sectionKey] === undefined) {
        sectionFirstAppearance[sectionKey] = globalIndex;
      }
    });

    let sortedSections: string[];

    if (config.mode === "general") {
      // En modo general, priorizar la sección general
      const generalSection = config.generalSectionName;
      const otherSections = Object.entries(sectionFirstAppearance)
        .filter(([sectionName]) => sectionName !== generalSection && sectionName !== "general")
        .sort(([, indexA], [, indexB]) => indexA - indexB)
        .map(([sectionName]) => sectionName);

      // Verificar si existe la sección general en los campos
      const hasGeneralSection = sectionFirstAppearance.hasOwnProperty(generalSection);

      if (hasGeneralSection) {
        sortedSections = [generalSection, ...otherSections];
      } else {
        sortedSections = otherSections;
      }
    } else {
      // En modo específico, mantener orden original basado en aparición
      sortedSections = Object.entries(sectionFirstAppearance)
        .sort(([, indexA], [, indexB]) => indexA - indexB)
        .map(([sectionName]) => sectionName);
    }

    // Asignar orden
    sortedSections.forEach((sectionName, order) => {
      if (sectionName !== "general") {
        sectionOrder[sectionName] = order;
      }
    });

    return sectionOrder;
  }, []);

  // Función para obtener pestañas disponibles ordenadas secuencialmente
  const getAvailableTabsSequential = useCallback(
    (fields: CustomFieldDTO[]): TabInfo[] => {
      const tabs: TabInfo[] = [];

      tabs.push({
        key: "all",
        label: t(""),
        count: fields.length,
        icon: <Icon icon="heroicons:list-bullet" className="w-5 h-5" />,
        order: -1,
      });

      const sectionStats: { [sectionName: string]: { count: number; firstFieldOrder: number } } = {};
      const sortedFields = [...fields].sort((a, b) => (a.order || 0) - (b.order || 0));

      sortedFields.forEach((field, globalIndex) => {
        const sectionKey = field.section || "general";
        if (!sectionStats[sectionKey]) {
          sectionStats[sectionKey] = {
            count: 0,
            firstFieldOrder: globalIndex,
          };
        }
        sectionStats[sectionKey].count++;
      });

      // APLICAR CONFIGURACIÓN AL ORDENAMIENTO DE TABS
      let sortedSectionEntries = Object.entries(sectionStats);

      if (sectionConfig.mode === "general") {
        // En modo general, priorizar sección general
        const generalSection = sectionConfig.generalSectionName;
        sortedSectionEntries = sortedSectionEntries.sort(([sectionA], [sectionB]) => {
          if (sectionA === generalSection) return -1;
          if (sectionB === generalSection) return 1;
          return sectionStats[sectionA].firstFieldOrder - sectionStats[sectionB].firstFieldOrder;
        });
      } else {
        // En modo específico, orden por aparición
        sortedSectionEntries = sortedSectionEntries.sort(([, statsA], [, statsB]) => statsA.firstFieldOrder - statsB.firstFieldOrder);
      }

      sortedSectionEntries.forEach(([sectionKey, stats]) => {
        if (sectionKey === "general") {
          tabs.push({
            key: "general",
            label: t("FormEdit.general"),
            count: stats.count,
            icon: <Icon icon="heroicons:folder" className="w-4 h-4" />,
            order: stats.firstFieldOrder,
          });
        } else {
          tabs.push({
            key: sectionKey,
            label: sectionKey,
            count: stats.count,
            icon: <Icon icon="heroicons:folder" className="w-4 h-4" />,
            order: stats.firstFieldOrder,
          });
        }
      });

      return tabs.sort((a, b) => {
        if (a.key === "all") return -1;
        if (b.key === "all") return 1;
        return a.order - b.order;
      });
    },
    [t, sectionConfig],
  );

  // Función para determinar la sección objetivo basada en la pestaña activa y configuración
  const getTargetSection = useCallback(
    (currentTab: string): string => {
      if (sectionConfig.mode === "general") {
        return sectionConfig.generalSectionName;
      } else {
        // Modo específico: usar el tab actual si no es "all" o "general"
        return currentTab !== "all" && currentTab !== "general" ? currentTab : "";
      }
    },
    [sectionConfig],
  );

  // Función para obtener el próximo order en una sección específica
  const getNextOrderForSection = useCallback((targetSection: string, fields: CustomFieldDTO[]): number => {
    const fieldsInSection = fields.filter((f) => {
      const fieldSection = f.section || "";
      return fieldSection === targetSection;
    });
    if (fieldsInSection.length === 0) return 0;
    const maxOrder = Math.max(...fieldsInSection.map((f) => f.order || 0));
    return maxOrder + 1;
  }, []);

  // Función para organizar campos por secciones
  const organizeFieldsBySection = useCallback(
    (fields: CustomFieldDTO[]) => {
      const fieldsBySection = fields.reduce(
        (acc, field) => {
          const sectionKey = field.section || "general";
          if (!acc[sectionKey]) {
            acc[sectionKey] = [];
          }
          acc[sectionKey].push(field);
          return acc;
        },
        {} as Record<string, CustomFieldDTO[]>,
      );

      Object.keys(fieldsBySection).forEach((sectionKey) => {
        fieldsBySection[sectionKey].sort((a, b) => (a.order || 0) - (b.order || 0));
      });

      const orderedSections = Object.keys(fieldsBySection).sort((a, b) => {
        if (a === "general") return 1;
        if (b === "general") return -1;
        return (sectionOrder[a] || 0) - (sectionOrder[b] || 0);
      });

      return orderedSections.flatMap((sectionKey) => fieldsBySection[sectionKey]);
    },
    [sectionOrder],
  );

  const fieldsToShow = getFieldsToShow(activeTab, formFields, sectionOrder, sectionFilter);
  const availableTabs = getAvailableTabsSequential(formFields);
  const predefinedFields = getPredefinedFields(t);
  const TranslatedOptions = getTranslatedOptions(t);

  // FUNCIÓN PARA MANEJAR DRAG AND DROP
  const onDragEnd = async (result: any) => {
    if (savingOrder) return;
    const { source, destination, draggableId } = result;
    if (!destination) return;

    if (source.droppableId === "form-fields" && destination.droppableId === "form-fields") {
      if (destination.index === source.index) return;
      const fieldsToReorder = organizeFieldsBySection(fieldsToShow);
      const reorderedFields = reorder(fieldsToReorder, source.index, destination.index);
      const sourceField = fieldsToShow[source.index];
      const destinationField = fieldsToShow[destination.index];

      if (sourceField.section !== destinationField.section) {
        addToast({
          title: t("common:Comunes.Respuestas.Error"),
          description: t("FormEdit.NoSePuedenCombinarSecciones"),
          color: "danger",
        });
        return;
      }

      const updatedFieldsInSection = reorderedFields.map((field, index) => ({
        ...field,
        order: index,
      }));

      const updatedAllFields = formFields.map((field) => {
        const updatedField = updatedFieldsInSection.find((f) => f.id === field.id);
        return updatedField || field;
      });

      setFormFields(updatedAllFields);

      const request: ReorderFormFieldsRequest[] = updatedFieldsInSection
        .filter((f) => !f.id.startsWith("temp_"))
        .map((f) => ({
          id: f.id,
          order: f.order ?? 0,
        }));

      try {
        setSavingOrder(true);
        await updateFormFieldsOrder(formId, request);
      } catch (err) {
        setFormFields(formFields);
      } finally {
        setSavingOrder(false);
      }
      return;
    }

    // Manejar drag desde sidebar a lista de campos
    if (source.droppableId === "sidebar-fields" && destination.droppableId === "form-fields") {
      const predefinedField = predefinedFields.find((f) => f.id === draggableId);
      if (!predefinedField) return;

      const tempId = `temp_${generateId()}`;
      const targetSection = getTargetSection(activeTab); // USAR FUNCIÓN PARAMETRIZADA
      const newOrder = getNextOrderForSection(targetSection, formFields);

      const newField: CustomFieldDTO & { globalOrder: number; sectionName?: string } = {
        id: tempId,
        name: predefinedField.label,
        type: parseInt(predefinedField.type),
        isRequired: false,
        isActive: true,
        order: newOrder,
        section: targetSection,
        globalOrder: 0,
        sectionName: targetSection || "general",
      };

      setFormFields((prev) => [...prev, newField]);
      setLastCreatedFieldId(tempId);

      setEditingFields((prev) => new Set([...prev, tempId]));
      setCollapsedFields((prev) => {
        const newCollapsed = new Set(prev);
        newCollapsed.delete(tempId);
        return newCollapsed;
      });

      // CAMBIO AUTOMÁTICO DE TAB BASADO EN CONFIGURACIÓN
      if (sectionConfig.autoSwitchToSection) {
        if (targetSection && targetSection !== activeTab) {
          setActiveTab(targetSection);
        } else if (!targetSection) {
          const hasNoSectionTab = availableTabs.some((tab) => tab.key === "general");
          if (hasNoSectionTab && activeTab !== "general") {
            setActiveTab("general");
          }
        }
      }
    }
  };

  // Efecto para detectar cuando un campo cambia de sección y hacer scroll
  useEffect(() => {
    if (lastCreatedFieldId && formFields.length > 0 && sectionConfig.autoFocusNewFields) {
      const field = formFields.find((f) => f.id === lastCreatedFieldId);
      if (field) {
        const currentSection = field.section || "general";
        const previousSection = previousFieldPositions.current[lastCreatedFieldId];

        if (!previousSection || previousSection !== currentSection) {
          previousFieldPositions.current[lastCreatedFieldId] = currentSection;

          const hasChangedSection = previousSection && previousSection !== currentSection;
          const scrollDelay = hasChangedSection ? 200 : 100;

          setTimeout(() => {
            scrollToField(lastCreatedFieldId);
          }, scrollDelay);
        }
      }
    }
  }, [lastCreatedFieldId, formFields, scrollToField, sectionConfig.autoFocusNewFields]);

  useEffect(() => {
    const currentFieldIds = new Set(formFields.map((f) => f.id));
    Object.keys(previousFieldPositions.current).forEach((fieldId) => {
      if (!currentFieldIds.has(fieldId)) {
        delete previousFieldPositions.current[fieldId];
      }
    });
  }, [formFields]);

  // Función para obtener campos del formulario
  const getFormFieldsInfo = async () => {
    if (!formId) return;
    try {

      const responseformFields = await getAllFormFieldsById(formId);


      const listFields = responseformFields.data.response;

      // USAR CONFIGURACIÓN PARAMETRIZADA
      const sequentialSectionOrder = calculateSequentialSectionOrder(listFields, sectionConfig);
      setSectionOrder(sequentialSectionOrder);

      const organizedFields = organizeFieldsBySection(listFields);
      setFormFields(organizedFields);

      const initialCollapsed = new Set<string>();
      organizedFields.forEach((field) => {
        if (!field.id.startsWith("temp_")) {
          initialCollapsed.add(field.id);
        }
      });
      setCollapsedFields(initialCollapsed);

      const uniqueSections = Array.from(
        new Set(listFields.map((field: CustomFieldDTO) => field.section).filter((section: string | undefined) => section && section.trim() !== "")),
      );
      const sectionSelectOptions: SelectOption[] = (uniqueSections as string[]).map((section) => ({
        value: section,
        label: section,
      }));
      setSectionOptions(sectionSelectOptions);
      const uniqueSubSections = Array.from(
        new Set(listFields.map((field: CustomFieldDTO) => field.subSection).filter((subSection: string | undefined) => subSection && subSection.trim() !== "")),
      );
      const subSectionSelectOptions: SelectOption[] = (uniqueSubSections as string[]).map((subSection) => ({
        value: subSection,
        label: subSection,
      }));
      setSubSectionOptions(subSectionSelectOptions);
    } catch (error) { }
  };

  const getSubSectionsBySection = useCallback(
    (selectedSection: string): SelectOption[] => {
      if (!selectedSection) return [];

      const filteredSubSections = Array.from(
        new Set(
          formFields
            .filter((field) => field.section === selectedSection)
            .map((field) => field.subSection)
            .filter((subSection: string | undefined) => subSection && subSection.trim() !== ""),
        ),
      );

      return (filteredSubSections as string[]).map((subSection) => ({
        value: subSection,
        label: subSection,
      }));
    },
    [formFields],
  );

  // Efecto para cargar campos cuando cambia el formId o configuración
  useEffect(() => {
    let timeoutId: NodeJS.Timeout | null = null;

    if (formId) {
      getFormFieldsInfo().finally(() => {
        timeoutId = setTimeout(() => {
          handleScroll();
        }, 50);
      });
    }

    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [formId, sectionConfig, handleScroll]);
  const refreshFormFields = async () => {
    await getFormFieldsInfo();
  };

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const toggleFieldEditing = (fieldId: string) => {
    setEditingFields((prev) => {
      const newEditing = new Set(prev);
      if (newEditing.has(fieldId)) {
        newEditing.delete(fieldId);
      } else {
        newEditing.add(fieldId);
        setCollapsedFields((prevCollapsed) => {
          const newCollapsed = new Set(prevCollapsed);
          newCollapsed.delete(fieldId);
          return newCollapsed;
        });
      }
      return newEditing;
    });
  };
  function classNames(...classes: string[]) {
    return classes.filter(Boolean).join(" ");
  }

  // FUNCIÓN PARA AGREGAR CAMPO
  const addSchemaField = async () => {
    if (!formId) return;

    const targetSection = getTargetSection(activeTab); // USAR FUNCIÓN PARAMETRIZADA
    const newOrder = getNextOrderForSection(targetSection, formFields);

    const tempField = {
      ...createTempField(activeTab, t),
      order: newOrder,
      section: targetSection,
    };

    setFormFields((prev) => [...prev, tempField]);
    setLastCreatedFieldId(tempField.id);

    setEditingFields((prev) => new Set([...prev, tempField.id]));
    setCollapsedFields((prev) => {
      const newCollapsed = new Set(prev);
      newCollapsed.delete(tempField.id);
      return newCollapsed;
    });

    // CAMBIO AUTOMÁTICO DE TAB BASADO EN CONFIGURACIÓN
    if (sectionConfig.autoSwitchToSection) {
      if (targetSection && targetSection !== activeTab) {
        setActiveTab(targetSection);
      } else if (!targetSection) {
        const hasNoSectionTab = availableTabs.some((tab) => tab.key === "general");
        if (hasNoSectionTab && activeTab !== "general") {
          setActiveTab("general");
        }
      }
    }
  };

  // Función para guardar campo
  const saveField = async (field: CustomFieldDTO) => {
    if (!formId) return;
    // VALIDACIÓN OBLIGATORIA DE SECCIÓN

    if (!validateFieldSection(field)) {
      showSectionValidationError(field.name);
      return;
    }

    if (!validateField(field, t)) return;

    try {
      if (field.id.startsWith("temp_")) {
        const newField: NewFormFieldDTO = {
          name: field.name.trim(),
          type: field.type,
          section: field.section?.trim() || undefined,
          subSection: field.subSection?.trim() || undefined,
          order: field.order || 0,
          isRequired: field.isRequired || false,
          catalogId: field.type === 9 ? field.catalogId : "",
          fieldVariation: field.fieldVariation,
          staticValue: field.staticValue
        };

        const response = await createFormField(formId, newField);

        const newFieldId = response.data.response;
        const savedField = {
          ...field,
          id: newFieldId,
        };

        const oldTempId = field.id;

        setFormFields((prev) => prev.map((f) => (f.id === oldTempId ? savedField : f)));

        setCollapsedFields((prev) => {
          const newCollapsed = new Set(prev);
          newCollapsed.delete(oldTempId);
          newCollapsed.add(newFieldId);
          return newCollapsed;
        });

        setEditingFields((prev) => {
          const newEditing = new Set(prev);
          newEditing.delete(oldTempId);
          return newEditing;
        });

        if (lastCreatedFieldId === oldTempId) {
          setLastCreatedFieldId(newFieldId);
        }

        addToast({
          title: t("common:Comunes.Respuestas.OperacionExitosa"),
          description: t("FormList.Toaster.CampoAgregado"),
          color: "success",
        });

        if (field.section && !sectionOptions.some((opt) => opt.value === field.section)) {
          setSectionOptions((prev) => [...prev, { value: field.section!, label: field.section! }]);
        }
        if (field.subSection && !subSectionOptions.some((opt) => opt.value === field.subSection)) {
          setSubSectionOptions((prev) => [...prev, { value: field.subSection!, label: field.subSection! }]);
        }
      }
    } catch (error) {
      addToast({
        description: t("common:Comunes.Respuestas.ErrorGuardar"),
        color: "danger",
      });
    }
  };

  const updateField = async (field: CustomFieldDTO) => {
    if (!formId) return;
    // VALIDACIÓN OBLIGATORIA DE SECCIÓN
    if (!validateFieldSection(field)) {
      showSectionValidationError(field.name);
      // Marcar campo con error\
      return;
    }

    if (!validateField(field, t)) return;
    try {
      const updateRequest: UpdateFormFieldRequest = {
        id: field.id,
        name: field.name.trim(),
        type: field.type,
        isRequired: field.isRequired || false,
        section: field.section?.trim() || undefined,
        subSection: field.subSection?.trim() || undefined,
        fieldVariation: field.fieldVariation,
        staticValue: field.staticValue
      };
      console.log("updateRequest", updateRequest);
      await updateFormField(formId, updateRequest);

      setEditingFields((prev) => {
        const newEditing = new Set(prev);
        newEditing.delete(field.id);
        return newEditing;
      });

      setFormFields((prev) => prev.map((f) => (f.id === field.id ? { ...f, ...field } : f)));

      addToast({
        title: t("common:Comunes.Respuestas.OperacionExitosa"),
        description: t("FormEdit.Toaster.CampoActualizado"),
        color: "success",
      });
    } catch (error) { }
  };

  const cancelFieldEdit = (fieldId: string) => {
    if (fieldId.startsWith("temp_")) {
      setFormFields((prev) => prev.filter((f) => f.id !== fieldId));
    }
    setEditingFields((prev) => {
      const newEditing = new Set(prev);
      newEditing.delete(fieldId);
      return newEditing;
    });
  };

  // FUNCIÓN PARA ACTUALIZAR PROPIEDADES DE CAMPO
  const updateFieldProperty = async (fieldId: string, property: keyof CustomFieldDTO, value: any) => {
    // Si cambia el tipo, cargar variaciones específicas de ese campo
    if (property === "type" && value >= 0) {
      const typeNeedVariations = [0, 9];

      if (typeNeedVariations.includes(value)) {
        try {
          const response = await loadData(value as FieldTypeEnum);

          if (response.data?.response && response.data.response.length > 0) {
            const options: SelectOption[] = response.data.response.map((item: number) => ({
              value: item.toString(),
              label: t(getFieldVariationTranslationKey(item as FieldVariationTypeEnum)),
            }));

            setFieldVariationOptionsMap((prev) => ({
              ...prev,
              [fieldId]: options,
            }));
          } else {
            setFieldVariationOptionsMap((prev) => ({
              ...prev,
              [fieldId]: [],
            }));
          }
        } catch (err) {
          setFieldVariationOptionsMap((prev) => ({
            ...prev,
            [fieldId]: [],
          }));
        }
      } else {
        // Limpiar variaciones para tipos que no las necesitan
        setFieldVariationOptionsMap((prev) => {
          const newMap = { ...prev };
          delete newMap[fieldId];
          return newMap;
        });
      }
    }

    // Actualizar estado de campos
    setFormFields((prev) =>
      prev.map((field) => {
        if (field.id === fieldId) {
          let updatedField = { ...field, [property]: value };

          if (property === "type" && value !== 9) {
            updatedField.catalogId = "";
            // Solo resetear fieldVariation si el tipo no soporta variaciones
            if (value !== 0) {
              updatedField.fieldVariation = undefined;
            }
          }

          // Si cambia la sección, mover el campo al final de la nueva sección
          if (property === "section") {
            const newSection = value || "";
            const newOrder = getNextOrderForSection(newSection, prev);
            updatedField = { ...updatedField, order: newOrder };

            // Cambio automático de tab si está activado
            if (sectionConfig.autoSwitchToSection && newSection !== field.section) {
              setTimeout(() => {
                if (newSection) {
                  setActiveTab(newSection);
                } else {
                  const hasNoSectionTab = availableTabs.some((tab) => tab.key === "general");
                  if (hasNoSectionTab) {
                    setActiveTab("general");
                  } else {
                    setActiveTab("all");
                  }
                }
              }, 100);
            }

            // Scroll automático para campos temporales
            if (fieldId.startsWith("temp_") && sectionConfig.autoFocusNewFields) {
              setTimeout(() => {
                setLastCreatedFieldId(fieldId);
              }, 10);
            }
          }

          return updatedField;
        }
        return field;
      }),
    );
  };

  const loadData = async (fieldType: FieldTypeEnum) => {

    const response = await getByIdFormVariations(fieldType);
    return response;
  };

  const openDeleteFieldModal = (id: string, name: string) => {
    setFieldToDelete({ id, name });
    onOpen();
  };

  const deleteSchemaField = async (fieldId: string) => {
    if (formId === undefined) return;
    try {
      await deleteSchemaFieldById(formId, fieldId);
      onClose();
      addToast({
        title: t("common:Comunes.Respuestas.OperacionExitosa"),
        description: t("FormList.Toaster.ExitoEliminar"),
        color: "success",
      });
      setFormFields((prevFields) => prevFields.filter((field) => field.id !== fieldId));
      refreshFormFields();
    } catch (error) {
      addToast({
        title: t("common:Comunes.Respuestas.Error"),
        description: t("common:Comunes.Respuestas.Error"),
        color: "danger",
      });
    }
    setFieldToDelete(undefined);
  };

  // Obtener los campos organizados para mostrar y crear el mapa de numeración global
  const organizedFieldsToShow = organizeFieldsBySection(fieldsToShow);
  const allOrganizedFields = organizeFieldsBySection(formFields);
  const globalNumberingMap = new Map<string, number>();
  allOrganizedFields.forEach((field, index) => {
    globalNumberingMap.set(field.id, index + 1);
  });

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="dark:bg-[#18191a] min-h-screen">
        <div className="max-w-7xl mx-auto px-4 pb-6">
          <div className="flex gap-6">
            <div className={`transition-all duration-300 ${sidebarVisible ? "flex-1" : "w-full"} space-y-6`}>
              <div className="bg-white dark:bg-[#18191a] rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
                {/* Header con pestañas */}
                <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold flex items-center gap-3 text-gray-900 dark:text-gray-100">
                      <div className="bg-gradient-to-r from-green-500 to-teal-500 p-2 rounded-lg">
                        <Icon icon="heroicons:list-bullet" className="w-5 h-5 text-white" />
                      </div>
                      {t("FormEdit.Campos")}
                    </h2>
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => setSidebarVisible(!sidebarVisible)}
                        className="p-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                        title={sidebarVisible ? t("FormEdit.OcultarPanel") : t("FormEdit.MostrarPanel")}
                      >
                        {sidebarVisible ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>
                  {/* Pestañas de secciones ordenadas secuencialmente */}
                  <div className="relative flex items-center">
                    <div className="relative flex items-center">
                      {showLeftButton && (
                        <button
                          onClick={scrollLeft}
                          className="absolute left-0 z-10 p-2 text-gray-700 bg-white/70 dark:text-gray-300 dark:bg-gray-800/70 rounded-full shadow-md backdrop-blur-sm -ml-3 hidden md:block"
                        >
                          <ChevronLeft size={20} />
                        </button>
                      )}

                      <div className={classNames("w-full mx-auto", sidebarVisible ? "max-w-4xl" : "max-w-auto md:max-w-full")}>
                        <Tab.Group selectedIndex={availableTabs.findIndex((tab) => tab.key === activeTab)} onChange={(index) => setActiveTab(availableTabs[index].key)}>
                          <Tab.List
                            ref={tabListRef}
                            onScroll={handleScroll}
                            className="flex overflow-x-auto whitespace-nowrap p-1 border-b border-gray-200 dark:border-gray-700 scrollbar-hide"
                          >
                            <div className="flex gap-2 min-w-max">
                              {availableTabs.map((tab) => (
                                <Tab
                                  key={tab.key}
                                  as="button"
                                  className={({ selected }) =>
                                    classNames(
                                      "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 shrink-0",
                                      selected
                                        ? "bg-blue-600 text-white shadow-lg"
                                        : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600",
                                    )
                                  }
                                >
                                  {tab.icon}
                                  <span>{tab.label}</span>
                                  <span
                                    className={classNames(
                                      `px-2 py-0.5 rounded-full text-xs shrink-0`,
                                      tab.key === activeTab ? "bg-blue-500 text-white" : "bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-400",
                                    )}
                                  >
                                    {tab.count}
                                  </span>
                                </Tab>
                              ))}
                            </div>
                          </Tab.List>
                        </Tab.Group>
                      </div>

                      {showRightButton && (
                        <button
                          onClick={scrollRight}
                          className="absolute right-0 z-10 p-2 text-gray-700 bg-white/70 dark:text-gray-300 dark:bg-gray-800/70 rounded-full shadow-md backdrop-blur-sm -mr-3 hidden md:block"
                        >
                          <ChevronRight size={20} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
                {/* Lista de campos con ref del contenedor */}
                <div className="p-6" ref={containerRef}>
                  <Droppable droppableId="form-fields">
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        className={`min-h-[500px] p-6 border-2 border-dashed rounded-xl transition-all duration-200 ${snapshot.isDraggingOver ? "border-blue-400 bg-blue-50 dark:bg-[#18191a]" : "border-gray-300 dark:border-gray-600"
                          }`}
                      >
                        {fieldsToShow.length === 0 ? (
                          <div className="flex flex-col items-center justify-center h-80 text-gray-500 dark:text-gray-400">
                            <div className="relative w-full max-w-3xl mx-60">
                              {/* Main drop zone */}
                              <div className="relative border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-3xl p-16 h-[20rem] bg-gradient-to-br from-gray-50/80 to-gray-100/50 dark:from-gray-800/50 dark:to-gray-900/30 hover:border-blue-400 hover:bg-blue-50/30 dark:hover:bg-blue-950/20 transition-all duration-300 group">
                                {/* Floating upload icon */}
                                <div className="absolute -top-6 left-1/2 transform -translate-x-1/2">
                                  <div className="bg-white dark:bg-gray-800 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-full p-4 group-hover:border-blue-400 group-hover:bg-blue-50 dark:group-hover:bg-blue-950 transition-all duration-300">
                                    <Upload className="w-8 h-8 text-gray-400 group-hover:text-blue-500 transition-colors duration-300" />
                                  </div>
                                </div>
                                {/* Central content */}
                                <div className="text-center space-y-6">
                                  {/* Drag & Drop Icons */}
                                  <div className="flex justify-center items-center space-x-4">
                                    <div className="bg-blue-100 dark:bg-blue-900/50 rounded-full p-3 animate-pulse">
                                      <MousePointer2 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                                    </div>
                                    <ArrowDown className="w-5 h-5 text-gray-400 animate-bounce" />
                                    <div className="bg-green-100 dark:bg-green-900/50 rounded-full p-3">
                                      <GripVertical className="w-6 h-6 text-green-600 dark:text-green-400" />
                                    </div>
                                  </div>
                                  {/* Instructions */}
                                  <div className="space-y-3">
                                    <div className="flex justify-center space-x-6 text-xs text-gray-500 dark:text-gray-400 mt-4">
                                      <div className="flex items-center space-x-1">
                                        <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                                        <span>{t("form:FormEdit.Arrastrar")}</span>
                                      </div>
                                      <div className="flex items-center space-x-1">
                                        <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                                        <span>{t("form:FormEdit.Soltar")}</span>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                {/* Corner decorations */}
                                <div className="absolute top-4 left-4 w-3 h-3 border-l-2 border-t-2 border-gray-300 dark:border-gray-600 group-hover:border-blue-400 transition-colors duration-300"></div>
                                <div className="absolute top-4 right-4 w-3 h-3 border-r-2 border-t-2 border-gray-300 dark:border-gray-600 group-hover:border-blue-400 transition-colors duration-300"></div>
                                <div className="absolute bottom-4 left-4 w-3 h-3 border-l-2 border-b-2 border-gray-300 dark:border-gray-600 group-hover:border-blue-400 transition-colors duration-300"></div>
                                <div className="absolute bottom-4 right-4 w-3 h-3 border-r-2 border-b-2 border-gray-300 dark:border-gray-600 group-hover:border-blue-400 transition-colors duration-300"></div>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-4">
                            {organizedFieldsToShow.map((field: any, displayIndex: number) => {
                              // Usar la numeración global basada en todos los campos del formulario
                              const globalDisplayOrder = globalNumberingMap.get(field.id) || displayIndex + 1;
                              const isCollapsed = collapsedFields.has(field.id);
                              const isEditing = editingFields.has(field.id);
                              const isTemporaryField = field.id.startsWith("temp_");
                              return (
                                <Draggable key={field.id} draggableId={field.id} index={displayIndex} isDragDisabled={savingOrder}>
                                  {(provided, snapshot) => (
                                    <div
                                      ref={(element) => {
                                        // Asignar la ref del elemento drag
                                        provided.innerRef(element);
                                        // Registrar la ref para scroll
                                        setFieldRef(field.id, element);
                                      }}
                                      {...provided.draggableProps}
                                      className={`bg-white dark:bg-[#18191a] border-1 rounded-xl transition-all duration-200 ${snapshot.isDragging ? "shadow-2xl border-blue-400 scale-105" : "shadow-sm border-gray-200 dark:border-gray-600 hover:shadow-md"
                                        } ${field.id === lastCreatedFieldId ? "ring-2 ring-green-500 ring-opacity-50" : ""}`}
                                    >
                                      <div className="flex items-start gap-4 p-3">
                                        <div
                                          {...provided.dragHandleProps}
                                          className="mt-4 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 cursor-grab active:cursor-grabbing transition-colors"
                                        >
                                          <GripVertical className="w-5 h-5" />
                                        </div>
                                        <div className="flex-1">
                                          <div className="flex justify-between items-center mb-0">
                                            <div className="flex flex-col flex-1 min-w-0">
                                              <div className="flex items-center gap-3 flex-1 min-w-0">
                                                <span className="bg-gradient-to-r from-gray-600 to-gray-700 dark:from-gray-500 dark:to-gray-600 text-white px-2 py-1 rounded-lg text-sm font-semibold flex-shrink-0">
                                                  {globalDisplayOrder}
                                                </span>
                                                <div className="flex-shrink-0">{getTypeIcon(field.type)}</div>

                                                <div className="flex-1 min-w-0 max-w-[500px]">
                                                  <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-base line-clamp-2 break-words" title={field.name}>
                                                    {field.name}
                                                  </h3>
                                                </div>
                                                {field.isRequired && (
                                                  <span className="bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300 px-2 py-1 rounded-md text-xs font-medium shadow-sm border border-red-200 dark:border-red-800/50 w-fit mb-0">
                                                    {t("FormEdit.Requerido")}
                                                  </span>
                                                )}
                                                <div className="flex flex-col gap-2 flex-shrink-0">
                                                  {field.section && (
                                                    <span
                                                      className="bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 px-2 py-1 rounded-md text-xs font-medium shadow-sm border border-blue-200 dark:border-blue-800/50 max-w-[120px] truncate w-fit"
                                                      title={field.section}
                                                    >
                                                      {field.section}
                                                    </span>
                                                  )}
                                                  {field.subSection && (
                                                    <span
                                                      className="bg-pink-100 dark:bg-pink-900/30 text-pink-800 dark:text-pink-300 px-2 py-1 rounded-md text-xs font-medium shadow-sm border border-pink-200 dark:border-pink-800/50 max-w-[120px] truncate w-fit"
                                                      title={field.subSection}
                                                    >
                                                      {field.subSection}
                                                    </span>
                                                  )}
                                                </div>
                                              </div>
                                            </div>

                                            <div className="flex items-center gap-2 flex-shrink-0 ml-4">
                                              {isTemporaryField && isEditing ? (
                                                <>
                                                  <button
                                                    onClick={() => saveField(field)}
                                                    className="p-2 text-green-600 dark:text-green-400 hover:text-green-800 dark:hover:text-green-200 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors"
                                                    title={t("common:Comunes.Acciones.Guardar")}
                                                  >
                                                    <Icon icon="heroicons:check" className="w-5 h-5" />
                                                  </button>
                                                  <button
                                                    onClick={() => cancelFieldEdit(field.id)}
                                                    className="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors"
                                                    title={t("common:Comunes.Cancelar")}
                                                  >
                                                    <Icon icon="heroicons:x-mark" className="w-5 h-5" />
                                                  </button>
                                                </>
                                              ) : !isTemporaryField ? (
                                                <>
                                                  <ActionButton typeButton="edit" onPress={() => toggleFieldEditing(field.id)} />
                                                  <ActionButton typeButton="delete" onPress={() => openDeleteFieldModal(field.id, field.name)} />
                                                </>
                                              ) : null}
                                            </div>
                                          </div>
                                          {!isCollapsed && isEditing && (
                                            <FormFieldEditor
                                              field={field}
                                              isEditing={!isTemporaryField}
                                              isTemporary={isTemporaryField}
                                              catalogValues={catalogValues}
                                              sectionOptions={sectionOptions}
                                              subSectionOptions={field.section ? getSubSectionsBySection(field.section) : []}
                                              translatedOptions={TranslatedOptions.map((opt) => ({ value: opt.value, label: opt.label }))}
                                              fieldVariationOptions={fieldVariationOptionsMap[field.id] || []}
                                              onFieldUpdate={updateFieldProperty}
                                              onSectionOptionsUpdate={setSectionOptions}
                                              onSubSectionOptionsUpdate={setSubSectionOptions}
                                              onLoadVariations={async (fieldId, fieldType) => {
                                                const typeNeedVariations = [0, 9];
                                                if (typeNeedVariations.includes(fieldType)) {
                                                  try {
                                                    const response = await loadData(fieldType as FieldTypeEnum);
                                                    if (response.data?.response && response.data.response.length > 0) {
                                                      const options: SelectOption[] = response.data.response.map((item: number) => ({
                                                        value: item.toString(),
                                                        label: t(getFieldVariationTranslationKey(item as FieldVariationTypeEnum)),
                                                      }));
                                                      setFieldVariationOptionsMap((prev) => ({
                                                        ...prev,
                                                        [fieldId]: options,
                                                      }));
                                                    }
                                                  } catch (err) {}
                                                }
                                              }}
                                              onSave={() => (isTemporaryField ? saveField(field) : updateField(field))}
                                              onCancel={() => cancelFieldEdit(field.id)}
                                              onToggleEdit={() => toggleFieldEditing(field.id)}
                                            />
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  )}
                                </Draggable>
                              );
                            })}
                          </div>
                        )}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </div>
              </div>
            </div>
            {/* Sidebar */}
            {sidebarVisible && (
              <div className="w-80 min-w-80 space-y-4 sticky top-1 z-40 self-start">
                {/* CAMPOS PREDEFINIDOS */}
                <div className="bg-white dark:bg-[#18191a] rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                  <div
                    className="flex justify-between items-center p-4 cursor-pointer bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 hover:from-indigo-100 hover:to-purple-100 dark:hover:from-indigo-900/30 dark:hover:to-purple-900/30 transition-colors"
                    onClick={() => toggleSection("predefinedFields")}
                  >
                    <h3 className="text-lg font-semibold flex items-center gap-3 text-indigo-700 dark:text-indigo-300">
                      <Sparkles className="w-5 h-5" />
                      {t("FormEdit.CamposPred")}
                    </h3>
                    <button className="text-indigo-500 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-200 transition-colors">
                      {expandedSections.predefinedFields ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </button>
                  </div>
                  {expandedSections.predefinedFields && (
                    <Droppable droppableId="sidebar-fields" isDropDisabled={true}>
                      {(provided) => (
                        <div ref={provided.innerRef} {...provided.droppableProps} className="p-4 space-y-3">
                          {predefinedFields.map((field, index) => (
                            <Draggable key={field.id} draggableId={field.id} index={index}>
                              {(provided, snapshot) => (
                                <div
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  {...provided.dragHandleProps}
                                  className={`p-4 border-2 rounded-xl cursor-grab transition-all duration-200 flex items-center gap-3 ${snapshot.isDragging
                                    ? `${field.bgColor} ${field.borderColor} shadow-lg transform scale-105`
                                    : `${field.bgColor} ${field.borderColor} hover:shadow-md hover:scale-102`
                                    }`}
                                >
                                  <div className={`${field.color} p-2 rounded-lg bg-white/50 dark:bg-gray-800/50`}>{field.icon}</div>
                                  <div>
                                    <span className="text-sm font-semibold text-gray-800 dark:text-gray-200 block">{field.label}</span>
                                    <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">{TranslatedOptions.find((opt) => opt.value === field.type)?.label}</div>
                                  </div>
                                </div>
                              )}
                            </Draggable>
                          ))}
                          {provided.placeholder}
                        </div>
                      )}
                    </Droppable>
                  )}
                </div>
                {/* AGREGAR NUEVO CAMPO */}
                <div className="bg-white dark:bg-[#18191a] rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                  <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20">
                    <h3 className="text-lg font-semibold flex items-center gap-3 text-green-700 dark:text-green-300 mb-4">
                      <Plus className="w-5 h-5" />
                      {t("common:Comunes.Acciones.AgregarCampo")}
                    </h3>
                    <button
                      onClick={addSchemaField}
                      className="w-full py-3 px-4 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white rounded-xl flex items-center justify-center gap-2 transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105"
                    >
                      <Plus className="w-4 h-4" />
                      {t("common:Comunes.Acciones.Agregar")}
                    </button>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-3 text-center leading-relaxed">{t("FormEdit.DescripcionAgregarCampo")}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      {/* Modal de confirmación para eliminar */}
      {fieldToDelete && (
        <ConfirmActionModal
          isOpen={isOpen}
          onOpenChange={onOpenChange}
          title={
            <div className="flex items-center gap-2 text-red-500 dark:text-red-400 text-xl font-semibold">
              <Icon icon="heroicons:trash" className="w-6 h-6" />
              {t("common:Comunes.ConfirmActionModal.Eliminar")}
            </div>
          }
          description={<Trans i18nKey="common:Comunes.ConfirmActionModal.EliminarField" values={{ name: fieldToDelete.name }} components={{ strong: <strong /> }} />}
          textToConfirm={fieldToDelete.name.trim()}
          onConfirm={() => {
            deleteSchemaField(fieldToDelete.id);
          }}
          onCancel={onClose}
        />
      )}
    </DragDropContext>
  );
}
