import { useState, useEffect, useCallback } from "react";
import type ICandidato from "../Interfaces/ICandidato";
import { API_BASE_URL, apiFetch } from "../api";

const URL_BASE = `${API_BASE_URL}/candidatos`;

export default function useCandidatosApi() {
  const [openModal, setOpenModal] = useState(false);
  const [candidatoSeleccionado, setCandidatoSeleccionado] = useState<ICandidato | null>(null);
  const [candidatos, setCandidatos] = useState<ICandidato[]>([]);
  const [verEliminados, setVerEliminados] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const obtenerCandidatos = useCallback(async (incluirEliminados = false): Promise<ICandidato[] | undefined> => {
    setCargando(true);
    setError(null);
    try {
      const respuesta = await apiFetch(incluirEliminados ? `${URL_BASE}/eliminados` : URL_BASE);
      if (!respuesta.ok) throw new Error("Error al obtener los candidatos");

      const datos: ICandidato[] = await respuesta.json();
      setCandidatos(datos);
      setVerEliminados(incluirEliminados);
      return datos;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Ocurrió un error desconocido");
    } finally {
      setCargando(false);
    }
  }, []);

  const obtenerCandidatoPorId = useCallback(async (id: number): Promise<ICandidato | undefined> => {
    setCargando(true);
    setError(null);
    try {
      const respuesta = await apiFetch(`${URL_BASE}/${id}`);
      if (!respuesta.ok) throw new Error("Error al obtener el candidato");
      return await respuesta.json() as ICandidato;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Ocurrió un error desconocido");
    } finally {
      setCargando(false);
    }
  }, []);

  const crearCandidato = useCallback(async (candidato: Omit<ICandidato, "id">): Promise<ICandidato | undefined> => {
    setCargando(true);
    setError(null);
    try {
      const respuesta = await apiFetch(URL_BASE, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(candidato),
      });
      if (!respuesta.ok) throw new Error("Error al crear el candidato");
      const nuevoCandidato: ICandidato = await respuesta.json();
      setCandidatos((actuales) => [...actuales, nuevoCandidato]);
      return nuevoCandidato;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Ocurrió un error desconocido");
    } finally {
      setCargando(false);
    }
  }, []);

  const actualizarCandidato = useCallback(async (id: number, candidato: ICandidato): Promise<boolean> => {
    setCargando(true);
    setError(null);
    try {
      const respuesta = await apiFetch(`${URL_BASE}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(candidato),
      });
      if (!respuesta.ok) throw new Error("Error al actualizar el candidato");
      setCandidatos((actuales) => actuales.map((item) => item.id === id ? candidato : item));
      return true;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Ocurrió un error desconocido");
      return false;
    } finally {
      setCargando(false);
    }
  }, []);

  const eliminarCandidato = useCallback(async (id: number): Promise<boolean> => {
    setCargando(true);
    setError(null);
    try {
      const respuesta = await apiFetch(`${URL_BASE}/${id}`, { method: "DELETE" });
      if (!respuesta.ok) {
        const detalle = await respuesta.json().catch(() => null);
        throw new Error(detalle?.mensaje ?? "Error al archivar el candidato");
      }
      setCandidatos((actuales) => actuales.filter((item) => item.id !== id));
      return true;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Ocurrió un error desconocido");
      return false;
    } finally {
      setCargando(false);
    }
  }, []);

  const restaurarCandidato = useCallback(async (id: number): Promise<boolean> => {
    setCargando(true);
    setError(null);
    try {
      const respuesta = await apiFetch(`${URL_BASE}/${id}/restaurar`, { method: "PUT" });
      if (!respuesta.ok) {
        const detalle = await respuesta.json().catch(() => null);
        throw new Error(detalle?.mensaje ?? "Error al restaurar el candidato");
      }
      setCandidatos((actuales) => actuales.filter((item) => item.id !== id));
      return true;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Ocurrió un error desconocido");
      return false;
    } finally {
      setCargando(false);
    }
  }, []);

  const cambiarVistaEliminados = useCallback(() => obtenerCandidatos(!verEliminados), [obtenerCandidatos, verEliminados]);

  useEffect(() => {
    void obtenerCandidatos();
  }, [obtenerCandidatos]);

  return {
    candidatos,
    verEliminados,
    cargando,
    error,
    obtenerCandidatos,
    obtenerCandidatoPorId,
    crearCandidato,
    actualizarCandidato,
    eliminarCandidato,
    restaurarCandidato,
    cambiarVistaEliminados,
    openModal,
    setOpenModal,
    candidatoSeleccionado,
    setCandidatoSeleccionado,
  };
}
