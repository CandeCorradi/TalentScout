import { createContext, useContext } from "react";
import usePuestosApi from "../../Hooks/usePuestosApi";

export type PuestoContextType = ReturnType<typeof usePuestosApi>;

export const PuestoContext = createContext<PuestoContextType | null>(null);

export function usePuestoContext(): PuestoContextType {
  const context = useContext(PuestoContext);

  if (context === null) {
    throw new Error("usePuestoContext debe usarse dentro de PuestoProvider");
  }

  return context;
}