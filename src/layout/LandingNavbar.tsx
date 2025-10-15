import { useAuthAPI } from "@api/endpoints/auth.api";
import { ThemeSwitch } from "@components/theme-switch";
import { cognitoClientID, cognitoDomain, cognitoRedirectURL } from "@context/EnvContext";
import { Button } from "@heroui/button";
import { Link } from "@heroui/link";
import { Navbar as HeroUINavbar, NavbarBrand, NavbarContent, NavbarItem } from "@heroui/navbar";
import { addToast } from "@heroui/react";
import { useAuthStore } from "shared/auth/authStore";
import { useAuthUtils } from "shared/auth/useAuthUtils";
import { Logo } from "@styles/Icons";
import { isAxiosError } from "axios";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

export const LandingNavbar = () => {
  const navigate = useNavigate();
  const { t } = useTranslation(["common"]);
  const { exchangeCode } = useAuthAPI();
  const { parseJwtData } = useAuthStore();
  const { setUserLocalStorage } = useAuthUtils();
  const { setRefreshTokenFailed } = useAuthStore();
  const hasExchangedCode = useRef(false); // Bandera para evitar doble ejecución

  useEffect(() => {
    const queryParams = new URLSearchParams(window.location.search);
    const code = queryParams.get("code");

    if (code && !hasExchangedCode.current) {
      hasExchangedCode.current = true; // Marcamos como ejecutado
      exchangeCodeForToken(code)
        .then((tokens) => {
          tokens.loggedIn = true;
          setRefreshTokenFailed(false);
          setUserLocalStorage(tokens);

          addToast({
            title: t("Comunes.Respuestas.OperacionExitosa"),
            description: t("Comunes.Respuestas.SesionIniciada"),
            color: "success",
          });

          if (tokens.identityToken) {
            parseJwtData(tokens.identityToken);
          }

          navigate("/dashboard"); // Redirigir a la página de inicio después de iniciar sesión
        })
        .catch((error) => {
          //Agregar toast de error
          deleteCodeFromURL();
          if (isAxiosError(error) && error.response) {
            addToast({
              title: t("Comunes.Respuestas.Error"),
              description: error.response.data.errors[0],
              color: "danger",
            });
          } else {
            addToast({
              title: t("Comunes.Respuestas.Error"),
              description: "Error al conectar con el servidor",
              color: "danger",
            });
          }
        });
    }
  }, []);

  const deleteCodeFromURL = () => {
    const queryParams = new URLSearchParams(window.location.search);
    queryParams.delete("code");

    // Construir la nueva URL
    let newUrl = window.location.pathname; // Ruta base
    const queryString = queryParams.toString(); // Cadena de consulta restante
    if (queryString) {
      newUrl += `?${queryString}`; // Agregar el signo de interrogación solo si hay parámetros
    }

    // Reemplazar la URL en el historial sin recargar la página
    window.history.replaceState(null, "", newUrl);
  };

  const exchangeCodeForToken = async (code: string) => {
    var response = await exchangeCode(code);
    if (response.status == 200) {
      return response.data;
    } else {
      throw new Error("Error al intercambiar el código por el token.");
    }
  };

  const handleLogin = () => {
    const loginUrl = `https://${cognitoDomain}/oauth2/authorize?client_id=${cognitoClientID}&redirect_uri=${cognitoRedirectURL}&response_type=code&scope=email+openid+phone&lang=es`;
    window.location.href = loginUrl;
  };

  return (
    <HeroUINavbar maxWidth="xl" position="sticky">
      <NavbarContent className="basis-1/5 sm:basis-full" justify="start">
        <NavbarBrand className="gap-3 max-w-fit">
          <Link className="flex justify-start items-center gap-1" color="foreground" href="/">
            <Logo />
            <p className="font-bold text-inherit">Sensus</p>
          </Link>
        </NavbarBrand>

        <div className="hidden lg:flex gap-4 justify-start ml-2">
          {/* {siteConfig.navItems.map((item) => (
            <NavbarItem key={item.href}>
              <Link className={clsx(linkStyles({ color: "foreground" }), "data-[active=true]:text-primary data-[active=true]:font-medium")} color="foreground" href={item.href}>
                {item.label}
              </Link>
            </NavbarItem>
          ))} */}
        </div>
      </NavbarContent>

      <NavbarContent justify="end">
        <ThemeSwitch />
        <NavbarItem>
          <Button onPress={handleLogin} color="primary" variant="flat">
            Iniciar sesión
          </Button>
        </NavbarItem>
      </NavbarContent>
    </HeroUINavbar>
  );
};
