import { BreadcrumbItem, Breadcrumbs, Button, Dropdown, DropdownItem, DropdownMenu, DropdownTrigger } from "@heroui/react";
import { ChevronRightIcon } from "@styles/Icons";
import React from "react";
import { SystemViews, ViewRoute } from "SystemViews";

interface BreadcrumbProps {
  routes: SystemViews[];
  params?: RouteParam[] | null;
}

export interface RouteParam {
  route: SystemViews;
  param: string;
}

export const DashboardBreadcumbs: React.FC<BreadcrumbProps> = ({ routes, params }) => {
  // Función para obtener la ruta completa con parámetros
  const getRouteWithParams = (route: SystemViews) => {
    const hasParams = params?.find((vista) => vista.route === route)?.param ?? "";
    return hasParams ? ViewRoute[route].routePage.replace("{parametro}", hasParams) : ViewRoute[route].routePage;
  };

  // Función para navegar (puedes reemplazar con tu lógica de navegación)
  const handleNavigation = (route: string) => {
    // Aquí puedes usar tu router preferido (Next.js router, React Router, etc.)
    window.location.href = route;
  };

  return (
    <div className="w-full">
      {/* Breadcrumbs para Desktop */}
      <div className="hidden md:block">
        <Breadcrumbs
          classNames={{
            list: "mb-4 sm:mb-6 text-sm sm:text-base lg:text-lg",
          }}
          itemClasses={{
            item: `
              dark:text-gray-400
              data-[current=true]:font-semibold
              data-[current=true]:dark:text-white
              data-[current=true]:bg-gray-200
              data-[current=true]:dark:bg-gray-800
              data-[current=true]:text-gray-900
              data-[current=true]:dark:text-gray-100
              data-[current=true]:px-3
              data-[current=true]:py-1
              data-[current=true]:rounded-lg
              px-2 py-1 rounded-md
              hover:bg-gray-100 dark:hover:bg-gray-700
              transition-colors duration-200
              cursor-pointer
              text-sm lg:text-base
            `,
          }}
          variant="light"
          separator={<ChevronRightIcon />}
        // Sin maxItems ni configuración de colapso para desktop
        >
          {routes.map((key, index) => {
            const currentRoute = index === routes.length - 1;
            const routePage = getRouteWithParams(key);

            return (
              <BreadcrumbItem key={index} href={routePage} isCurrent={currentRoute}>
                <div className="flex items-center gap-1">
                  <span>
                    {ViewRoute[key].pageName}
                  </span>
                </div>
              </BreadcrumbItem>
            );
          })}
        </Breadcrumbs>
      </div>

      {/* Breadcrumbs para Mobile */}
      <div className="block md:hidden">
        <Breadcrumbs
          classNames={{
            list: "mb-4 text-sm",
          }}
          itemClasses={{
            item: `
              dark:text-gray-400
              data-[current=true]:font-semibold
              data-[current=true]:dark:text-white
              data-[current=true]:bg-gray-200
              data-[current=true]:dark:bg-gray-800
              data-[current=true]:text-gray-900
              data-[current=true]:dark:text-gray-100
              data-[current=true]:px-2
              data-[current=true]:py-1
              data-[current=true]:rounded-lg
              px-1 py-1 rounded-md
              hover:bg-gray-100 dark:hover:bg-gray-700
              transition-colors duration-200
              cursor-pointer
              text-xs
              max-w-[100px]
              truncate
            `,
          }}
          variant="light"
          separator={<ChevronRightIcon />}
          maxItems={3} // Solo para mobile
          itemsBeforeCollapse={1}
          itemsAfterCollapse={1}
          renderEllipsis={({ items, ellipsisIcon, separator }) => (
            <div className="flex items-center">
              <Dropdown>
                <DropdownTrigger>
                  <Button
                    isIconOnly
                    className="min-w-5 w-5 h-5"
                    size="sm"
                    variant="flat"
                  >
                    {ellipsisIcon}
                  </Button>
                </DropdownTrigger>
                <DropdownMenu
                  aria-label="Rutas ocultas"
                  onAction={(key) => {
                    const index = parseInt(key as string);
                    const route = routes[index];
                    const routePage = getRouteWithParams(route);
                    handleNavigation(routePage);
                  }}
                >
                  {items.map((item) => {
                    // Necesitamos encontrar el índice real del route colapsado
                    const realIndex = routes.findIndex((route) => {
                      const routePage = getRouteWithParams(route);
                      return item.href === routePage;
                    });

                    // Extraer el texto para el textValue
                    const textValue = typeof item.children === 'string' ? item.children : ViewRoute[routes[realIndex]]?.pageName || '';

                    return (
                      <DropdownItem key={realIndex.toString()} textValue={textValue}>
                        <span className="text-xs">
                          {item.children}
                        </span>
                      </DropdownItem>
                    );
                  })}
                </DropdownMenu>
              </Dropdown>
              {separator}
            </div>
          )}
        >
          {routes.map((key, index) => {
            const currentRoute = index === routes.length - 1;
            const routePage = getRouteWithParams(key);

            return (
              <BreadcrumbItem key={index} href={routePage} isCurrent={currentRoute}>
                <div className="flex items-center gap-1">
                  <span className="truncate">
                    {ViewRoute[key].pageName}
                  </span>
                </div>
              </BreadcrumbItem>
            );
          })}
        </Breadcrumbs>
      </div>
    </div>
  );
};