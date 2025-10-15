"use client";
import type { ComponentProps } from "react";
import React from "react";
import { useControlledState } from "@react-stately/utils";
import { m, LazyMotion, domAnimation } from "framer-motion";

// Función cn simple compatible con objetos condicionales
function cn(...inputs: (string | Record<string, boolean> | undefined | null | false)[]): string {
  const classes: string[] = [];
  
  inputs.forEach(input => {
    if (!input) return;
    
    if (typeof input === 'string') {
      classes.push(input);
    } else if (typeof input === 'object' && input !== null) {
      Object.entries(input).forEach(([key, value]) => {
        if (value) classes.push(key);
      });
    }
  });
  
  return classes.join(' ');
}

export type RowStepProps = {
  title?: React.ReactNode;
  fullTitle?: string;
  className?: string;
  stepNumber?: number;
};

export interface RowStepsProps extends React.HTMLAttributes<HTMLButtonElement> {
  steps?: RowStepProps[];
  color?: "primary" | "secondary" | "success" | "warning" | "danger" | "default";
  currentStep?: number;
  defaultStep?: number;
  hideProgressBars?: boolean;
  className?: string;
  stepClassName?: string;
  onStepChange?: (stepIndex: number) => void;
  startingNumber?: number;
  totalSteps?: number;
}

function CheckIcon(props: ComponentProps<"svg">) {
  return (
    <svg {...props} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <m.path
        animate={{ pathLength: 1 }}
        d="M5 13l4 4L19 7"
        initial={{ pathLength: 0 }}
        strokeLinecap="round"
        strokeLinejoin="round"
        transition={{
          delay: 0.2,
          type: "tween",
          ease: "easeOut",
          duration: 0.3,
        }}
      />
    </svg>
  );
}

