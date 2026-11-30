import { useState, useEffect, useCallback } from "react";
import type IPuesto from "../Interfaces/IPuesto";
import type IDepartamento from "../Interfaces/IDepartamento";
import { API_BASE_URL, apiFetch } from "../api";

const URL_PUESTOS = `${API_BASE_URL}/puestos`;
const URL_DEPARTAMENTOS = `${API_BASE_URL}/departamentos`;

export default function usePuestosApi() {
  const [puestos, setPuestos] = useState<IPuesto[]>([]);
  const [departamentos, setDepartamentos] = useState<IDepartamento[]>([]);
  const [verEliminados, setVerEliminados] = useState(false);
  const [cargando, setCargando] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // 1. Obtener todos los puestos
  const obtenerPuestos = useCallback(async (incluirEliminados = false): Promise<IPuesto[] | undefined> => {
    setCargando(true);
    setError(null);

    try {
      const respuesta = await apiFetch(incluirEliminados ? `${URL_PUESTOS}/eliminados` : URL_PUESTOS);
      if (!respuesta.ok) throw new Error("Error al obtener los puestos");

      const datos: IPuesto[] = await respuesta.json();
      setPuestos(datos);
      setVerEliminados(incluirEliminados);
      return datos;
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Ocurrió un error desconocido al buscar puestos");
      }
    } finally {
      setCargando(false);
    }
  }, []);

  const archivarPuesto = useCallback(async (id: number): Promise<boolean> => {
    setCargando(true);
    setError(null);
    try {
      const respuesta = await apiFetch(`${URL_PUESTOS}/${id}`, { method: "DELETE" });
      if (!respuesta.ok) {
        const detalle = await respuesta.json().catch(() => null);
        throw new Error(detalle?.mensaje ?? "Error al archivar el puesto");
      }
      setPuestos((actuales) => actuales.filter((item) => item.id !== id));
      return true;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Ocurrió un error desconocido");
      return false;
    } finally {
      setCargando(false);
    }
  }, []);

  const restaurarPuesto = useCallback(async (id: number): Promise<boolean> => {
    setCargando(true);
    setError(null);
    try {
      const respuesta = await apiFetch(`${URL_PUESTOS}/${id}/restaurar`, { method: "PUT" });
      if (!respuesta.ok) {
        const detalle = await respuesta.json().catch(() => null);
        throw new Error(detalle?.mensaje ?? "Error al restaurar el puesto");
      }
      setPuestos((actuales) => actuales.filter((item) => item.id !== id));
      return true;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Ocurrió un error desconocido");
      return false;
    } finally {
      setCargando(false);
    }
  }, []);

  const cambiarVistaEliminados = useCallback(() => obtenerPuestos(!verEliminados), [obtenerPuestos, verEliminados]);

  // 2. Obtener los departamentos (necesarios para los selects al crear/editar puestos)
  const obtenerDepartamentos = useCallback(async (): Promise<IDepartamento[] | undefined> => {
    try {
      const respuesta = await apiFetch(URL_DEPARTAMENTOS);
      if (!respuesta.ok) throw new Error("Error al obtener los departamentos");

      const datos: IDepartamento[] = await respuesta.json();
      setDepartamentos(datos);
      return datos;
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Ocurrió un error desconocido al buscar departamentos");
      }
    }
  }, []);

  // 3. Crear un puesto nuevo
  const crearPuesto = useCallback(
    async (puesto: Omit<IPuesto, "id">): Promise<IPuesto | undefined> => {
      setCargando(true);
      setError(null);

      try {
        const respuesta = await apiFetch(URL_PUESTOS, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(puesto),
        });

        if (!respuesta.ok) throw new Error("Error al crear el puesto");

        const nuevoPuesto: IPuesto = await respuesta.json();

        setPuestos((puestosActuales) => [...puestosActuales, nuevoPuesto]);
        return nuevoPuesto;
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

  const actualizarPuesto = useCallback(async (id: number, puesto: IPuesto): Promise<boolean> => {
    setCargando(true);
    setError(null);
    try {
      const respuesta = await apiFetch(`${URL_PUESTOS}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(puesto),
      });
      if (!respuesta.ok) throw new Error("Error al actualizar el puesto");
      setPuestos((actuales) => actuales.map((item) => item.id === id ? puesto : item));
      return true;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Ocurrió un error desconocido");
      return false;
    } finally {
      setCargando(false);
    }
  }, []);

  // Cargar datos automáticamente al montar el hook
  useEffect(() => {
    obtenerPuestos();
    obtenerDepartamentos();
  }, [obtenerPuestos, obtenerDepartamentos]);

  return {
    puestos,
    departamentos,
    verEliminados,
    cargando,
    error,
    obtenerPuestos,
    obtenerDepartamentos,
    crearPuesto,
    actualizarPuesto,
    archivarPuesto,
    restaurarPuesto,
    cambiarVistaEliminados,
  };
}
