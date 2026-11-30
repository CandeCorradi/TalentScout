import { useState, useEffect, useCallback } from "react";
import type IEntrevista from "../Interfaces/IEntrevista";
import { API_BASE_URL, apiFetch } from "../api";

const URL_BASE = `${API_BASE_URL}/entrevistas`;

export default function useEntrevistasApi() {
  const [openModal, setOpenModal] = useState(false);
  const [entrevistas, setEntrevistas] = useState<IEntrevista[]>([]);
  const [verEliminados, setVerEliminados] = useState(false);
  const [cargando, setCargando] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const obtenerEntrevistas = useCallback(async (incluirEliminados = false): Promise<IEntrevista[] | undefined> => {
    setCargando(true);
    setError(null);

    try {
      const respuesta = await apiFetch(incluirEliminados ? `${URL_BASE}/eliminados` : URL_BASE);
      if (!respuesta.ok) throw new Error("Error al obtener las entrevistas");

      const datos: IEntrevista[] = await respuesta.json();
      setEntrevistas(datos);
      setVerEliminados(incluirEliminados);
      return datos;
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Ocurrió un error desconocido");
      }
    } finally {
      setCargando(false);
    }
  }, []);

  const crearEntrevista = useCallback(
    async (entrevista: Omit<IEntrevista, "id">): Promise<IEntrevista | undefined> => {
      setCargando(true);
      setError(null);

      try {
        const respuesta = await apiFetch(URL_BASE, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(entrevista),
        });

        if (!respuesta.ok) throw new Error("Error al agendar la entrevista");

        const nuevaEntrevista: IEntrevista = await respuesta.json();
        setEntrevistas((actuales) => [...actuales, nuevaEntrevista]);
        return nuevaEntrevista;
      } catch (err: unknown) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("Ocurrió un error desconocido");
        }
      } finally {
        setCargando(false);
      }
    },
    []
  );

  const actualizarEntrevista = useCallback(
    async (
      id: number,
      entrevista: Omit<IEntrevista, "candidatoNombre" | "puestoTitulo">
    ): Promise<IEntrevista | undefined> => {
      setCargando(true);
      setError(null);

      try {
        const respuesta = await apiFetch(`${URL_BASE}/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(entrevista),
        });

        if (!respuesta.ok) throw new Error("Error al actualizar la entrevista");

        const entrevistaActualizada = { ...entrevista, id };
        setEntrevistas((actuales) =>
          actuales.map((actual) => actual.id === id ? { ...actual, ...entrevistaActualizada } : actual)
        );
        return entrevistaActualizada;
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Ocurrió un error desconocido");
      } finally {
        setCargando(false);
      }
    },
    []
  );

  const eliminarEntrevista = useCallback(async (id: number): Promise<boolean> => {
    setCargando(true);
    setError(null);

    try {
      const respuesta = await apiFetch(`${URL_BASE}/${id}`, { method: "DELETE" });
      if (!respuesta.ok) throw new Error("Error al eliminar la entrevista");

      setEntrevistas((actuales) => actuales.filter((entrevista) => entrevista.id !== id));
      return true;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Ocurrió un error desconocido");
      return false;
    } finally {
      setCargando(false);
    }
  }, []);

  const restaurarEntrevista = useCallback(async (id: number): Promise<boolean> => {
    setCargando(true);
    setError(null);
    try {
      const respuesta = await apiFetch(`${URL_BASE}/${id}/restaurar`, { method: "PUT" });
      if (!respuesta.ok) {
        const detalle = await respuesta.json().catch(() => null);
        throw new Error(detalle?.mensaje ?? "Error al restaurar la entrevista");
      }
      setEntrevistas((actuales) => actuales.filter((item) => item.id !== id));
      return true;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Ocurrió un error desconocido");
      return false;
    } finally {
      setCargando(false);
    }
  }, []);

  const cambiarVistaEliminados = useCallback(() => obtenerEntrevistas(!verEliminados), [obtenerEntrevistas, verEliminados]);

  useEffect(() => {
    obtenerEntrevistas();
  }, [obtenerEntrevistas]);

  return {
    openModal,
    setOpenModal,
    entrevistas,
    verEliminados,
    cargando,
    error,
    obtenerEntrevistas,
    crearEntrevista,
    actualizarEntrevista,
    eliminarEntrevista,
    restaurarEntrevista,
    cambiarVistaEliminados,
  };
}
