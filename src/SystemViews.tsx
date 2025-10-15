import i18n from "../public/i18n/i18n";

export interface InformationRoute {
  pageName: string;
  routePage: string;
  icon?: React.ComponentType;
}

export enum SystemViews {
  Dashboard,
  TenantRegister,
  FieldConfiguration,
  TagConfiguration,
  FormList,
  FormConfiguration,
  Participant,
  Resourses,
  Reports,
  Asset,
  CreateForms,
  EditForm,
  ViewForm,
  UserRegister, //TO:Agregaciones de el registro de usuarios de Cognito
  // Index
  GeneralIndex,
  TenantIndex,
  AssimentGeneral
  //BaseIndex,
  //SchemaIndex,
  //AssetIndex,
  //EmployeeIndex,
  //Catalogs,
}

export const ViewRoute: Record<SystemViews, InformationRoute> = {
  [SystemViews.Dashboard]: {
    pageName: "",
    routePage: "/dashboard",
  },
  //customer
  [SystemViews.TenantRegister]: {
    pageName: "",
    routePage: "/dashboard/systems",
  },
  [SystemViews.FieldConfiguration]: {
    pageName: "",
    routePage: "/dashboard/fields",
  },
  [SystemViews.FormList]: {
    pageName: "",
    routePage: "/dashboard/forms",
  },
  [SystemViews.FormConfiguration]: {
    pageName: "",
    routePage: "/dashboard/forms/configuration/{parametro}",
  },
  [SystemViews.TagConfiguration]: {
    pageName: "",
    routePage: "/dashboard/schema/tags",
  },
  [SystemViews.Participant]: {
    pageName: "",
    routePage: "/dashboard/participants",
  },
  [SystemViews.Resourses]: {
    pageName: "",
    routePage: "/dashboard/pendiente",
  },
  [SystemViews.Reports]: {
    pageName: "",
    routePage: "/dashboard/pendiente",
  },
  [SystemViews.Asset]: {
    pageName: "",
    routePage: "/dashboard/responses",
  },
  [SystemViews.CreateForms]: {
    pageName: "",
    routePage: "/dashboard/response/create",
  },
  [SystemViews.EditForm]: {
    pageName: "",
    routePage: "/dashboard/response/edit",
  },
  //TO:Agregaciones de el registro de usuarios de Cognito
  [SystemViews.UserRegister]: {
    pageName: "",
    routePage: "/dashboard/users",
  },
  // index
  [SystemViews.TenantIndex]: {
    pageName: "",
    routePage: "/dashboard/tenant",
  },
  [SystemViews.GeneralIndex]: {
    pageName: "",
    routePage: "/dashboard/general",
  },
  [SystemViews.ViewForm]: {
    pageName: "",
    routePage: "/dashboard/response/review",
  },
  [SystemViews.AssimentGeneral]: {
    pageName: "",
    routePage: "/forms/configuration/:formId/assignments",
  },
  // [SystemViews.UserIndex]: { //TO:Agregaciones de el registro de usuarios de Cognito
  //   pageName: "",
  //   routePage: "/dashboard/user",
  // },

};

function updateTranslations() {
  ViewRoute[SystemViews.Dashboard].pageName = i18n.t("Dashboard");
  ViewRoute[SystemViews.TenantRegister].pageName = i18n.t("pageNames:Page.AdministrarTenants");
  ViewRoute[SystemViews.FieldConfiguration].pageName = i18n.t("pageNames:Page.FieldConfiguration");
  ViewRoute[SystemViews.TagConfiguration].pageName = i18n.t("pageNames:Page.TagConfiguration");
  ViewRoute[SystemViews.FormList].pageName = i18n.t("pageNames:Page.FormList");
  ViewRoute[SystemViews.FormConfiguration].pageName = i18n.t("pageNames:Page.FormConfiguration");
  ViewRoute[SystemViews.Resourses].pageName = i18n.t("pageNames:Page.Resourses");
  ViewRoute[SystemViews.Participant].pageName = i18n.t("pageNames:Page.Personal");
  ViewRoute[SystemViews.Reports].pageName = i18n.t("pageNames:Page.Reports");
  ViewRoute[SystemViews.Asset].pageName = i18n.t("pageNames:Page.Forms");
  ViewRoute[SystemViews.CreateForms].pageName = i18n.t("pageNames:Page.CreateForms");
  ViewRoute[SystemViews.EditForm].pageName = i18n.t("pageNames:Page.EditForm");
  ViewRoute[SystemViews.ViewForm].pageName = i18n.t("pageNames:Page.ViewForm");
  //TO:Agregaciones de el registro de usuarios de Cognito
  ViewRoute[SystemViews.UserRegister].pageName = i18n.t("pageNames:Page.Users");
  // index
  ViewRoute[SystemViews.TenantIndex].pageName = i18n.t("pageNames:Index.NombreTenant");//NombreTenant
  ViewRoute[SystemViews.GeneralIndex].pageName = i18n.t("pageNames:Index.GeneralIndex");
  ViewRoute[SystemViews.AssimentGeneral].pageName = i18n.t("pageNames:Index.AssimmentGeneral");
}

updateTranslations();

i18n.on("languageChanged", function () {
  updateTranslations();
});