const RowSteps = React.forwardRef<HTMLButtonElement, RowStepsProps>(
  (
    {
      color = "primary",
      steps = [],
      defaultStep = 0,
      onStepChange,
      currentStep: currentStepProp,
      hideProgressBars = false,
      stepClassName,
      className,
      startingNumber = 1,
      totalSteps,
      ...props
    },
    ref,
  ) => {
    const [currentStep, setCurrentStep] = useControlledState(
      currentStepProp,
      defaultStep,
      onStepChange,
    );
    
    // Mapeo de colores a clases de Tailwind con soporte para modo oscuro
    const colorMap = React.useMemo(() => {
      const colors = {
        primary: {
          active: "text-blue-600 border-blue-600 dark:text-blue-400 dark:border-blue-400",
          complete: "bg-blue-600 border-blue-600 text-white dark:bg-blue-500 dark:border-blue-500",
          progressBar: "bg-blue-600 dark:bg-blue-500"
        },
        secondary: {
          active: "text-gray-600 border-gray-600 dark:text-gray-300 dark:border-gray-400",
          complete: "bg-gray-600 border-gray-600 text-white dark:bg-gray-500 dark:border-gray-500",
          progressBar: "bg-gray-600 dark:bg-gray-500"
        },
        success: {
          active: "text-green-600 border-green-600 dark:text-green-400 dark:border-green-400",
          complete: "bg-green-600 border-green-600 text-white dark:bg-green-500 dark:border-green-500",
          progressBar: "bg-green-600 dark:bg-green-500"
        },
        warning: {
          active: "text-orange-600 border-orange-600 dark:text-orange-400 dark:border-orange-400",
          complete: "bg-orange-600 border-orange-600 text-white dark:bg-orange-500 dark:border-orange-500",
          progressBar: "bg-orange-600 dark:bg-orange-500"
        },
        danger: {
          active: "text-red-600 border-red-600 dark:text-red-400 dark:border-red-400",
          complete: "bg-red-600 border-red-600 text-white dark:bg-red-500 dark:border-red-500",
          progressBar: "bg-red-600 dark:bg-red-500"
        },
        default: {
          active: "text-gray-600 border-gray-600 dark:text-gray-300 dark:border-gray-400",
          complete: "bg-gray-600 border-gray-600 text-white dark:bg-gray-500 dark:border-gray-500",
          progressBar: "bg-gray-600 dark:bg-gray-500"
        }
      };
      return colors[color] || colors.primary;
    }, [color]);

    // Configuración responsiva basada en el número de pasos
    const stepConfig = React.useMemo(() => {
      const numSteps = steps.length;
      
      if (numSteps <= 2) {
        return {
          stepFlex: "flex-1", 
          minStepWidth: "min-w-[200px]", 
          maxStepWidth: "max-w-none", 
          stepHeight: "h-[65px]",
          progressFlex: "flex-1", 
          progressHeight: "h-1.5",
          titleSize: "text-sm",
          circleSize: "h-8 w-8", 
          iconSize: "h-5 w-5",
          titleLines: "line-clamp-2", 
          gap: "gap-0"
        };
      } else if (numSteps <= 8) {
        return {
          stepFlex: "flex-1", 
          minStepWidth: `min-w-[${Math.max(120, Math.floor(800 / numSteps))}px]`, 
          maxStepWidth: "max-w-none",
          stepHeight: "h-[65px]",
          progressFlex: "flex-1", 
          progressHeight: "h-1.5", 
          titleSize: "text-xs",
          circleSize: "h-8 w-8",
          iconSize: "h-4 w-4",
          titleLines: "line-clamp-2", 
          gap: "gap-0"
        };
      } else {
        // Más de 6 pasos (modo carrusel)
        return {
          stepFlex: "flex-none", 
          minStepWidth: "min-w-[100px]",
          maxStepWidth: "max-w-[100px]",
          stepHeight: "h-[60px]",
          progressFlex: "flex-none w-[50px]", 
          progressHeight: "h-1",
          titleSize: "text-xs",
          circleSize: "h-8 w-8",
          iconSize: "h-4 w-4",
          titleLines: "line-clamp-1",
          gap: "gap-0"
        };
      }
    }, [steps.length]);

    return (
      <nav aria-label="Progress" className="w-full">
        <div className="relative flex justify-center w-full">
          <ol className={cn(
            "flex items-center w-full", 
            stepConfig.gap, 
            className,
            // Si hay pocos pasos, usar justify-center, si no, justify-between
            steps.length <= 2 ? "justify-center" : "justify-between"
          )}>
            {steps?.map((step, stepIdx) => {
              let status =
                currentStep === stepIdx ? "active" : currentStep < stepIdx ? "inactive" : "complete";
              
              const isLast = stepIdx === steps.length - 1;
              const isCompleted = stepIdx < currentStep;
              
              // Calcular el número del paso basado en startingNumber o stepNumber personalizado
              const displayNumber = step.stepNumber ?? (startingNumber + stepIdx);
              
              return (
                <React.Fragment key={stepIdx}>
                  {/* Step Button - Responsivo */}
                  <li className={cn(stepConfig.stepFlex, "flex justify-center")}>
                    <button
                      ref={stepIdx === 0 ? ref : undefined}
                      aria-current={status === "active" ? "step" : undefined}
                      title={step.fullTitle || (typeof step.title === 'string' ? step.title : '')}
                      className={cn(
                        // Dimensiones responsivas
                        stepConfig.minStepWidth,
                        stepConfig.maxStepWidth,
                        stepConfig.stepHeight,
                        "rounded-lg flex flex-col items-center justify-center transition-all duration-200 hover:bg-gray-50 dark:hover:bg-gray-800/50 px-2 py-1",
                        stepClassName,
                      )}
                      onClick={() => setCurrentStep(stepIdx)}
                      {...props}
                    >
                      {/* Círculo del paso */}
                      <div className="flex-shrink-0 relative flex items-center justify-center mb-2">
                        <LazyMotion features={domAnimation}>
                          <m.div animate={status} className="relative">
                            <m.div
                              className={cn(
                                "border-2 relative flex items-center justify-center rounded-full font-medium transition-all duration-250",
                                stepConfig.circleSize,
                                {
                                  "shadow-md": status === "complete",
                                  "border-gray-300 text-gray-400 bg-white dark:border-gray-600 dark:text-gray-500 dark:bg-gray-800": status === "inactive",
                                  [`${colorMap.active} bg-white dark:bg-gray-800`]: status === "active",
                                  [colorMap.complete]: status === "complete",
                                }
                              )}
                              initial={false}
                              transition={{ duration: 0.25 }}
                            >
                              <div className="flex items-center justify-center">
                                {status === "complete" ? (
                                  <CheckIcon className={stepConfig.iconSize} />
                                ) : (
                                  <span className="text-xs font-bold">
                                    {displayNumber}
                                  </span>
                                )}
                              </div>
                            </m.div>
                          </m.div>
                        </LazyMotion>
                      </div>
                      
                      {/* Título del paso - Responsivo con nombres completos */}
                      <div className="text-center w-full">
                        <div
                          className={cn(
                            "font-medium transition-all duration-300 leading-tight text-center",
                            stepConfig.titleSize,
                            stepConfig.titleLines,
                            "break-words hyphens-auto",
                            {
                              "text-gray-500 dark:text-gray-400": status === "inactive",
                              [colorMap.active.split(' ')[0]]: status === "active",
                              "text-gray-900 dark:text-gray-100": status === "complete",
                            }
                          )}
                          style={{
                            wordBreak: 'break-word',
                            overflowWrap: 'break-word',
                            hyphens: 'auto'
                          }}
                        >
                          {/* Mostrar título completo para pocos pasos, truncado para muchos */}
                          {steps.length <= 8 
                            ? (step.fullTitle || step.title)
                            : step.title
                          }
                        </div>
                      </div>
                    </button>
                  </li>
                  
                  {/* Línea de progreso - Responsiva */}
                  {!isLast && !hideProgressBars && (
                    <li className={cn(
                      "flex items-center justify-center",
                      stepConfig.progressFlex
                    )}>
                      <div className="flex items-center justify-center w-full px-2">
                        <div className={cn(
                          "relative rounded-full overflow-hidden bg-gray-200 dark:bg-gray-700 w-full",
                          stepConfig.progressHeight
                        )}>
                          <LazyMotion features={domAnimation}>
                            <m.div
                              className={cn(
                                "absolute left-0 top-0 h-full rounded-full",
                                colorMap.progressBar
                              )}
                              initial={{ width: "0%" }}
                              animate={{ 
                                width: isCompleted ? "100%" : "0%" 
                              }}
                              transition={{
                                duration: 0.5,
                                ease: "easeInOut",
                                delay: isCompleted ? 0.1 : 0
                              }}
                            />
                          </LazyMotion>
                        </div>
                      </div>
                    </li>
                  )}
                </React.Fragment>
              );
            })}
          </ol>
        </div>
      </nav>
    );
  },
);

RowSteps.displayName = "RowSteps";

export default RowSteps;