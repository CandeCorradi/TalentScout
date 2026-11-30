import type { ReactNode } from "react";
import useCandidatosApi from "../../Hooks/useCandidatosApi";
import { CandidatoContext } from "./CandidatoContext";

export default function CandidatoProvider({ children }: { children: ReactNode }) {
  const candidatoApi = useCandidatosApi();

  return (
    <CandidatoContext.Provider value={candidatoApi}>
      {children}
    </CandidatoContext.Provider>
  );
}