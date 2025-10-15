import { Icon } from "@iconify/react/dist/iconify.js";
import { GenericCard } from "@components/GenericCard";
import { ReactNode, useState } from "react";

type IconType =| "Field"| "Tag"| "Catalog"| "Schemas"| "Employee"| "Settings" | "ScheduledForms"| "AssignedForms";

const ICON_CONFIGS = {
  Field: {
    icon: "mdi:text-box-outline",
    iconClassName: "w-4 h-4 sm:w-5 sm:h-5 text-green-600 dark:text-green-400",
    iconBgClassName: "p-1.5 sm:p-2 bg-green-100 dark:bg-green-900/30 rounded-lg",
    submitButtonClassName: "flex items-center gap-2 px-3 py-2 sm:px-4 sm:py-2 rounded-lg font-medium transition-colors bg-green-500 hover:bg-green-600 text-white text-sm sm:text-base"
  },
  Tag: {
    icon: "mdi:tag-outline",
    iconClassName: "w-4 h-4 sm:w-5 sm:h-5 text-green-600 dark:text-green-400",
    iconBgClassName: "p-1.5 sm:p-2 bg-green-100 dark:bg-green-900/30 rounded-lg",
    submitButtonClassName: "flex items-center gap-2 px-3 py-2 sm:px-4 sm:py-2 rounded-lg font-medium transition-colors bg-green-500 hover:bg-green-600 text-white text-sm sm:text-base"
  },
  Catalog: {
    icon: "fluent:text-bullet-list-square-edit-20-regular",
    iconClassName: "w-4 h-4 sm:w-5 sm:h-5 text-green-600 dark:text-green-400",
    iconBgClassName: "p-1.5 sm:p-2 bg-green-100 dark:bg-green-900/30 rounded-lg",
    submitButtonClassName: "flex items-center gap-2 px-3 py-2 sm:px-4 sm:py-2 rounded-lg font-medium transition-colors bg-green-500 hover:bg-green-600 text-white text-sm sm:text-base"
  },
  Schemas: {
    icon: "mdi:shape-outline",
    iconClassName: "w-4 h-4 sm:w-5 sm:h-5 text-green-600 dark:text-green-400",
    iconBgClassName: "p-1.5 sm:p-2 bg-green-100 dark:bg-green-900/30 rounded-lg",
    submitButtonClassName: "flex items-center gap-2 px-3 py-2 sm:px-4 sm:py-2 rounded-lg font-medium transition-colors bg-green-500 hover:bg-green-600 text-white text-sm sm:text-base"
  },
  Employee: {
    icon: "heroicons:user-plus",
    iconClassName: "w-4 h-4 sm:w-5 sm:h-5 text-green-600 dark:text-green-400",
    iconBgClassName: "p-1.5 sm:p-2 bg-green-100 dark:bg-green-900/30 rounded-lg",
    submitButtonClassName: "flex items-center gap-2 px-3 py-2 sm:px-4 sm:py-2 rounded-lg font-medium transition-colors bg-green-500 hover:bg-green-600 text-white text-sm sm:text-base"
  },
  Settings: {
    icon: "heroicons:cog-6-tooth",
    iconClassName: "w-4 h-4 sm:w-5 sm:h-5 text-green-600 dark:text-green-400",
    iconBgClassName: "p-1.5 sm:p-2 bg-green-100 dark:bg-green-900/30 rounded-lg",
    submitButtonClassName: "flex items-center gap-2 px-3 py-2 sm:px-4 sm:py-2 rounded-lg font-medium transition-colors bg-green-500 hover:bg-green-600 text-white text-sm sm:text-base"
  },
  ScheduledForms: {
    icon: "mdi:calendar-clock",
    iconClassName: "w-4 h-4 sm:w-5 sm:h-5 text-blue-600 dark:text-blue-400",
    iconBgClassName: "p-1.5 sm:p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg",
    submitButtonClassName: "flex items-center gap-2 px-3 py-2 sm:px-4 sm:py-2 rounded-lg font-medium transition-colors bg-blue-500 hover:bg-blue-600 text-white text-sm sm:text-base"
  },
  AssignedForms: {
    icon: "mdi:clipboard-check-outline",
    iconClassName: "w-4 h-4 sm:w-5 sm:h-5 text-purple-600 dark:text-purple-400",
    iconBgClassName: "p-1.5 sm:p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg",
    submitButtonClassName: "flex items-center gap-2 px-3 py-2 sm:px-4 sm:py-2 rounded-lg font-medium transition-colors bg-purple-500 hover:bg-purple-600 text-white text-sm sm:text-base"
  }
} as const;



