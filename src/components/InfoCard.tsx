import React from "react";
import { Icon } from "@iconify/react";

interface InfoCardProps {
  icon: string;
  iconColor: string;
  bgColor: string;
  label: string;
  value: string | number | React.ReactNode;
  sClassExtra?: string;
}

const InfoCard: React.FC<InfoCardProps> = ({
  icon,
  iconColor,
  bgColor,
  label,
  value,
  sClassExtra = "",
}) => {
  return (
    <div
      className={`flex flex-col md:flex-row items-start md:items-center gap-4 ${bgColor} rounded-xl p-4 shadow-sm ${sClassExtra} flex-shrink-0`}
    >
      <div className={`p-2 rounded-full ${iconColor} flex-shrink-0`}>
        <Icon icon={icon} className="w-5 h-5 text-current" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
          {label}
        </p>
        <p className="text-base font-semibold text-gray-900 dark:text-gray-100 break-words whitespace-pre-wrap">
          {value}
        </p>
      </div>
    </div>
  );
};

export default InfoCard;
