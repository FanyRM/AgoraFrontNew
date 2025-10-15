// components/IndexCard.tsx
import { Card, CardBody, CardHeader} from "@heroui/react";
import { ReactNode } from "react";

interface IndexCardProps {
  title: string;
  description?: string;
  route?: string;
  color?: "primary" | "success" | "secondary" | "warning" | "danger" | "default";
  gradient?: string;
  size?: "sm" | "md" | "lg";
  onClick?: () => void;
  showDecorations?: boolean;
  icon?: ReactNode; // Nueva prop para el icono (acepta JSX)
}

export function IndexCard({ 
  title, 
  description, 
  color = "primary",
  gradient = "from-blue-500 to-indigo-600",
  size = "md", 
  onClick,
  showDecorations = true,
  icon // Desestructuramos el icono como ReactNode
}: IndexCardProps) {
  
  const sizeClasses = {
    sm: "min-h-[140px]",
    md: "min-h-[180px]", 
    lg: "min-h-[220px]",
  };

  const titleSizeClasses = {
    sm: "text-base",
    md: "text-2xl",
    lg: "text-xl",
  };

  const iconSizes = {
    sm: "h-6 w-6",
    md: "h-8 w-8", 
    lg: "h-10 w-10",
  };

  return (
    <Card
      isPressable={!!onClick}
      onPress={onClick}
      className={`
        group hover:scale-[1.03] transition-all duration-500 shadow-xl 
        hover:shadow-2xl cursor-pointer bg-background/20 backdrop-blur-md 
        border-2 border-default-100 hover:border-default-200 
        ${sizeClasses[size]} overflow-hidden
      `}
    >
      {showDecorations && (
        <div className={`h-4 bg-gradient-to-r ${gradient} group-hover:h-5 transition-all duration-300`} />
      )}
      
      <CardHeader className="pb-2 pt-4">
        <div className="flex flex-col items-center text-center w-full space-y-3">
          <div className="space-y-5">
            <h4 className={`${titleSizeClasses[size]} font-bold text-foreground group-hover:text-foreground transition-colors duration-300`}>
              {title}
            </h4>
          </div>
        </div>
      </CardHeader>
      
      {description && (
        <CardBody className="pt-3 pb-8 px-8">
          <p className="text-center text-default-600 leading-relaxed text-base">
            {description}
          </p>
          
          {showDecorations && (
            <div className="mt-6 flex justify-center">
              {icon ? (
                // Mostrar icono con animaciones similares a los puntos
                <div className="flex items-center justify-center">
                  <div className={`${iconSizes[size]} text-${color} opacity-60 group-hover:opacity-100 transition-all duration-300 group-hover:scale-110`}>
                    {icon}
                  </div>
                </div>
              ) : (
                // Mostrar los 3 puntos originales si no hay icono
                <div className="flex space-x-2">
                  <div className={`w-2 h-2 bg-${color} rounded-full opacity-60 group-hover:opacity-100 transition-opacity duration-300`} />
                  <div className={`w-2 h-2 bg-${color} rounded-full opacity-40 group-hover:opacity-80 transition-opacity duration-300 delay-75`} />
                  <div className={`w-2 h-2 bg-${color} rounded-full opacity-20 group-hover:opacity-60 transition-opacity duration-300 delay-150`} />
                </div>
              )}
            </div>
          )}
        </CardBody>
      )}
    </Card>
  );
}