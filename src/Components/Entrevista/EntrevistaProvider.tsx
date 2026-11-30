import type { ReactNode } from "react";
import useEntrevistasApi from "../../Hooks/useEntrevistasApi";
import { EntrevistaContext } from "./EntrevistaContext";

export default function EntrevistaProvider({ children }: { children: ReactNode }) {
  const entrevistaApi = useEntrevistasApi();

  return (
    <EntrevistaContext.Provider value={entrevistaApi}>
      {children}
    </EntrevistaContext.Provider>
  );
}