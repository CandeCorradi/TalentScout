import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import { useCandidatoContext } from "../Candidato/CandidatoContext";
import { usePuestoContext } from "../Puesto/PuestoContext";
import { usePostulacionContext } from "./PostulacionContext";
import Postulacion from "./Postulacion";
import NuevaPostulacionForm from "./NuevaPostulacionForm";
import { useState } from "react";
import BuscadorLista, { normalizarBusqueda } from "../BuscadorLista";

export default function PostulacionesList() {
  const { postulaciones, cargando, error, verEliminados, cambiarVistaEliminados, setOpenModal } = usePostulacionContext();
  const { candidatos, error: errorCandidatos } = useCandidatoContext();
  const { puestos, error: errorPuestos } = usePuestoContext();
  const errorCatalogos = errorCandidatos ?? errorPuestos;
  const [busqueda, setBusqueda] = useState("");
  const postulacionesFiltradas = postulaciones.filter((postulacion) => {
    const candidato = candidatos.find((item) => item.id === postulacion.candidatoId);
    const puesto = puestos.find((item) => item.id === postulacion.puestoId);
    return normalizarBusqueda(`${postulacion.id} ${postulacion.estado} ${postulacion.fechaPostulacion} ${candidato?.nombre ?? postulacion.candidatoNombre ?? ""} ${puesto?.titulo ?? postulacion.puestoTitulo ?? ""}`).includes(normalizarBusqueda(busqueda));
  });

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 600, color: "#4e342e" }}>
          {verEliminados ? "Postulaciones archivadas" : "Listado de Postulaciones"}
        </Typography>
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button variant="outlined" onClick={() => void cambiarVistaEliminados()} sx={{ textTransform: "none", color: "#ad1457", borderColor: "#ad1457", "&:hover": { borderColor: "#880e4f" } }}>
            {verEliminados ? "Ver activas" : "Ver archivadas"}
          </Button>
          {!verEliminados && (
            <Button variant="contained" onClick={() => setOpenModal(true)} sx={{ backgroundColor: "#ad1457", textTransform: "none", "&:hover": { backgroundColor: "#880e4f" } }}>
              + Nueva Postulación
            </Button>
          )}
        </Box>
      </Box>

      {errorCatalogos && <Alert severity="error" sx={{ mb: 2 }}>{errorCatalogos}</Alert>}
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {postulaciones.length > 0 && <BuscadorLista valor={busqueda} onChange={setBusqueda} placeholder="Buscar por candidato, puesto, fecha o estado" />}

      {cargando && postulaciones.length === 0 ? (
        <Box sx={{ textAlign: "center", py: 4 }}>
          <Typography sx={{ color: "#8d6e63" }}>Cargando postulaciones...</Typography>
        </Box>
      ) : postulaciones.length === 0 ? (
        <Box sx={{ textAlign: "center", py: 5, backgroundColor: "#fff8f6", borderRadius: 3, border: "1px dashed #d7ccc8" }}>
          <Typography sx={{ color: "#8d6e63" }}>{verEliminados ? "No hay postulaciones archivadas." : "No hay postulaciones registradas."}</Typography>
        </Box>
      ) : postulacionesFiltradas.length === 0 ? (
        <Box sx={{ textAlign: "center", py: 4, color: "#8d6e63" }}>No se encontraron postulaciones que coincidan con la búsqueda.</Box>
      ) : (
        <Grid container spacing={3}>
          {postulacionesFiltradas.map((postulacion) => {
            const candidato = candidatos.find((item) => item.id === postulacion.candidatoId);
            const puesto = puestos.find((item) => item.id === postulacion.puestoId);
            return (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={postulacion.id}>
                <Postulacion
                  postulacion={{
                    ...postulacion,
                    candidatoNombre: candidato?.nombre ?? postulacion.candidatoNombre,
                    puestoTitulo: puesto?.titulo ?? postulacion.puestoTitulo,
                  }}
                />
              </Grid>
            );
          })}
        </Grid>
      )}

      {!verEliminados && <NuevaPostulacionForm />}
    </Box>
  );
}
