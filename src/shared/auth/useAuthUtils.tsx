import { useAuthAPI } from "@api/endpoints/auth.api";
import { LoginResponse, NewLoginResponse } from "@modules/authentication/types/authInterfaces";
import { useAuthStore } from "shared/auth/authStore";
import dayjs from "dayjs";
import { jwtDecode } from "jwt-decode";

const userSession = "control-stock-user";

export function useAuthUtils() {
  const { refreshToken } = useAuthAPI();
  const { setRefreshTokenFailed } = useAuthStore();
  const { parseJwtData } = useAuthStore();

  const setUserLocalStorage = (userObject: LoginResponse): LoginResponse | undefined => {
    if (typeof Storage === "undefined") return;
    try {
      localStorage.setItem(userSession, JSON.stringify(userObject));

      if (userObject.identityToken) {
        parseJwtData(userObject.identityToken);
      }
      return userObject;
    } catch (error) {}
    return;
  };

  const getUserLocalStorage = (): LoginResponse => {
    let loginResponse: LoginResponse = NewLoginResponse();
    if (typeof Storage === "undefined") {
      return loginResponse;
    }
    const itemStorage = localStorage.getItem(userSession);
    if (itemStorage) {
      try {
        loginResponse = JSON.parse(itemStorage) as LoginResponse;

        if (loginResponse.identityToken) {
          parseJwtData(loginResponse.identityToken);
        }
      } catch (error) {}
    }
    return loginResponse;
  };

  const clearUserLocalStorage = () => {
    if (typeof Storage === "undefined") return;
    localStorage.removeItem(userSession);

    useAuthStore.getState().clearAuthData();
  };

  const validateLifetimeToken = async (shouldRefresh: boolean): Promise<LoginResponse> => {
    let isValid = false;

    const session = getUserLocalStorage();

    //Valida el tiempo de vida del JWT antes de hacer la peticion
    if (session.identityToken !== "") {
      const jwtToken = jwtDecode(session.identityToken);

      // Verificar si la fecha de expiración no ha pasado
      if (jwtToken.exp) {
        isValid = dayjs().isBefore(dayjs.unix(jwtToken.exp));
      }
    }

    //Si el token no es valido y se permite refrescar el token, se hace la peticion
    if (!isValid && shouldRefresh) {
      try {
        const response = await refreshToken();
        const loginResponse = response.data as LoginResponse;

        session.identityToken = loginResponse.identityToken;
        session.expiresIn = loginResponse.expiresIn;
        session.loggedIn = true;

        setUserLocalStorage(session);

        parseJwtData(loginResponse.identityToken);

        isValid = true;
      } catch (error) {
        isValid = false;
      }
    }

    setRefreshTokenFailed(!isValid); //Debe controlar cuando ha fallado el refresh token, true cuando falla
    return isValid ? session : NewLoginResponse();
  };

  return {
    setUserLocalStorage,
    getUserLocalStorage,
    clearUserLocalStorage,
    validateLifetimeToken,
  };
}
