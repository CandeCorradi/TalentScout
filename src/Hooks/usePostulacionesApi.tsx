import { useState, useEffect, useCallback } from "react";
import type IPostulacion from "../Interfaces/IPostulacion";
import { API_BASE_URL, apiFetch } from "../api";

const URL_BASE = `${API_BASE_URL}/postulaciones`;

export default function usePostulacionesApi() {
  const [openModal, setOpenModal] = useState(false);
  const [postulaciones, setPostulaciones] = useState<IPostulacion[]>([]);
  const [verEliminados, setVerEliminados] = useState(false);
  const [cargando, setCargando] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const obtenerPostulaciones = useCallback(async (incluirEliminados = false): Promise<IPostulacion[] | undefined> => {
    setCargando(true);
    setError(null);

    try {
      const respuesta = await apiFetch(incluirEliminados ? `${URL_BASE}/eliminados` : URL_BASE);
      if (!respuesta.ok) throw new Error("Error al obtener las postulaciones");

      const datos: IPostulacion[] = await respuesta.json();
      setPostulaciones(datos);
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

  const crearPostulacion = useCallback(
    async (postulacion: Omit<IPostulacion, "id">): Promise<IPostulacion | undefined> => {
      setCargando(true);
      setError(null);

      try {
        const respuesta = await apiFetch(URL_BASE, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(postulacion),
        });

        if (!respuesta.ok) throw new Error("Error al crear la postulación");

        const nuevaPostulacion: IPostulacion = await respuesta.json();
        setPostulaciones((actuales) => [...actuales, nuevaPostulacion]);
        return nuevaPostulacion;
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

  const actualizarEstado = useCallback(
    async (id: number, nuevoEstado: IPostulacion["estado"]): Promise<void> => {
      setCargando(true);
      setError(null);

      try {
        const respuesta = await apiFetch(`${URL_BASE}/${id}/estado`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ estado: nuevoEstado }),
        });

        if (!respuesta.ok) throw new Error("Error al actualizar el estado");

        setPostulaciones((actuales) =>
          actuales.map((p) => (p.id === id ? { ...p, estado: nuevoEstado } : p))
        );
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

  const actualizarPostulacion = useCallback(async (id: number, postulacion: IPostulacion): Promise<boolean> => {
    setCargando(true);
    setError(null);
    try {
      const respuesta = await apiFetch(`${URL_BASE}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(postulacion),
      });
      if (!respuesta.ok) {
        const detalle = await respuesta.json().catch(() => null);
        throw new Error(detalle?.mensaje ?? "Error al actualizar la postulación");
      }
      setPostulaciones((actuales) => actuales.map((item) => item.id === id ? postulacion : item));
      return true;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Ocurrió un error desconocido");
      return false;
    } finally {
      setCargando(false);
    }
  }, []);

  const archivarPostulacion = useCallback(async (id: number): Promise<boolean> => {
    setCargando(true);
    setError(null);
    try {
      const respuesta = await apiFetch(`${URL_BASE}/${id}`, { method: "DELETE" });
      if (!respuesta.ok) {
        const detalle = await respuesta.json().catch(() => null);
        throw new Error(detalle?.mensaje ?? "Error al archivar la postulación");
      }
      setPostulaciones((actuales) => actuales.filter((item) => item.id !== id));
      return true;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Ocurrió un error desconocido");
      return false;
    } finally {
      setCargando(false);
    }
  }, []);

  const restaurarPostulacion = useCallback(async (id: number): Promise<boolean> => {
    setCargando(true);
    setError(null);
    try {
      const respuesta = await apiFetch(`${URL_BASE}/${id}/restaurar`, { method: "PUT" });
      if (!respuesta.ok) {
        const detalle = await respuesta.json().catch(() => null);
        throw new Error(detalle?.mensaje ?? "Error al restaurar la postulación");
      }
      setPostulaciones((actuales) => actuales.filter((item) => item.id !== id));
      return true;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Ocurrió un error desconocido");
      return false;
    } finally {
      setCargando(false);
    }
  }, []);

  const cambiarVistaEliminados = useCallback(() => obtenerPostulaciones(!verEliminados), [obtenerPostulaciones, verEliminados]);

  useEffect(() => {
    obtenerPostulaciones();
  }, [obtenerPostulaciones]);

  return {
    openModal,
    setOpenModal,
    postulaciones,
    verEliminados,
    cargando,
    error,
    obtenerPostulaciones,
    crearPostulacion,
    actualizarEstado,
    actualizarPostulacion,
    archivarPostulacion,
    restaurarPostulacion,
    cambiarVistaEliminados,
  };
}
