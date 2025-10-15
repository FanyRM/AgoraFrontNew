import { Card, CardBody } from "@heroui/react";
import { ReactNode } from "react";

export function GenericCard({ children, sClassExtra }: { children: ReactNode; sClassExtra?: string }) {
  // Clases base + clases adicionales (si existen)
  const baseClasses = "dark:bg-[#18191a] dark:border-1 dark:border-gray-800 p-2 m-2";
  const combinedClasses = sClassExtra ? `${baseClasses} ${sClassExtra}` : baseClasses;

  return (
    <Card className={combinedClasses}>
      <CardBody className="overflow-y-auto overflow-x-auto">{children}</CardBody>
    </Card>
  );
}
