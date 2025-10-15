import { DashboardIndex } from "@layout/DashboardIndex";
import { DashboardLayout } from "@layout/DashboardLayout";
import { LandingLayout } from "@layout/LandingLayout";
import { Forbidden } from "@modules/authentication/pages/Forbidden";
import { NotFound } from "@modules/authentication/pages/NotFound";
import { OpenRoutes } from "@modules/authentication/pages/OpenRoutes";
import { ProtectedRoutes } from "@modules/authentication/pages/ProtectedRoutes";
import { UserRegister } from "@modules/authentication/pages/UserRegister";
import { AdminConfiguration } from "@modules/tenants/pages/AdminConfiguration";
import { TenantRegister } from "@modules/tenants/pages/TenantRegister";
import { Route, Routes } from "react-router-dom";
import { FormAccessRoutes } from "./FormAccessRoutes";
import { FormsRoutes } from "./FormsRoutes";
import { LandingRoutes } from "./LandingRoutes";
import { ParticipantsRoutes } from "./ParticipantsRoutes";
import { GeneralIndex } from "shared/GeneralIndex";

export function IndexRoutes() {
  return (
    <Routes>

      <Route element={<OpenRoutes />}>
        <Route element={<LandingLayout />} path="/">
          {LandingRoutes()}
        </Route>
      </Route>

      <Route element={<ProtectedRoutes />}>
        <Route path="dashboard" element={<DashboardLayout />}>

          <Route index element={<DashboardIndex />} />

          <Route path="general" element={<GeneralIndex />} />
          <Route path="systems" element={<TenantRegister />} />
          <Route path="configuration" element={<AdminConfiguration />} />
          <Route path="users" element={<UserRegister />} />

          {FormsRoutes()}
          {ParticipantsRoutes()}

        </Route>
        <Route path="forbidden" element={<Forbidden />} />
      </Route>

      {/* Rutas de acceso publico para el llenado de formularios */}
      {FormAccessRoutes()}

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
