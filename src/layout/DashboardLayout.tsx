import { Card, CardBody } from "@heroui/react";
import { motion } from "framer-motion";
import { createContext, useContext, useState } from "react";
import { Outlet } from "react-router-dom";
import { DashboardHeader } from "./DashboardHeader";
import { DashboardNavigation } from "./DashboardNavigation";

// Context para manejar el estado del sidebar
interface SidebarContextType {
  isOpen: boolean;
  toggle: () => void;
}

const SidebarContext = createContext<SidebarContextType | undefined>(undefined);

export const useSidebar = () => {
  const context = useContext(SidebarContext);
  if (context === undefined) {
    throw new Error("useSidebar must be used within a SidebarProvider");
  }
  return context;
};

export function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true); // Sidebar visible por defecto

  const sidebarContextValue: SidebarContextType = {
    isOpen: sidebarOpen,
    toggle: () => setSidebarOpen(!sidebarOpen),
  };

  return (
    <SidebarContext.Provider value={sidebarContextValue}>
      <div className="flex flex-col h-screen bg-gray-50 dark:bg-[#0f1011]">
        {/* Header */}
        <DashboardHeader />

        <div className="flex flex-1 overflow-hidden relative">
          {/* Overlay solo para móviles */}
          {sidebarOpen && (
            <div
              className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
              onClick={() => setSidebarOpen(false)}
              style={{ top: "56px" }}
            />
          )}

          {/* Sidebar */}
          <motion.div
            className="relative z-30 h-full bg-white dark:bg-[#111] border-r border-gray-200 dark:border-gray-800 shadow-md"
            animate={{ width: sidebarOpen ? 280 : 0, opacity: sidebarOpen ? 1 : 0 }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
            style={{ overflow: "hidden" }}
          >
            <DashboardNavigation />
          </motion.div>

          {/* Contenido principal */}
          <div className="flex-1 overflow-auto bg-white dark:bg-[#18191a] transition-all duration-300">
            <Card className="h-full flex flex-col dark:bg-[#18191a] rounded-none border-0">
              <CardBody className="flex-grow p-0 overflow-hidden">
                <div className="h-full overflow-auto p-6">
                  <Outlet />
                </div>
              </CardBody>
            </Card>
          </div>
        </div>
      </div>
    </SidebarContext.Provider>
  );
}
