import { UnifiedFormResponse } from "@modules/responses/pages/UnifiedFormResponse";
import { Route } from "react-router-dom";
import { FormValidateAccess } from "@modules/forms/pages/FormValidateAccess";
import FormSuccessPage from "@modules/responses/components/FormSuccessPage";

export function FormAccessRoutes() {
  return (
    <>
      {/* Validar acceso a los formularios - Componente unificado */}
      <Route path="form/access/assigned/:assignmentId" element={<FormValidateAccess />} />
      <Route path="form/access/public/:formId" element={<FormValidateAccess />} />

      {/* Ruta para respuestas unificadas */}
      <Route path="responses/:formId" element={<UnifiedFormResponse />} />
      <Route path="response/success" element={<FormSuccessPage />} />
    </>
  );
}
