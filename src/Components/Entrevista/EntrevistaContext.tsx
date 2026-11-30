import { createContext, useContext } from "react";
import useEntrevistasApi from "../../Hooks/useEntrevistasApi";

export type EntrevistaContextType = ReturnType<typeof useEntrevistasApi>;

export const EntrevistaContext = createContext<EntrevistaContextType | null>(null);

export function useEntrevistaContext(): EntrevistaContextType {
  const context = useContext(EntrevistaContext);

  if (context === null) {
    throw new Error("useEntrevistaContext debe usarse dentro de EntrevistaProvider");
  }

  return context;
}