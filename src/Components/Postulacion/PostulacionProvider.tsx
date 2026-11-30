import type { ReactNode } from "react";
import usePostulacionesApi from "../../Hooks/usePostulacionesApi";
import { PostulacionContext } from "./PostulacionContext";

export default function PostulacionProvider({ children }: { children: ReactNode }) {
  const postulacionApi = usePostulacionesApi();

  return (
    <PostulacionContext.Provider value={postulacionApi}>
      {children}
    </PostulacionContext.Provider>
  );
}