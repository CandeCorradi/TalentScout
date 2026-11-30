import { useState } from "react";
import Alert from "@mui/material/Alert";
import Grid from "@mui/material/Grid";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import type IEntrevista from "../../Interfaces/IEntrevista";
import { useCandidatoContext } from "../Candidato/CandidatoContext";
import { usePuestoContext } from "../Puesto/PuestoContext";
import { usePostulacionContext } from "../Postulacion/PostulacionContext";
import { useEntrevistaContext } from "./EntrevistaContext";
import Entrevista from "./Entrevista";
import NuevaEntrevistaForm from "./NuevaEntrevistaForm";
import BuscadorLista, { normalizarBusqueda } from "../BuscadorLista";

export default function EntrevistasList() {
  const { entrevistas, cargando, error, setOpenModal, verEliminados, cambiarVistaEliminados } = useEntrevistaContext();
  const { candidatos, error: errorCandidatos } = useCandidatoContext();
  const { postulaciones, error: errorPostulaciones } = usePostulacionContext();
  const { puestos, error: errorPuestos } = usePuestoContext();
  const errorCatalogos = errorCandidatos ?? errorPostulaciones ?? errorPuestos;
  const [entrevistaEditar, setEntrevistaEditar] = useState<IEntrevista | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const entrevistasFiltradas = entrevistas.filter((entrevista) => {
    const postulacion = postulaciones.find((item) => item.id === entrevista.postulacionId);
    const candidato = candidatos.find((item) => item.id === postulacion?.candidatoId);
    const puesto = puestos.find((item) => item.id === postulacion?.puestoId);
    return normalizarBusqueda(`${entrevista.id} ${entrevista.fechaHora} ${entrevista.modalidad} ${entrevista.entrevistador} ${entrevista.notas ?? ""} ${candidato?.nombre ?? entrevista.candidatoNombre ?? ""} ${puesto?.titulo ?? entrevista.puestoTitulo ?? ""}`).includes(normalizarBusqueda(busqueda));
  });

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3, gap: 2 }}>
        <Typography variant="h5" sx={{ fontWeight: 600, color: "#4e342e" }}>
          {verEliminados ? "Entrevistas archivadas" : "Agenda de Entrevistas"}
        </Typography>
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button variant="outlined" onClick={() => void cambiarVistaEliminados()} sx={{ textTransform: "none", color: "#ad1457", borderColor: "#ad1457", "&:hover": { borderColor: "#880e4f" } }}>
            {verEliminados ? "Ver activas" : "Ver archivadas"}
          </Button>
          {!verEliminados && (
            <Button
              variant="contained"
              onClick={() => {
                setEntrevistaEditar(null);
                setOpenModal(true);
              }}
              sx={{ backgroundColor: "#ad1457", textTransform: "none", "&:hover": { backgroundColor: "#880e4f" } }}
            >
              + Agendar Entrevista
            </Button>
          )}
        </Box>
      </Box>

      {errorCatalogos && <Alert severity="error" sx={{ mb: 2 }}>{errorCatalogos}</Alert>}
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {entrevistas.length > 0 && <BuscadorLista valor={busqueda} onChange={setBusqueda} placeholder="Buscar por candidato, puesto o entrevistador" />}
      {cargando && <Typography sx={{ color: "#8d6e63", mb: 2 }}>Cargando entrevistas...</Typography>}

      {entrevistas.length === 0 ? (
        <Box sx={{ textAlign: "center", py: 5, backgroundColor: "#fff8f6", borderRadius: 3, border: "1px dashed #d7ccc8" }}>
          <Typography sx={{ color: "#8d6e63" }}>
            {verEliminados ? "No hay entrevistas archivadas." : "No hay entrevistas programadas en el sistema."}
          </Typography>
        </Box>
      ) : entrevistasFiltradas.length === 0 ? (
        <Box sx={{ textAlign: "center", py: 4, color: "#8d6e63" }}>No se encontraron entrevistas que coincidan con la búsqueda.</Box>
      ) : (
        <Grid container spacing={3}>
          {entrevistasFiltradas.map((entrevista) => {
            const postulacion = postulaciones.find((item) => item.id === entrevista.postulacionId);
            const candidato = candidatos.find((item) => item.id === postulacion?.candidatoId);
            const puesto = puestos.find((item) => item.id === postulacion?.puestoId);
            return (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={entrevista.id}>
                <Entrevista
                  entrevista={{
                    ...entrevista,
                    candidatoNombre: candidato?.nombre ?? entrevista.candidatoNombre,
                    puestoTitulo: puesto?.titulo ?? entrevista.puestoTitulo,
                  }}
                  onEdit={verEliminados ? undefined : () => {
                    setEntrevistaEditar(entrevista);
                    setOpenModal(true);
                  }}
                />
              </Grid>
            );
          })}
        </Grid>
      )}

      {!verEliminados && (
        <NuevaEntrevistaForm entrevistaEditar={entrevistaEditar} onClose={() => setEntrevistaEditar(null)} />
      )}
    </Box>
  );
}
