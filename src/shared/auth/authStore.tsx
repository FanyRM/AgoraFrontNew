import { create } from "zustand";
import { jwtDecode } from "jwt-decode";

type AuthStore = {
  refreshTokenFailed: boolean;

  user: JwtPayloadUser | null;
  isAuthenticated: boolean;

  setRefreshTokenFailed: (estado: boolean) => void;

  parseJwtData: (token: string) => void;
  clearAuthData: () => void;
};

export interface JwtPayloadUser {
  fullname: string;
  email: string;
  groups: string[];
}

export const useAuthStore = create<AuthStore>((set) => ({
  refreshTokenFailed: false,

  user: null,
  isAuthenticated: false,

  setRefreshTokenFailed: (estado: boolean) =>
    set(() => ({
      refreshTokenFailed: estado,
    })),

  parseJwtData: (token: string) => {
    try {
      const decoded = jwtDecode(token) as any;

      const userData: JwtPayloadUser = {
        fullname: decoded.fullname || "",
        email: decoded.email || "",
        groups: decoded["cognito:groups"] || [],
      };

      set({
        user: userData,
        isAuthenticated: true,
      });
    } catch (error) {
      set({
        user: null,
        isAuthenticated: false,
      });
    }
  },

  clearAuthData: () =>
    set({
      user: null,
      isAuthenticated: false,
    }),
}));
