import type { ReactNode } from "react";
import useDepartamentosApi from "../../Hooks/useDepartamentosApi";
import { DepartamentoContext } from "./DepartamentoContext";

export default function DepartamentoProvider({ children }: { children: ReactNode }) {
  const departamentoApi = useDepartamentosApi();

  return (
    <DepartamentoContext.Provider value={departamentoApi}>
      {children}
    </DepartamentoContext.Provider>
  );
}