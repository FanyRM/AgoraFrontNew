import i18n from "i18next";
import i18nBackend from "i18next-http-backend";
import { initReactI18next } from "react-i18next";
import i18nConfig from "./i18nConfig";

const currentHost = window.location.origin;
const savedLanguage = localStorage.getItem("cs-lang") || "es";

i18n
  .use(i18nBackend)
  .use(initReactI18next)
  .init({
    fallbackLng: "es",
    lng: savedLanguage,
    ns: i18nConfig.namespaces,
    defaultNS: "common",
    interpolation: {
      escapeValue: false,
    },
    backend: {
      loadPath: `${currentHost}/i18n/{{lng}}/{{ns}}.json`,
    },
  });

export default i18n;
