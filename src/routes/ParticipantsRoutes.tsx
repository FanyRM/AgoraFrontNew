import { ParticipantsRegister } from "@modules/participants/pages/ParticipantsRegister";
import { Route } from "react-router-dom";

export function ParticipantsRoutes() {
  return (
    <>
      <Route path="participants" element={<ParticipantsRegister />} />
    </>
  );
}
