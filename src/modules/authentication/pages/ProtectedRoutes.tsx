import { addToast } from "@heroui/react";
import { useAuthStore } from "shared/auth/authStore";
import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuthUtils } from "../../../shared/auth/useAuthUtils";

export function ProtectedRoutes() {
  const location = useLocation();
  const { validateLifetimeToken } = useAuthUtils();
  const { refreshTokenFailed, setRefreshTokenFailed } = useAuthStore();

  const [isValid, setIsValid] = useState<boolean | null>(null);

  //   const identificador = "message-withoutauthentication";

  //Se ejecuta cada que se cambia de vista dentro del sistema
  useEffect(() => {
    const tokenIsValid = async () => {
      const session = await validateLifetimeToken(true);

      if (!session.loggedIn) {
        addToast({
          title: "Sesión caducada",
          description: "",
          color: "danger",
        });
      }

      setIsValid(session.loggedIn);
    };
    tokenIsValid();
  }, [location.pathname]);

  useEffect(() => {
    if (refreshTokenFailed) {
      addToast({
        title: "Sesion caducada",
        description: "",
        color: "danger",
      });

      setIsValid(false);
      setRefreshTokenFailed(false);
    }
  }, [refreshTokenFailed]);

  // Método para mantener la vista al recargar la ventana
  if (isValid === null) {
    return <Outlet />;
  }

  return isValid === true ? <Outlet /> : <Navigate to="/" state={{ from: location }} replace />;
}
