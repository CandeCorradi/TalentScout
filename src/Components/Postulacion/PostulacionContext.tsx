import { createContext, useContext } from "react";
import usePostulacionesApi from "../../Hooks/usePostulacionesApi";

export type PostulacionContextType = ReturnType<typeof usePostulacionesApi>;

export const PostulacionContext = createContext<PostulacionContextType | null>(null);

export function usePostulacionContext(): PostulacionContextType {
  const context = useContext(PostulacionContext);

  if (context === null) {
    throw new Error("usePostulacionContext debe usarse dentro de PostulacionProvider");
  }

  return context;
}