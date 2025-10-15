
import { FormAssignments } from "@modules/forms/pages/FormAssignments";
import { FormConfiguration } from "@modules/forms/pages/FormConfiguration";
import { FormRegister } from "@modules/forms/pages/FormRegister";

import { Route } from "react-router-dom";

export function FormsRoutes() {
  return (
    <>
      <Route path="forms" element={<FormRegister />} />
      <Route path="forms/configuration/:formId" element={<FormConfiguration />} />
      <Route path="forms/configuration/assignments/:formId/:formProgrammedId" element={<FormAssignments />} />

    </>
  );
}