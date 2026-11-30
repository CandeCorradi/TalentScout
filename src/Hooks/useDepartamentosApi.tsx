import { useState, useEffect, useCallback } from "react";
import type IDepartamento from "../Interfaces/IDepartamento";
import { API_BASE_URL, apiFetch } from "../api";

const URL_BASE = `${API_BASE_URL}/departamentos`;

export default function useDepartamentosApi() {
  const [departamentos, setDepartamentos] = useState<IDepartamento[]>([]);
  const [verEliminados, setVerEliminados] = useState(false);
  const [cargando, setCargando] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const obtenerDepartamentos = useCallback(async (incluirEliminados = false): Promise<IDepartamento[] | undefined> => {
    setCargando(true);
    setError(null);

    try {
      const respuesta = await apiFetch(incluirEliminados ? `${URL_BASE}/eliminados` : URL_BASE);
      if (!respuesta.ok) throw new Error("Error al obtener los departamentos");

      const datos: IDepartamento[] = await respuesta.json();
      setDepartamentos(datos);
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

  const archivarDepartamento = useCallback(async (id: number): Promise<boolean> => {
    setCargando(true);
    setError(null);
    try {
      const respuesta = await apiFetch(`${URL_BASE}/${id}`, { method: "DELETE" });
      if (!respuesta.ok) {
        const detalle = await respuesta.json().catch(() => null);
        throw new Error(detalle?.mensaje ?? "Error al archivar el departamento");
      }
      setDepartamentos((actuales) => actuales.filter((item) => item.id !== id));
      return true;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Ocurrió un error desconocido");
      return false;
    } finally {
      setCargando(false);
    }
  }, []);

  const restaurarDepartamento = useCallback(async (id: number): Promise<boolean> => {
    setCargando(true);
    setError(null);
    try {
      const respuesta = await apiFetch(`${URL_BASE}/${id}/restaurar`, { method: "PUT" });
      if (!respuesta.ok) {
        const detalle = await respuesta.json().catch(() => null);
        throw new Error(detalle?.mensaje ?? "Error al restaurar el departamento");
      }
      setDepartamentos((actuales) => actuales.filter((item) => item.id !== id));
      return true;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Ocurrió un error desconocido");
      return false;
    } finally {
      setCargando(false);
    }
  }, []);

  const cambiarVistaEliminados = useCallback(() => obtenerDepartamentos(!verEliminados), [obtenerDepartamentos, verEliminados]);

  const crearDepartamento = useCallback(
    async (departamento: Omit<IDepartamento, "id">): Promise<IDepartamento | undefined> => {
      setCargando(true);
      setError(null);

      try {
        const respuesta = await apiFetch(URL_BASE, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(departamento),
        });

        if (!respuesta.ok) throw new Error("Error al crear el departamento");

        const nuevoDepto: IDepartamento = await respuesta.json();
        setDepartamentos((actuales) => [...actuales, nuevoDepto]);
        return nuevoDepto;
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

  const actualizarDepartamento = useCallback(async (id: number, departamento: IDepartamento): Promise<boolean> => {
    setCargando(true);
    setError(null);
    try {
      const respuesta = await apiFetch(`${URL_BASE}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(departamento),
      });
      if (!respuesta.ok) {
        const detalle = await respuesta.json().catch(() => null);
        throw new Error(detalle?.mensaje ?? `No se pudo actualizar el departamento (HTTP ${respuesta.status}). La API debe tener publicado el endpoint de edición.`);
      }
      setDepartamentos((actuales) => actuales.map((item) => item.id === id ? departamento : item));
      return true;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Ocurrió un error desconocido");
      return false;
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    obtenerDepartamentos();
  }, [obtenerDepartamentos]);

  return {
    departamentos,
    verEliminados,
    cargando,
    error,
    obtenerDepartamentos,
    crearDepartamento,
    actualizarDepartamento,
    archivarDepartamento,
    restaurarDepartamento,
    cambiarVistaEliminados,
  };
}
