import { Avatar, Button, Dropdown, DropdownItem, DropdownMenu, DropdownTrigger } from "@heroui/react";
import { ThemeSwitch } from "@components/theme-switch";
import { LanguageMenu } from "./DashboardLanguage";
import { LogoutMenu } from "./DashboardLogout";
import { useAuthStore } from "shared/auth/authStore";
import { ChipRole } from "./components/ChipRole";
import { useTranslation } from "react-i18next";
import { useSidebar } from "./DashboardLayout";
import { Icon } from "@iconify/react/dist/iconify.js";

const SettingsIcon = ({ className = "" }: { className?: string }) => (
  <svg className={`w-5 h-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
    />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const UserIcon = ({ className = "" }: { className?: string }) => (
  <svg className={`w-5 h-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
  </svg>
);

export const DashboardHeader = () => {
  const user = useAuthStore((state) => state.user);
  const { t } = useTranslation(["common"]);
  const { isOpen, toggle } = useSidebar();

  return (
    <div className="flex items-center justify-between px-4 py-2 bg-white dark:bg-[#18191a] border-b border-gray-200 dark:border-gray-700 shadow-sm h-14">
      {/* Lado izquierdo - Botón menú y logo */}
      <div className="flex items-center gap-4">
        <Button
          isIconOnly
          variant="light"
          className={`
              w-8 h-8 p-0 
              text-gray-600 dark:text-gray-300 
              hover:bg-gray-200 dark:hover:bg-gray-700 
              transition-transform duration-200 
              rounded border border-gray-300 dark:border-gray-600
              ${isOpen ? "rotate-0" : "rotate-180"}
            `}
          onPress={toggle}
          aria-label={isOpen ? "Cerrar menú" : "Abrir menú"}
        >
          <Icon icon="mdi:chevron-left" className="w-5 h-5" />
        </Button>
      </div>

      {/* Lado derecho - Acciones del header */}
      <div className="flex items-center gap-2">
        {/* Switch de tema */}
        <ThemeSwitch />

        {/* Selector de idioma */}
        <LanguageMenu />

        {/* Notificaciones */}

        {/* <Badge content="5" color="danger" size="sm" placement="top-right">
          <Button isIconOnly variant="light" className="text-gray-600 dark:text-gray-400" size="sm">
            <BellIcon />
          </Button>
        </Badge> */}

        <LogoutMenu />
        {/* Menú de usuario */}
        <Dropdown placement="bottom-end">
          <DropdownTrigger>
            <div className="flex items-center gap-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg p-1.5 transition-colors">
              <Avatar
                size="sm"
                name={user?.fullname
                  ?.split(" ")
                  .map((n) => n[0])
                  .join("")}
                className="w-10 h-10 text-xs"
              />
            </div>
          </DropdownTrigger>
          <DropdownMenu aria-label="User menu" className="w-[280px]">
            {/* Header del dropdown con info del usuario */}
            <DropdownItem key="user-info" className="h-14 gap-2 opacity-100" textValue="User Info" isReadOnly>
              <div className="flex items-center gap-3">
                <Avatar
                  size="md"
                  name={user?.fullname
                    ?.split(" ")
                    .map((n) => n[0])
                    .join("")}
                  className="w-10 h-10"
                />
                <div className="flex flex-col">
                  <p className="text-sm font-semibold">{user?.fullname}</p>
                  <div className="flex flex-wrap gap-1">
                    {user?.groups
                      ?.slice()
                      .sort((a, b) => a.localeCompare(b))
                      .map((group, index) => <ChipRole key={index} group={group} />)}
                  </div>
                </div>
              </div>
            </DropdownItem>

            <DropdownItem key="profile" startContent={<UserIcon />}>
              {t("profile", "Perfil")}
            </DropdownItem>

            <DropdownItem key="settings" startContent={<SettingsIcon />}>
              {t("settings", "Configuración")}
            </DropdownItem>

          </DropdownMenu>
        </Dropdown>
      </div>
    </div>
  );
};
