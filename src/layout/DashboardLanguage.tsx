import mx from "@assets/Icons/mx.svg";
import us from "@assets/Icons/us.svg";
import { Button, Listbox, ListboxItem, Popover, PopoverContent, PopoverTrigger } from "@heroui/react";
import { LanguageIcon } from "@styles/Icons";
import { useState } from "react";
import { useTranslation } from "react-i18next";

export const LANGUAGES = [
  { flag: mx, label: "Español (México)", code: "es" },
  { flag: us, label: "English (United States)", code: "en" },
];

export const LanguageMenu = () => {
  const { t } = useTranslation("common");
  const { i18n } = useTranslation();

  const [isOpen, setIsOpen] = useState(false);

  const handleChangeLanguage = (lang_code: string) => {
    i18n.changeLanguage(lang_code);
    localStorage.setItem("cs-lang", lang_code);
    setIsOpen(false);
  };

  return (
    <Popover backdrop="opaque" isOpen={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button isIconOnly variant="light">
          <LanguageIcon />
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-[240px] p-4">
        <div className="px-1 py-2 w-full">
          <div className="flex items-center justify-center">
            <p className="text-medium font-bold text-foreground">{t("Comunes.ModalLenguaje.CambiarLenguaje")}</p>
          </div>
        </div>
        <Listbox aria-label="Languages">
          {LANGUAGES.map(({ flag, code, label }) => (
            <ListboxItem key={code} startContent={<img src={flag} alt={label} className="w-5 h-5 rounded-full" />} onPress={() => handleChangeLanguage(code)}>
              {label}
            </ListboxItem>
          ))}
        </Listbox>
      </PopoverContent>
    </Popover>
  );
};
