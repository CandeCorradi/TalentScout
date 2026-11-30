import Alert from "@mui/material/Alert";
import Grid from "@mui/material/Grid";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import DepartamentoForm from "./DepartamentoForm";
import { useDepartamentoContext } from "./DepartamentoContext";
import Departamento from "./Departamento";
import { useState } from "react";
import type IDepartamento from "../../Interfaces/IDepartamento";
import BuscadorLista, { normalizarBusqueda } from "../BuscadorLista";

export default function DepartamentosList() {
  const { departamentos, cargando, error, verEliminados, cambiarVistaEliminados } = useDepartamentoContext();
  const [formularioAbierto, setFormularioAbierto] = useState(false);
  const [departamentoEditar, setDepartamentoEditar] = useState<IDepartamento | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const termino = normalizarBusqueda(busqueda);
  const departamentosFiltrados = departamentos.filter((departamento) =>
    normalizarBusqueda(`${departamento.nombre} ${departamento.id}`).includes(termino)
  );

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 600, color: "#4e342e" }}>
          {verEliminados ? "Departamentos archivados" : "Listado de Departamentos"}
        </Typography>
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button variant="outlined" onClick={() => void cambiarVistaEliminados()} sx={{ textTransform: "none", color: "#ad1457", borderColor: "#ad1457", "&:hover": { borderColor: "#880e4f" } }}>
            {verEliminados ? "Ver activos" : "Ver archivados"}
          </Button>
          {!verEliminados && <Button variant="contained" onClick={() => setFormularioAbierto(true)} sx={{ backgroundColor: "#ad1457", textTransform: "none", "&:hover": { backgroundColor: "#880e4f" } }}>
            + Nuevo Departamento</Button>}
        </Box>
      </Box>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {cargando && <Typography sx={{ color: "#8d6e63", mb: 2 }}>Cargando departamentos...</Typography>}
      {departamentos.length > 0 && <BuscadorLista valor={busqueda} onChange={setBusqueda} placeholder="Buscar departamento por nombre" />}
      {departamentos.length === 0 ? (
        <Box sx={{ textAlign: "center", py: 5, backgroundColor: "#fff8f6", borderRadius: 3, border: "1px dashed #d7ccc8" }}>
          <Typography sx={{ color: "#8d6e63" }}>{verEliminados ? "No hay departamentos archivados." : "No hay departamentos cargados en el sistema todavía."}</Typography>
        </Box>
      ) : departamentosFiltrados.length === 0 ? (
        <Box sx={{ textAlign: "center", py: 4, color: "#8d6e63" }}>No se encontraron departamentos que coincidan con la búsqueda.</Box>
      ) : (
        <Grid container spacing={3}>
          {departamentosFiltrados.map((departamento) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={departamento.id}>
              <Departamento departamento={departamento} onEditar={() => { setDepartamentoEditar(departamento); setFormularioAbierto(true); }} />
            </Grid>
          ))}
        </Grid>
      )}
      <DepartamentoForm
        open={formularioAbierto}
        departamento={departamentoEditar}
        onClose={() => { setFormularioAbierto(false); setDepartamentoEditar(null); }}
      />
    </Box>
  );
}
