import { Avatar, Button, Card, Chip, Skeleton } from "@heroui/react";
import { useTranslation } from "react-i18next";
import { useMemo } from "react";

// Interfaces para el componente
export interface TimelineItemProps {
  id: string;
  employeeName: string;
  assignedByName: string;
  borrowAt: string;
  returnedAt?: string;
  returnReason?: string;
  status: "Assigned" | "Returned";
  daysAssigned: number;
  //   hasSignatures: boolean;
  createdAt: string;
}

export interface TimelineConfig {
  maxItems?: number;
  showAvatars?: boolean;
  showDaysCounter?: boolean;
  showSignatureStatus?: boolean;
  showReturnReason?: boolean;
  compactView?: boolean;
  colorScheme?: "default" | "success" | "primary" | "secondary" | "warning" | "danger";
}

export interface AssetAssignmentTimelineProps {
  items: TimelineItemProps[];
  config?: TimelineConfig;
  title?: string;
  isLoading?: boolean;
  onItemClick?: (item: TimelineItemProps) => void;
  onViewAll?: () => void;
  className?: string;
}

export function AssetAssignmentTimeline({ items, config = {}, title, isLoading = false, onItemClick, onViewAll, className = "" }: AssetAssignmentTimelineProps) {
  const { t } = useTranslation(["response", "common"]);

  const {
    maxItems = 10,
    showAvatars = true,
    showDaysCounter = true,
    // showSignatureStatus = true,
    showReturnReason = true,
    compactView = false,
    colorScheme = "default",
  } = config;

  // Procesar items para mostrar
  const displayItems = useMemo(() => {
    return items.slice(0, maxItems);
  }, [items, maxItems]);

  const hasMoreItems = items.length > maxItems;

  // Configuración de colores por estado
  const getStatusConfig = (status: TimelineItemProps["status"]) => {
    switch (status) {
      case "Assigned":
        return {
          chipColor: "success" as const,
          chipText: t("asset:Timeline.Status.WithAssignments"),
          iconColor: "text-success-500",
          lineColor: "border-success-300",
          dotColor: "bg-success-500",
        };
      case "Returned":
        return {
          chipColor: "default" as const,
          chipText: t("asset:Timeline.Status.Returned"),
          iconColor: "text-default-500",
          lineColor: "border-default-300",
          dotColor: "bg-default-500",
        };
      default:
        return {
          chipColor: "default" as const,
          chipText: status,
          iconColor: "text-default-500",
          lineColor: "border-default-300",
          dotColor: "bg-default-500",
        };
    }
  };

  // Configuración de colores del esquema general
  const getSchemeColors = () => {
    switch (colorScheme) {
      case "success":
        return "from-success-400 to-success-600";
      case "primary":
        return "from-primary-400 to-primary-600";
      case "secondary":
        return "from-secondary-400 to-secondary-600";
      case "warning":
        return "from-warning-400 to-warning-600";
      case "danger":
        return "from-danger-400 to-danger-600";
      default:
        return "from-default-400 to-default-600";
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("es-ES", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getEmployeeInitials = (name: string) => {
    if (!name || typeof name !== "string") {
      return "??";
    }

    return name
      .trim()
      .split(" ")
      .map((word) => word.charAt(0))
      .join("")
      .substring(0, 2)
      .toUpperCase();
  };

  if (isLoading) {
    return (
      <Card className={`w-full border-0 bg-content1 shadow-md ${className}`} radius="lg">
        <div className="p-6">
          <div className="space-y-6">
            {[...Array(3)].map((_, index) => (
              <div key={index} className="flex items-start space-x-4">
                <Skeleton className="w-10 h-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="w-3/4 h-4 rounded" />
                  <Skeleton className="w-1/2 h-3 rounded" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>
    );
  }

  if (displayItems.length === 0) {
    return (
      <Card className={`w-full border-0 bg-content1 shadow-md ${className}`} radius="lg">
        <div className="p-8 text-center">
          <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-default-100 to-default-200 dark:from-default-200/20 dark:to-default-300/20 rounded-2xl flex items-center justify-center shadow-md">
            <svg className="w-10 h-10 text-default-500 dark:text-default-400" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-foreground-700 dark:text-foreground-300 mb-2">{t("asset:Timeline.NoHistory")}</h3>
          <p className="text-sm text-foreground-500 dark:text-foreground-400">{t("asset:Timeline.NoHistoryDescription")}</p>
        </div>
      </Card>
    );
  }

  return (
    <div className="p-6">
      {title && (
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3 pb-2">
            <div className={`w-3 h-8 rounded-full bg-gradient-to-b ${getSchemeColors()}`}></div>
            <h3 className="text-xl font-semibold text-foreground dark:text-foreground">{title}</h3>
          </div>
          <div className="flex items-center space-x-2">
            <Chip size="sm" variant="flat" color={colorScheme}>
              {items.length} {t("asset:Timeline.Registros")}
            </Chip>
            {hasMoreItems && onViewAll && (
              <Button size="sm" variant="flat" color={colorScheme} onPress={onViewAll} className="text-xs">
                {t("common:Actions.ViewAll")}
              </Button>
            )}
          </div>
        </div>
      )}

      <div className="relative">
        {displayItems.map((item, index) => {
          const statusConfig = getStatusConfig(item.status);
          const isLast = index === displayItems.length - 1;

          return (
            <div key={item.id} className="relative">
              {/* Línea vertical */}
              {!isLast && <div className={`absolute left-5 top-12 w-0.5 h-full ${statusConfig.lineColor} border-l-2 border-dashed opacity-30`} />}

              {/* Item */}
              <div
                className={`relative flex items-start space-x-4 pb-6 ${onItemClick ? "cursor-pointer hover:bg-content2/30 rounded-lg p-2 -m-2 transition-colors" : ""}`}
                onClick={() => onItemClick?.(item)}
              >
                <div className="relative flex-shrink-0">
                  {showAvatars ? (
                    <Avatar size={compactView ? "sm" : "md"} name={getEmployeeInitials(item.employeeName)} className={`${statusConfig.dotColor} text-white font-semibold`} />
                  ) : (
                    <div className={`w-4 h-4 rounded-full ${statusConfig.dotColor} border-2 border-content1 shadow-sm`} />
                  )}
                </div>

                {/* Contenido */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="font-semibold text-foreground dark:text-foreground truncate">{item.employeeName}</h4>
                        <Chip size="sm" color={statusConfig.chipColor} variant="flat">
                          {statusConfig.chipText}
                        </Chip>
                      </div>

                      <div className={`space-y-1 ${compactView ? "text-xs" : "text-sm"} text-foreground-600 dark:text-foreground-400`}>
                        <div className="flex items-center space-x-4">
                          <span>
                            <strong>{t("asset:Timeline.FechaAsignado")}:</strong> {formatDate(item.borrowAt)}
                          </span>
                          {showDaysCounter && (
                            <span className="flex items-center space-x-1">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                              </svg>
                              <span>
                                {item.daysAssigned} {t("asset:Timeline.Dias")}
                              </span>
                            </span>
                          )}
                        </div>
                        <div className="flex items-center space-x-4">
                          <span>
                            <strong>{t("asset:Timeline.AsignadoPor")}:</strong> {item.assignedByName}
                          </span>
                        </div>

                        {item.returnedAt && (
                          <div>
                            <strong>{t("asset:Timeline.FechaDevuelto")}:</strong> {formatDate(item.returnedAt)}
                          </div>
                        )}

                        {showReturnReason && item.returnReason && (
                          <div className="flex items-start space-x-2">
                            <strong>{t("asset:Timeline.RazonDevuelto")}:</strong>
                            <span className="flex-1">{item.returnReason}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {hasMoreItems && !onViewAll && (
        <div className="pt-4 border-t border-divider">
          <p className="text-sm text-foreground-500 text-center">{t("asset:Timeline.ShowingRecords", { shown: displayItems.length, total: items.length })}</p>
        </div>
      )}
    </div>
  );
}
