const roleColors: Record<string, string> = {
  Administrator: "bg-green-400 text-green-800 dark:bg-green-900 dark:text-green-300",
  Manager: "bg-blue-400 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  Operator: "bg-orange-400 text-orange-800 dark:bg-orange-900 dark:text-orange-300",
  Viewer:  "bg-violet-400 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
};

export const roleTranslationKeys: Record<string, string> = {
  Administrator: "common:Comunes.Roles.Administrator",
  Manager: "common:Comunes.Roles.Manager",
  Operator:"common:Comunes.Roles.Operator",
  Viewer:"common:Comunes.Roles.Viewer",
};

// Función para obtener el color basado en el rol
export const getRoleColor = (role: string) => {
  return roleColors[role] || "bg-neutral-400 text-neutral-800 dark:bg-neutral-900 dark:text-neutral-300";
};