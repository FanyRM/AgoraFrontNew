import { JwtPayloadUser } from "shared/auth/authStore";

export const hasGroup = (user: JwtPayloadUser | null, groups: string[]): boolean => {
  if (!user?.groups) return false;
  return user.groups.some((group) => groups.includes(group));
};