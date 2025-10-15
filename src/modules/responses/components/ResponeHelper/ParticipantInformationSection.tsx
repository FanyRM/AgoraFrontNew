import { GenericCard } from "@components/GenericCard";
import { Input } from "@heroui/react";
import { CreateParticipantRequest } from "@modules/participants/types/ParticipantTypes";
import { useTranslation } from "react-i18next";

// ============ PARTICIPANT INFORMATION SECTION COMPONENT ============
interface Props {
  participant: CreateParticipantRequest;
  errors: Partial<Record<keyof CreateParticipantRequest, string>>;
  onChange: (field: keyof CreateParticipantRequest, value: string) => void;
}

export function ParticipantInformationSection({ participant, errors, onChange }: Props) {
  const { t } = useTranslation("response");

  return (
    <GenericCard sClassExtra="w-full max-auto mx-auto">
      <div className="flex items-start space-x-4 mb-8">
        <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center flex-shrink-0">
          <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </div>
        <div className="flex-1">
          <h3 id="personal-info-title" className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            {t("form.personalInformation")}
          </h3>
          <p className="text-gray-600 dark:text-slate-300 text-sm leading-relaxed">{t("form.personalInformationDesc")}</p>
        </div>
      </div>
      <fieldset aria-labelledby="personal-info-title">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Input
            type="text"
            label={t("form.firstName")}
            placeholder={t("form.firstNamePlaceholder")}
            value={participant.firstName}
            onChange={(e) => onChange("firstName", e.target.value)}
            isRequired
            errorMessage={errors.firstName}
            isInvalid={!!errors.firstName}
            variant="bordered"
            aria-label={t("form.participantFullName")}
            aria-describedby="firstName-description"
            classNames={{
              inputWrapper:
                "border-gray-200 dark:border-slate-600 hover:border-gray-300 dark:hover:border-slate-500 focus-within:border-blue-500 dark:focus-within:border-blue-400 dark:bg-[#18191a]",
              label: "text-gray-700 dark:text-slate-300 font-medium",
              input: "dark:text-white dark:placeholder:text-slate-400",
            }}
          />
          <Input
            type="text"
            label={t("form.lastName")}
            placeholder={t("form.lastNamePlaceholder")}
            value={participant.lastName}
            onChange={(e) => onChange("lastName", e.target.value)}
            isRequired
            errorMessage={errors.lastName}
            isInvalid={!!errors.lastName}
            variant="bordered"
            aria-label={t("form.participantLastName")}
            aria-describedby="lastName-description"
            classNames={{
              inputWrapper:
                "border-gray-200 dark:border-slate-600 hover:border-gray-300 dark:hover:border-slate-500 focus-within:border-blue-500 dark:focus-within:border-blue-400 dark:bg-[#18191a]",
              label: "text-gray-700 dark:text-slate-300 font-medium",
              input: "dark:text-white dark:placeholder:text-slate-400",
            }}
          />
        </div>
        <div className="sr-only">
          <p id="nombre-description">{t("form.firstNameDescription")}</p>
          <p id="apellido-description">{t("form.lastNameDescription")}</p>
        </div>
      </fieldset>
    </GenericCard>
  );
}
