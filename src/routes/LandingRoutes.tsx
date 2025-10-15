import { SignIn } from "@modules/landing/pages/signin";
import { Route } from "react-router-dom";

export function LandingRoutes() {
  return <Route element={<SignIn />} path="/signin" />;
}
