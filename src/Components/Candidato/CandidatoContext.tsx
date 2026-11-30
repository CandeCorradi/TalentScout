import { createContext, useContext } from "react";
import type useCandidatosApi from "../../Hooks/useCandidatosApi";

export type CandidatoContextType = ReturnType<typeof useCandidatosApi>;

export const CandidatoContext = createContext<CandidatoContextType | null>(null);

export function useCandidatoContext(): CandidatoContextType {
  const context = useContext(CandidatoContext);

  if (context === null) {
    throw new Error("useCandidatoContext debe usarse dentro de CandidatoProvider");
  }

  return context;
}