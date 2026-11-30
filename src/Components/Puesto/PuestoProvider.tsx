import type { ReactNode } from "react";
import usePuestosApi from "../../Hooks/usePuestosApi";
import { PuestoContext } from "./PuestoContext";

export default function PuestoProvider({ children }: { children: ReactNode }) {
  const puestoApi = usePuestosApi();

  return (
    <PuestoContext.Provider value={puestoApi}>
      {children}
    </PuestoContext.Provider>
  );
}