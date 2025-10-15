import { useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuthUtils } from "../../../shared/auth/useAuthUtils";

export function OpenRoutes() {
  const location = useLocation();
  const navigate = useNavigate();

  const { validateLifetimeToken, getUserLocalStorage } = useAuthUtils();

  const [isLogged, setIsLogged] = useState<boolean>(false);

  useEffect(() => {
    const tokenIsValid = async () => {
      var sessionLocal = getUserLocalStorage();

      if (sessionLocal.loggedIn) {
        setIsLogged((await validateLifetimeToken(true)).identityToken !== "");
      }
    };
    tokenIsValid();
  }, [location.pathname]);

  useEffect(() => {
    if (isLogged) {
      navigate("/dashboard");
    }
  }, [isLogged]);

  return <Outlet />;
}