const DEFAULT_ICON_CONFIG = {
  icon: "heroicons:plus-circle",
  iconClassName: "w-4 h-4 sm:w-5 sm:h-5 text-green-600 dark:text-green-400",
  iconBgClassName: "p-1.5 sm:p-2 bg-green-100 dark:bg-green-900/30 rounded-lg",
  submitButtonClassName: "flex items-center gap-2 px-3 py-2 sm:px-4 sm:py-2 rounded-lg font-medium transition-colors bg-green-500 hover:bg-green-600 text-white text-sm sm:text-base"
};

interface ExpandableFormCardProps {
  title: string;
  expandedDescription: string;
  collapsedDescription: string;
  iconType?: IconType;
  customIcon?: string;
  customIconClassName?: string;
  customIconBgClassName?: string;
  children: ReactNode;
  onCancel?: () => void;
  onSubmit?: () => void;
  submitText: string;
  cancelText: string;
  customSubmitButtonClassName?: string;
  isSubmitDisabled?: boolean;
  maxHeight?: string;
  cardClassName?: string;
  isExpanded?: boolean;
  onToggleExpanded?: (expanded: boolean) => void;
}

export function ExpandableFormCard({
  title,
  expandedDescription,
  collapsedDescription,
  iconType,
  customIcon,
  customIconClassName,
  customIconBgClassName,
  children,
  onCancel,
  onSubmit,
  submitText,
  cancelText,
  customSubmitButtonClassName,
  isSubmitDisabled = false,
  maxHeight = "400px",
  cardClassName,
  isExpanded: controlledExpanded,
  onToggleExpanded
}: ExpandableFormCardProps) {
  const [internalExpanded, setInternalExpanded] = useState(false);
  
  const isExpanded = controlledExpanded !== undefined ? controlledExpanded : internalExpanded;
  
  const getIconConfig = () => {
    if (customIcon) {
      return DEFAULT_ICON_CONFIG;
    }
    
    if (iconType && ICON_CONFIGS[iconType]) {
      return ICON_CONFIGS[iconType];
    }
    
    return DEFAULT_ICON_CONFIG;
  };
  
  const iconConfig = getIconConfig();
  
  const finalIcon = customIcon || iconConfig.icon;
  const finalIconClassName = customIconClassName || iconConfig.iconClassName;
  const finalIconBgClassName = customIconBgClassName || iconConfig.iconBgClassName;
  const finalSubmitButtonClassName = customSubmitButtonClassName || iconConfig.submitButtonClassName;
  
  const handleToggle = () => {
    const newExpanded = !isExpanded;
    if (onToggleExpanded) {
      onToggleExpanded(newExpanded);
    } else {
      setInternalExpanded(newExpanded);
    }
  };
  
  const handleCancel = () => {
    if (onToggleExpanded) {
      onToggleExpanded(false);
    } else {
      setInternalExpanded(false);
    }
    onCancel?.();
  };
  
  const handleSubmit = () => {
    onSubmit?.();
  };
  
  return (
    <GenericCard sClassExtra={cardClassName}>
      <div className="space-y-1">
        <div className="flex items-start sm:items-center justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-sm sm:text-base md:text-lg leading-tight">
              {title}
            </h3>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">
              {isExpanded ? expandedDescription : collapsedDescription}
            </p>
          </div>
          
          <button
            onClick={handleToggle}
            className="flex-shrink-0 p-1.5 sm:p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors touch-manipulation"
            aria-label={isExpanded ? "Colapsar formulario" : "Expandir formulario"}
          >
            <div className={finalIconBgClassName}>
              <Icon icon={finalIcon} className={finalIconClassName} />
            </div>
          </button>
        </div>
        
        <div className={`transition-all duration-300 ease-in-out overflow-hidden ${
          isExpanded ? `max-h-[${maxHeight}] opacity-100` : 'max-h-0 opacity-0'
        }`}>
          <div className="space-y-4 sm:space-y-6 pt-3 sm:pt-4 border-t border-gray-200 dark:border-gray-700">
            {/* Contenido del formulario */}
            <div className="space-y-3 sm:space-y-4">
              {children}
            </div>
            
            {/* Botones de acción */}
            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-2 pt-3 sm:pt-4 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={handleCancel}
                className="flex items-center justify-center gap-2 px-3 py-2.5 sm:py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors text-sm sm:text-base touch-manipulation"
              >
                <Icon icon="heroicons:x-mark" className="w-4 h-4" />
                {cancelText}
              </button>
              
              <button
                onClick={handleSubmit}
                disabled={isSubmitDisabled}
                className={`${finalSubmitButtonClassName} ${isSubmitDisabled ? 'opacity-50 cursor-not-allowed' : ''} justify-center sm:justify-start touch-manipulation`}
              >
                <Icon icon={finalIcon} className="w-4 h-4" />
                {submitText}
              </button>
            </div>
          </div>
        </div>
      </div>
    </GenericCard>
  );
}