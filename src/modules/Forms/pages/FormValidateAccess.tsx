import { useFormAPI } from "@api/endpoints/form.api";
import { ThemeSwitch } from "@components/theme-switch";
import { Button, Card, CardBody, CardHeader, Chip, Input, Modal, ModalBody, ModalContent, ModalHeader, useDisclosure } from "@heroui/react";
import { Icon } from "@iconify/react/dist/iconify.js";
import { AccessKeyRequest, FormPreviewDTO } from "@modules/forms/types/FormInterfaces";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate, useParams } from "react-router-dom";

export const FormValidateAccess = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation(["form"]);
  const { getPublicFormPreviewDTO, getPrivateFormPreviewDTO, validatePublicFormAccess, validatePrivateFormAccess } = useFormAPI();
  const { formId, assignmentId } = useParams<{ formId?: string; assignmentId?: string }>();
  const isPrivateForm = location.pathname.includes("/assigned/");
  const targetId = isPrivateForm ? assignmentId! : formId!;

  const [formPreview, setFormPreview] = useState<FormPreviewDTO | null>(null);
  const [accessKey, setAccessKey] = useState("");
  const [error, setError] = useState("");
  const [, setIsAuthorized] = useState(false); // Estado para controlar autorización
  const { isOpen: isErrorModalOpen, onOpen: onErrorModalOpen, onOpenChange: onErrorModalOpenChange } = useDisclosure();

  const typeConfig = isPrivateForm
    ? {
        icon: "heroicons:user",
        label: t("FormValidateAccessPublic.FormTypes.FormularioAsignado"),
        description: t("FormValidateAccessPublic.FormTypes.AccesoPersonalizado"),
        chipColor: "primary" as const,
      }
    : {
        icon: "heroicons:eye",
        label: t("FormValidateAccessPublic.FormTypes.FormularioPublico"),
        description: t("FormValidateAccessPublic.FormTypes.AccesibleClave"),
        chipColor: "success" as const,
      };

  const backendErrorMap: Record<string, string> = {
    "Assigned form is not active": "FormularioNoActivo",
    "Form is not yet available": "FormularioNoDisponibleAun",
    "Assigned form has expired": "FormularioExpirado",
    "Invalid access code": "ClaveIncorrecta",
    "Form is not active": "FormularioNoActivo",
    "Form has expired": "FormularioExpirado",
    "This form has been completed previusly": "CompletedForm",
  };

  const mapErrorToMessage = (err: any, t: any) => {
    const backendError = err?.response?.data?.errors?.[0] || err?.response?.data?.message || err?.message;
    const mappedKey = backendErrorMap[backendError];
    if (mappedKey) {
      return t(`FormValidateAccessPublic.Errors.${mappedKey}`);
    }
    return t("FormValidateAccessPublic.Errors.Default");
  };

  useEffect(() => {
    const loadFormPreview = async () => {
      if (!targetId) {
        setError(t("FormValidateAccessPublic.Errors.IDRequerido"));
        return;
      }
      try {
        const response = isPrivateForm ? await getPrivateFormPreviewDTO(assignmentId!) : await getPublicFormPreviewDTO(formId!);
        setFormPreview(response.data.response);
      } catch (err: any) {
        setError(mapErrorToMessage(err, t));
      }
    };
    loadFormPreview();
  }, [targetId]);

  const handleAccessSubmit = async () => {
    if (!accessKey.trim()) {
      setError(t("FormValidateAccessPublic.Errors.ClaveRequerida"));
      onErrorModalOpen();
      return;
    }
    if (!formPreview) {
      setError(t("FormValidateAccessPublic.Errors.NoCargoInformacion"));
      onErrorModalOpen();
      return;
    }

    setError("");
    try {
      const accessRequest: AccessKeyRequest = { accessKey: accessKey.trim() };
      const response = isPrivateForm ? await validatePrivateFormAccess(assignmentId!, accessRequest) : await validatePublicFormAccess(formId!, accessRequest);

      const isValidResponse = response?.data?.responseType === "Success" || response?.data?.success;
      if (!isValidResponse) {
        const errorMessage = response?.data?.message || response?.data?.error || t("FormValidateAccessPublic.Errors.ClaveIncorrecta");
        throw new Error(errorMessage);
      }
      setIsAuthorized(true);
      const queryParams = new URLSearchParams();

      if (isPrivateForm) {
        // Para formularios asignados
        queryParams.set("formAssignedId", assignmentId!);
        queryParams.set("type", "assigned");
        // NUEVO: Agregamos formProgrammedId si está disponible
        if (formPreview.formProgrammedId) {
          queryParams.set("formProgrammedId", formPreview.formProgrammedId);
        }
      } else {
        // Para formularios públicos/anónimos
        const isAnonymous = !formPreview.metadata?.length;
        queryParams.set("type", isAnonymous ? "public" : "anonymous");
        queryParams.set("formProgrammedId", formId!);
      }

      // COMMENT: NAVEGAR CON ESTADO DE AUTORIZACIÓN, NO EN URL
      navigate(`/responses/${formPreview.formId}?${queryParams.toString()}`, {
        state: {
          authorized: true,
          accessKey: accessKey.trim(), // Opcional: pasar la clave por estado si es necesaria
        },
      });
    } catch (err: any) {
      setError(mapErrorToMessage(err, t));
      onErrorModalOpen();
    }
  };

  // COMMENT: EFECTO PARA LIMPIAR AUTORIZACIÓN AL CAMBIAR DE RUTA O RECARGAR
  useEffect(() => {
    // Si el usuario recarga la página o navega directamente, no estará autorizado
    setIsAuthorized(false);
    setAccessKey("");
  }, [location.pathname]);

  const getFieldIcon = (key: string) => {
    const k = key.toLowerCase();
    if (k.includes("nombre") || k.includes("name")) return "heroicons:user";
    if (k.includes("area") || k.includes("departamento") || k.includes("department")) return "heroicons:building-office";
    if (k.includes("puesto") || k.includes("cargo") || k.includes("position")) return "heroicons:briefcase";
    if (k.includes("email") || k.includes("correo")) return "heroicons:at-symbol";
    if (k.includes("telefono") || k.includes("phone")) return "heroicons:phone";
    return "heroicons:identification";
  };

  const formatFieldLabel = (key: string) => {
    const formatted = key.replace(/([A-Z])/g, " $1").trim();
    const k = formatted.toLowerCase();
    if (k.includes("nombre") || k.includes("name")) return t("FormValidateAccessPublic.MetadataLabels.NombreCompleto");
    if (k.includes("area") || k.includes("departamento")) return t("FormValidateAccessPublic.MetadataLabels.AreaDepartamento");
    if (k.includes("puesto") || k.includes("cargo")) return t("FormValidateAccessPublic.MetadataLabels.PuestoTrabajo");
    if (k.includes("email") || k.includes("correo")) return t("FormValidateAccessPublic.MetadataLabels.CorreoElectronico");
    if (k.includes("telefono") || k.includes("phone")) return t("FormValidateAccessPublic.MetadataLabels.Telefono");
    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
  };

  if (!formPreview && error) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#18191a] flex items-center justify-center p-6">
        <Card className="max-w-2xl w-full shadow-2xl border-0 bg-white/80 dark:bg-[#18191a] backdrop-blur-md">
          <CardBody className="text-center py-16 px-12">
            <div className="w-20 h-20 bg-gradient-to-br from-amber-100 to-amber-200 dark:from-amber-900/30 dark:to-amber-800/30 rounded-full flex items-center justify-center mx-auto mb-8 shadow-lg">
              <Icon icon="heroicons:exclamation-triangle" className="w-10 h-10 text-amber-600 dark:text-amber-400" />
            </div>
            <h2 className="text-3xl font-bold text-slate-800 dark:text-slate-200 mb-4">{t("FormValidateAccessPublic.Titles.FormularioNoEncontrado")}</h2>
            <p className="text-slate-600 dark:text-slate-400 text-lg leading-relaxed mb-10 max-w-md mx-auto">
              {error || t("FormValidateAccessPublic.Descriptions.FormularioNoDisponible")}
            </p>
            <Button
              color="primary"
              variant="shadow"
              size="lg"
              className="font-semibold px-10 py-3 text-base"
              startContent={<Icon icon="heroicons:home" className="w-5 h-5" />}
              onPress={() => navigate("/")}
            >
              {t("FormValidateAccessPublic.Navigation.RegresarInicio")}
            </Button>
          </CardBody>
        </Card>
      </div>
    );
  }

  if (!formPreview) {
    return null;
  }

  const infoItems = [
    ...(formPreview.launchDate
      ? [
          {
            icon: "heroicons:play",
            label: t("FormValidateAccessPublic.FormInfo.FechaInicio"),
            value: (
              <div>
                <div>{new Date(formPreview.launchDate).toLocaleDateString()}</div>
                <div className="text-sm">{new Date(formPreview.launchDate).toLocaleTimeString([], { hour12: true })}</div>
              </div>
            ),
            color: "text-emerald-600",
            bgColor: "bg-green-50 dark:bg-green-950",
          },
        ]
      : []),
    ...(formPreview.closeDate
      ? [
          {
            icon: "heroicons:stop",
            label: t("FormValidateAccessPublic.FormInfo.FechaCierre"),
            value: (
              <div>
                <div>{new Date(formPreview.closeDate).toLocaleDateString()}</div>
                <div className="text-sm">{new Date(formPreview.closeDate).toLocaleTimeString([], { hour12: true })}</div>
              </div>
            ),
            color: "text-red-600",
            bgColor: "bg-rose-50 dark:bg-rose-950",
          },
        ]
      : []),
  ];

  const publicMetadata = formPreview.metadata?.filter((m) => m.isPublic) || [];

  return (
    <div className="h-screen bg-white dark:bg-[#18191a] overflow-hidden">
      <div className="h-full flex flex-col">
        <div className="flex-none pt-6 pb-4 px-4 lg:px-8">
          <div className="max-w-7xl mx-auto text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-white/90 dark:bg-[#18191a] border border-slate-200/30 dark:border-slate-600/30 rounded-2xl mb-4 shadow-xl backdrop-blur-md ring-1 ring-primary-500/10">
              <Icon icon="heroicons:document-text" className="w-6 h-6 text-primary-600" />
            </div>
            <h1 className="text-3xl lg:text-4xl font-bold text-slate-800 dark:text-slate-200 mb-3 leading-tight">{t("FormValidateAccessPublic.Titles.PortalAcceso")}</h1>
            <p className="text-lg text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl mx-auto">{t("FormValidateAccessPublic.Descriptions.ReviseInformacion")}</p>
          </div>
        </div>
        <div className="flex-1 px-4 lg:px-8 pb-4 overflow-y-auto">
          <div className="max-w-7xl mx-auto h-full">
            <div className="grid lg:grid-cols-3 gap-6 lg:gap-8 h-full">
              <div className="lg:col-span-2 h-full">
                <Card className="shadow-2xl border-0 bg-white/90 dark:bg-[#18191a] backdrop-blur-xl ring-1 ring-slate-200/20 dark:ring-slate-700/20 h-full overflow-y-auto">
                  <CardHeader className="pb-4 pt-6 px-6">
                    <div className="w-full space-y-3">
                      <div className="flex items-center justify-between flex-wrap gap-3">
                        <Chip
                          startContent={<Icon icon={typeConfig.icon} className="w-3 h-3" />}
                          color={typeConfig.chipColor}
                          variant="shadow"
                          className="font-semibold px-3 py-1"
                          size="sm"
                        >
                          {typeConfig.label}
                        </Chip>
                        <ThemeSwitch />
                      </div>
                      <div className="space-y-2">
                        <h2 className="text-2xl lg:text-3xl font-bold text-slate-800 dark:text-slate-200 leading-tight">{formPreview.formName}</h2>
                        <p className="text-base text-slate-600 dark:text-slate-400 leading-relaxed">{t("FormValidateAccessPublic.Descriptions.CompleteFormulario")}</p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardBody className="pt-0 px-6 pb-6">
                    {infoItems.length > 0 && (
                      <div className="bg-white/40 dark:bg-[#18191a] border border-slate-200/50 dark:border-slate-700/50 backdrop-blur-sm rounded-xl p-4 mb-4">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-8 h-8 bg-slate-100 dark:bg-[#18191a] rounded-lg flex items-center justify-center shadow-sm">
                            <Icon icon="heroicons:information-circle" className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                          </div>
                          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">{t("FormValidateAccessPublic.Titles.DetallesFormulario")}</h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {infoItems.map((item, index) => (
                            <div
                              key={index}
                              className={`${item.bgColor} border border-slate-200/30 dark:border-slate-700/30 rounded-lg p-3 transition-all duration-300 hover:shadow-lg`}
                            >
                              <div className="flex items-center gap-2">
                                <div className="w-6 h-6 rounded-md bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 flex items-center justify-center shadow-sm flex-shrink-0">
                                  <Icon icon={item.icon} className={`w-3 h-3 ${item.color}`} />
                                </div>
                                <div className="flex-1">
                                  <p className="text-sm font-medium text-slate-600 dark:text-slate-400">{item.label}</p>
                                  <p className="text-base font-semibold text-slate-800 dark:text-slate-200">{item.value}</p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {publicMetadata.length > 0 && (
                      <div className="bg-gradient-to-r from-emerald-50/80 to-emerald-100/60 dark:from-emerald-950/50 dark:to-emerald-900/30 backdrop-blur-sm border border-emerald-200/50 dark:border-emerald-800/50 rounded-xl p-4 mb-4">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center shadow-lg">
                            <Icon icon="heroicons:user-circle" className="w-4 h-4 text-white" />
                          </div>
                          <h3 className="text-lg font-semibold text-emerald-800 dark:text-emerald-200">{t("FormValidateAccessPublic.Titles.DatosAsignado")}</h3>
                        </div>
                        <div className="grid gap-2">
                          {publicMetadata.map((meta, index) => (
                            <div
                              key={index}
                              className="bg-white/70 dark:bg-[#18191a] border border-emerald-200/30 dark:border-emerald-800/30 rounded-lg p-3 transition-all duration-200 hover:shadow-md"
                            >
                              <div className="flex items-center gap-3">
                                <div className="w-6 h-6 bg-emerald-100 dark:bg-[#18191a] rounded-md flex items-center justify-center flex-shrink-0">
                                  <Icon icon={getFieldIcon(meta.key)} className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                                </div>
                                <div className="flex-1">
                                  <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-0.5">{formatFieldLabel(meta.key)}</p>
                                  <p className="text-base font-semibold text-slate-800 dark:text-slate-200">{meta.value}</p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="mt-3 pt-3 border-t border-emerald-200/30 dark:border-emerald-800/30">
                          <div className="flex items-center gap-2 text-sm text-emerald-700 dark:text-emerald-300">
                            <Icon icon="heroicons:shield-check" className="w-3 h-3" />
                            <span>{t("FormValidateAccessPublic.MetadataLabels.InformacionVerificada")}</span>
                          </div>
                        </div>
                      </div>
                    )}
                    <div className="bg-gradient-to-r from-blue-50/80 to-indigo-50/60 dark:from-slate-800/80 dark:to-slate-700/60 backdrop-blur-sm border border-blue-200/30 dark:border-slate-600/30 rounded-xl p-4 shadow-lg">
                      <div className="flex items-start gap-4">
                        <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-600 dark:from-slate-700 dark:to-slate-600 rounded-lg flex items-center justify-center shadow-xl">
                          <Icon icon="heroicons:shield-check" className="w-4 h-4 text-white dark:text-slate-200" />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-2">{t("FormValidateAccessPublic.Titles.InformacionSeguridad")}</h3>
                          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-3">{t("FormValidateAccessPublic.Security.InformacionSeguridad")}</p>
                          <div className="flex flex-wrap gap-2">
                            {[
                              ["CifradoSSL", "heroicons:lock-closed"],
                              ["DatosProtegidos", "heroicons:eye-slash"],
                              ["Verificado", "heroicons:check-badge"],
                            ].map(([key, icon]) => (
                              <span
                                key={key}
                                className="inline-flex items-center gap-1 px-2 py-1 bg-slate-200/50 dark:bg-[#18191a] text-slate-700 dark:text-slate-300 text-sm rounded-full"
                              >
                                <Icon icon={icon} className="w-3 h-3" />
                                {t(`FormValidateAccessPublic.Security.${key}`)}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardBody>
                </Card>
              </div>
              <div className="lg:col-span-1 h-full">
                <Card className="shadow-2xl border-0 bg-white/95 dark:bg-[#18191a] backdrop-blur-xl ring-1 ring-slate-200/20 dark:ring-slate-600/30 h-full flex flex-col">
                  <CardHeader className="text-center pb-4 pt-6 px-6 flex-none">
                    <div className="w-full space-y-4">
                      <div className="relative mx-auto w-fit">
                        <div className="w-16 h-16 bg-gradient-to-br from-primary-500 via-primary-600 to-primary-700 rounded-2xl flex items-center justify-center shadow-2xl ring-2 ring-primary-500/20">
                          <Icon icon="heroicons:lock-closed" className="w-8 h-8 text-white" />
                        </div>
                        <div className="absolute -inset-2 bg-gradient-to-br from-primary-500/20 to-primary-600/10 rounded-2xl animate-pulse opacity-60"></div>
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">{t("FormValidateAccessPublic.Titles.AccesoSeguro")}</h3>
                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-base">{typeConfig.description}</p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardBody className="pt-0 px-6 pb-6 flex-1 flex flex-col justify-between">
                    <div className="space-y-4">
                      <div className="space-y-4">
                        <Input
                          type="password"
                          label={t("FormValidateAccessPublic.AccessForm.ClaveAcceso")}
                          placeholder={t("FormValidateAccessPublic.AccessForm.IngreseClave")}
                          value={accessKey}
                          onValueChange={setAccessKey}
                          onKeyDown={(e) => e.key === "Enter" && handleAccessSubmit()}
                          startContent={<Icon icon="heroicons:key" className="w-4 h-4 text-slate-400" />}
                          variant="bordered"
                          size="md"
                          isRequired
                          classNames={{
                            input: "text-base",
                            inputWrapper:
                              "border-2 border-slate-200 dark:border-slate-600 hover:border-primary-300 bg-white/70 dark:bg-[#18191a] focus-within:border-primary-500 transition-all duration-300 backdrop-blur-sm",
                            label: "text-slate-700 dark:text-slate-200 font-medium",
                          }}
                        />
                        <Button
                          color="primary"
                          size="md"
                          variant="shadow"
                          className="w-full font-semibold text-base py-3"
                          onPress={handleAccessSubmit}
                          isDisabled={!accessKey.trim()}
                          startContent={<Icon icon="heroicons:arrow-right" className="w-4 h-4" />}
                        >
                          {t("FormValidateAccessPublic.AccessForm.ClaveAcceso")}
                        </Button>
                      </div>
                    </div>
                    <div className="pt-4 border-t border-slate-200/50 dark:border-slate-600/50">
                      <div className="space-y-3">
                        {[
                          ["ClaveProporcionada", "heroicons:information-circle", "text-primary-500"],
                          ["ValidezTemporal", "heroicons:clock", "text-amber-500"],
                        ].map(([key, icon, color]) => (
                          <div key={key} className="flex items-start gap-2 p-3 bg-slate-50/70 dark:bg-[#18191a] border border-slate-200/40 dark:border-slate-600/40 rounded-lg">
                            <Icon icon={icon} className={`w-4 h-4 ${color} mt-0.5 flex-shrink-0`} />
                            <span className="text-sm text-slate-600 dark:text-slate-200">{t(`FormValidateAccessPublic.AccessForm.${key}`)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardBody>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Modal
        isOpen={isErrorModalOpen}
        onOpenChange={onErrorModalOpenChange}
        size="lg"
        placement="center"
        backdrop="blur"
        classNames={{
          backdrop: "bg-slate-900/50 backdrop-blur-md",
          base: "border-0 shadow-2xl bg-white/95 dark:bg-[#18191a] backdrop-blur-md",
        }}
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex items-center gap-4 pb-6 pt-8 px-8">
                <div className="w-12 h-12 bg-red-100 dark:bg-[#18191a] rounded-xl flex items-center justify-center">
                  <Icon icon="heroicons:exclamation-circle" className="w-6 h-6 text-red-600 dark:text-red-400" />
                </div>
                <h3 className="text-xl font-semibold text-slate-800 dark:text-slate-200">{t("FormValidateAccessPublic.Titles.ErrorAutenticacion")}</h3>
              </ModalHeader>
              <ModalBody className="pb-8 px-8">
                <div className="bg-red-50/80 dark:bg-[#18191a] border border-red-200/50 dark:border-red-800/30 rounded-xl p-6 mb-8">
                  <p className="text-red-800 dark:text-red-200 leading-relaxed font-medium">{error}</p>
                </div>
                <Button
                  color="primary"
                  variant="shadow"
                  size="lg"
                  onPress={onClose}
                  className="w-full font-semibold py-3"
                  startContent={<Icon icon="heroicons:check" className="w-5 h-5" />}
                >
                  {t("FormValidateAccessPublic.Navigation.Entendido")}
                </Button>
              </ModalBody>
            </>
          )}
        </ModalContent>
      </Modal>
    </div>
  );
};
