import Alert from "@mui/material/Alert";
import Grid from "@mui/material/Grid";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import { useCandidatoContext } from "./CandidatoContext";
import Candidato from "./Candidato";
import CandidatoForm from "./CandidatoForm";
import { useState } from "react";
import BuscadorLista, { normalizarBusqueda } from "../BuscadorLista";

export default function CandidatosList() {
  const {
    candidatos,
    cargando,
    error,
    verEliminados,
    cambiarVistaEliminados,
    setOpenModal,
    setCandidatoSeleccionado,
  } = useCandidatoContext();

  const abrirNuevo = () => {
    setCandidatoSeleccionado(null);
    setOpenModal(true);
  };

  const [busqueda, setBusqueda] = useState("");
  const termino = normalizarBusqueda(busqueda);
  const candidatosFiltrados = candidatos.filter((candidato) =>
    normalizarBusqueda(`${candidato.nombre} ${candidato.email} ${candidato.telefono ?? ""} ${candidato.id}`).includes(termino)
  );

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3, gap: 2 }}>
        <Typography variant="h5" sx={{ fontWeight: 600, color: "#4e342e" }}>
          {verEliminados ? "Candidatos archivados" : "Listado de Candidatos"}
        </Typography>
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button variant="outlined" onClick={() => void cambiarVistaEliminados()} sx={{ textTransform: "none", color: "#ad1457", borderColor: "#ad1457", "&:hover": { borderColor: "#880e4f" } }}>
            {verEliminados ? "Ver activos" : "Ver archivados"}
          </Button>
          {!verEliminados && (
            <Button variant="contained" onClick={abrirNuevo} sx={{ backgroundColor: "#ad1457", textTransform: "none", "&:hover": { backgroundColor: "#880e4f" } }}>
              + Nuevo Candidato
            </Button>
          )}
        </Box>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {cargando && <Typography sx={{ color: "#8d6e63", mb: 2 }}>Cargando candidatos...</Typography>}
      {candidatos.length > 0 && <BuscadorLista valor={busqueda} onChange={setBusqueda} placeholder="Buscar por nombre, email o teléfono" />}

      {candidatos.length === 0 ? (
        <Box sx={{ textAlign: "center", py: 5, backgroundColor: "#fff8f6", borderRadius: 3, border: "1px dashed #d7ccc8" }}>
          <Typography sx={{ color: "#8d6e63" }}>
            {verEliminados ? "No hay candidatos archivados." : "No hay candidatos cargados en el sistema todavía."}
          </Typography>
        </Box>
      ) : candidatosFiltrados.length === 0 ? (
        <Box sx={{ textAlign: "center", py: 4, color: "#8d6e63" }}>No se encontraron candidatos que coincidan con la búsqueda.</Box>
      ) : (
        <Grid container spacing={3}>
          {candidatosFiltrados.map((candidato) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={candidato.id}>
              <Candidato candidato={candidato} />
            </Grid>
          ))}
        </Grid>
      )}
      <CandidatoForm />
    </Box>
  );
}
