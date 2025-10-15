import { FC, ReactNode } from "react";

type GenericTabProps = {
  icon: ReactNode;
  title: string;
};

export const GenericTab: FC<GenericTabProps> = ({ icon, title }) => (
  <div className="flex items-center space-x-3">
    <div className="text-2xl">{icon}</div>
    <span className="text-lg font-medium">{title}</span>
  </div>
);
