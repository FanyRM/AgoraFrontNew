// 1. Actualizar el GenericDateTimePicker para manejar mejor la conversión
import { DatePicker } from "@heroui/react";
import { CalendarDateTime, now, DateValue } from "@internationalized/date";
import { useState, useEffect } from "react";

interface Props {
  onChange: (val: any) => void;
  sLabel: string;
  isRequired: boolean;
  sValue?: string;
  readOnly?: boolean;
  timeZone?: string;
  disabled?: boolean;
}

export function GenericDateTimePicker({ onChange, sLabel, isRequired, sValue, readOnly = false, timeZone, disabled = false }: Props) {
  const userTimeZone = timeZone || getUserTimeZone();

  // Estado interno para controlar el valor del DatePicker
  const [internalValue, setInternalValue] = useState<DateValue | null>(() => {
    if (sValue && isValidISOString(sValue)) {
      // Si viene una fecha ISO, convertirla a la zona horaria del usuario
      return convertISOToCalendarDateTime(sValue, userTimeZone);
    }

    // Si no hay valor, usar la fecha/hora actual en la zona horaria del usuario
    const nowInUserTimeZone = now(userTimeZone);
    return new CalendarDateTime(nowInUserTimeZone.year, nowInUserTimeZone.month, nowInUserTimeZone.day, nowInUserTimeZone.hour, nowInUserTimeZone.minute);
  });

  // Actualizar el estado interno cuando cambie sValue desde el exterior
  useEffect(() => {
    if (sValue && isValidISOString(sValue)) {
      const converted = convertISOToCalendarDateTime(sValue, userTimeZone);
      setInternalValue(converted);
    } else if (!sValue) {
      // Si se limpia el valor, resetear al tiempo actual
      const nowInUserTimeZone = now(userTimeZone);
      setInternalValue(new CalendarDateTime(nowInUserTimeZone.year, nowInUserTimeZone.month, nowInUserTimeZone.day, nowInUserTimeZone.hour, nowInUserTimeZone.minute));
    }
  }, [sValue, userTimeZone]);

  const handleChange = (newValue: DateValue | null) => {
    if (newValue) {
      setInternalValue(newValue);
      // Convertir CalendarDateTime a ISO string preservando la zona horaria local
      const isoString = convertCalendarDateTimeToISO(newValue as CalendarDateTime);
      onChange(isoString);
    } else {
      onChange(null);
    }
  };

  return (
    <DatePicker
      label={sLabel}
      onChange={handleChange}
      showMonthAndYearPickers
      granularity="minute"
      isRequired={isRequired}
      isReadOnly={readOnly} // no editable pero visible
      isDisabled={disabled}
      value={internalValue as any}
    />
  );
}

// Funciones auxiliares actualizadas
function isValidISOString(val?: string): boolean {
  if (!val) return false;
  try {
    const date = new Date(val);
    return !isNaN(date.getTime()) && val.includes("T");
  } catch {
    return false;
  }
}

function getUserTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    return "UTC";
  }
}

function convertISOToCalendarDateTime(isoString: string, timeZone: string): CalendarDateTime {
  try {
    // Convertir la fecha ISO a la zona horaria del usuario
    const date = new Date(isoString);

    // Obtener los componentes de fecha/hora en la zona horaria del usuario
    const formatter = new Intl.DateTimeFormat("en-CA", {
      timeZone: timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });

    const parts = formatter.formatToParts(date);
    const year = parseInt(parts.find((p) => p.type === "year")?.value || "0");
    const month = parseInt(parts.find((p) => p.type === "month")?.value || "0");
    const day = parseInt(parts.find((p) => p.type === "day")?.value || "0");
    const hour = parseInt(parts.find((p) => p.type === "hour")?.value || "0");
    const minute = parseInt(parts.find((p) => p.type === "minute")?.value || "0");

    return new CalendarDateTime(year, month, day, hour, minute);
  } catch (error) {
    console.error("Error converting ISO to CalendarDateTime:", error);
    const now_dt = now(timeZone);
    return new CalendarDateTime(now_dt.year, now_dt.month, now_dt.day, now_dt.hour, now_dt.minute);
  }
}

function convertCalendarDateTimeToISO(calendarDateTime: CalendarDateTime): string {
  try {
    // Crear una fecha local en la zona horaria del usuario
    const localDate = new Date(
      calendarDateTime.year,
      calendarDateTime.month - 1, // Los meses en Date van de 0-11
      calendarDateTime.day,
      calendarDateTime.hour,
      calendarDateTime.minute,
      0, // segundos
      0, // milisegundos
    );

    // Convertir a ISO string (esto mantendrá la zona horaria local)
    return localDate.toISOString();
  } catch (error) {
    console.error("Error converting CalendarDateTime to ISO:", error);
    return new Date().toISOString();
  }
}
