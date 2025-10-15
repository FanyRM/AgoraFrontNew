import { Button, Card, CardBody } from "@heroui/react";
import { motion, AnimatePresence } from "framer-motion";
import { ReactNode, useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuthStore } from "shared/auth/authStore";
import { NavigationItems } from "./components/NavigationItems";
import { useSidebar } from "./DashboardLayout";
import { hasGroup } from "shared/auth/authRolesHelper";

// Icono de cerrar
const CloseIcon = ({ className = "" }: { className?: string }) => (
  <svg className={`w-5 h-5 ${className}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
  </svg>
);

export const DashboardNavigation = () => {
  const { t } = useTranslation(["pageNames", "common"]);
  const user = useAuthStore((state) => state.user);
  const navigate = useNavigate();
  const { isOpen, toggle } = useSidebar();
  const [isMobile, setIsMobile] = useState<boolean>(false);

  // Hook para detectar el tamaño de pantalla
  useEffect(() => {
    const checkScreenSize = () => {
      const width = window.innerWidth;
      setIsMobile(width < 768); // Mobile: < 768px
    };
    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);
    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  // Bloquear scroll del body cuando el sidebar esté abierto en móvil
  useEffect(() => {
    if (isMobile && isOpen) {
      document.body.style.overflow = "hidden";
      document.body.style.position = "fixed";
      document.body.style.width = "100%";
    } else {
      document.body.style.overflow = "";
      document.body.style.position = "";
      document.body.style.width = "";
    }
    // Cleanup
    return () => {
      document.body.style.overflow = "";
      document.body.style.position = "";
      document.body.style.width = "";
    };
  }, [isMobile, isOpen]);

  const BotonBarra = ({ url, text, icon }: { url: string; text: string; icon: ReactNode }) => {
    const location = useLocation();
    const isActive = location.pathname === url;
    return (
      <Button
        radius="md"
        variant="light"
        fullWidth
        startContent={icon}
        className={`h-11 dark:text-gray-300 justify-start text-left pl-3 transition-all duration-300 ${
          isActive
            ? "bg-blue-500/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400 border shadow-sm border-blue-200/50 dark:border-blue-500/30 font-medium"
            : "hover:bg-slate-100/80 dark:hover:bg-slate-700/40 hover:shadow-sm text-slate-600 dark:text-slate-300"
        }`}
        onPress={() => {
          navigate(url);
          // Cerrar sidebar automáticamente en móvil después de navegar
          if (isMobile) {
            toggle();
          }
        }}
      >
        <div className={`text-sm transition-all duration-300 ${isActive ? "transform translate-x-0.5" : ""}`}>{text}</div>
      </Button>
    );
  };

  // Sidebar content
  const sidebarContent = (
    <Card className="flex flex-col h-full bg-white dark:bg-[#18191a] rounded-none border-0 border-r border-gray-200 dark:border-gray-700 shadow-lg">
      {/* Header con botón de cerrar en móvil */}
      {isMobile && (
        <div className="flex justify-between items-center p-3 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200">{t("common:menu", "Menú")}</h2>
          <Button isIconOnly variant="light" size="sm" onPress={toggle} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
            <CloseIcon />
          </Button>
        </div>
      )}
      {/* Navegación principal */}
      <CardBody className="flex-grow overflow-y-auto px-2 py-4">
        {Object.entries(
          NavigationItems.filter(({ groupAccess }) => hasGroup(user, groupAccess)).reduce<Record<string, { url: string; textKey: string; icon: ReactNode }[]>>(
            (acc, { section, items }) => {
              if (!acc[section]) acc[section] = [];
              acc[section].push(...items);
              return acc;
            },
            {},
          ),
        ).map(([section, items]) => {
          // Elimina duplicados por URL
          const uniqueItems = Array.from(new Map(items.map((item) => [item.url, item])).values());
          return (
            <div key={section} className="mb-6">
              {/* Header de sección con línea decorativa */}
              <div className="px-2 pb-2">
                <h2 className="text-xs uppercase text-gray-400 dark:text-gray-500 tracking-wide font-semibold px-1 mb-2">{t(section)}</h2>
              </div>
              <nav className="space-y-1.5 px-1">
                {uniqueItems.map(({ url, textKey, icon }) => (
                  <BotonBarra key={url} url={url} text={t(textKey)} icon={icon} />
                ))}
              </nav>
            </div>
          );
        })}
      </CardBody>
    </Card>
  );

  // En desktop, renderizar normalmente
  if (!isMobile) {
    return (
      <div className="relative h-full" style={{ width: 280 }}>
        {sidebarContent}
      </div>
    );
  }

  // En mobile, usar portal para renderizar fuera del contenedor padre
  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/50 z-[9998]"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggle();
            }}
            onTouchStart={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 9998,
              pointerEvents: "auto",
            }}
          />
          {/* Sidebar */}
          <motion.div
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="fixed left-0 z-[9999]"
            style={{
              top: "56px",
              height: "calc(100vh - 56px)",
              width: 280,
              pointerEvents: "auto",
            }}
            onClick={(e) => {
              e.stopPropagation();
            }}
          >
            {sidebarContent}
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body,
  );
};