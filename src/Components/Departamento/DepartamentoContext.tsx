import { createContext, useContext } from "react";
import useDepartamentosApi from "../../Hooks/useDepartamentosApi";

export type DepartamentoContextType = ReturnType<typeof useDepartamentosApi>;

export const DepartamentoContext = createContext<DepartamentoContextType | null>(null);

export function useDepartamentoContext(): DepartamentoContextType {
  const context = useContext(DepartamentoContext);

  if (context === null) {
    throw new Error("useDepartamentoContext debe usarse dentro de DepartamentoProvider");
  }

  return context;
}