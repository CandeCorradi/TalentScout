import Alert from "@mui/material/Alert";
import Grid from "@mui/material/Grid";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import { useState } from "react";
import { usePuestoContext } from "./PuestoContext";
import Puesto from "./Puesto";
import PuestoForm from "./PuestoForm";
import type IPuesto from "../../Interfaces/IPuesto";
import BuscadorLista, { normalizarBusqueda } from "../BuscadorLista";

export default function PuestosList() {
  const { puestos, departamentos, cargando, error, verEliminados, cambiarVistaEliminados } = usePuestoContext();
  const [formularioAbierto, setFormularioAbierto] = useState(false);
  const [puestoEditar, setPuestoEditar] = useState<IPuesto | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const puestosFiltrados = puestos.filter((puesto) => {
    const departamentoNombre = departamentos.find((item) => item.id === puesto.departamentoId)?.nombre ?? puesto.departamentoNombre ?? "";
    return normalizarBusqueda(`${puesto.titulo} ${puesto.descripcion ?? ""} ${puesto.estado} ${departamentoNombre} ${puesto.id}`).includes(normalizarBusqueda(busqueda));
  });

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3, gap: 2 }}>
        <Typography variant="h5" sx={{ fontWeight: 600, color: "#4e342e" }}>
          {verEliminados ? "Puestos archivados" : "Listado de Puestos"}
        </Typography>
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button variant="outlined" onClick={() => void cambiarVistaEliminados()} sx={{ textTransform: "none", color: "#ad1457", borderColor: "#ad1457", "&:hover": { borderColor: "#880e4f" } }}>
            {verEliminados ? "Ver activos" : "Ver archivados"}
          </Button>
          {!verEliminados && <Button variant="contained" onClick={() => setFormularioAbierto(true)} sx={{ backgroundColor: "#ad1457", textTransform: "none", "&:hover": { backgroundColor: "#880e4f" } }}>+ Nuevo Puesto</Button>}
        </Box>
      </Box>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {cargando && <Typography sx={{ color: "#8d6e63", mb: 2 }}>Cargando puestos...</Typography>}
      {puestos.length > 0 && <BuscadorLista valor={busqueda} onChange={setBusqueda} placeholder="Buscar por puesto, descripción o departamento" />}
      {puestos.length === 0 ? (
        <Box sx={{ textAlign: "center", py: 5, backgroundColor: "#fff8f6", borderRadius: 3, border: "1px dashed #d7ccc8" }}>
          <Typography sx={{ color: "#8d6e63" }}>{verEliminados ? "No hay puestos archivados." : "No hay puestos cargados en el sistema."}</Typography>
        </Box>
      ) : puestosFiltrados.length === 0 ? (
        <Box sx={{ textAlign: "center", py: 4, color: "#8d6e63" }}>No se encontraron puestos que coincidan con la búsqueda.</Box>
      ) : (
        <Grid container spacing={3}>
          {puestosFiltrados.map((puesto) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={puesto.id}>
              <Puesto
                puesto={{
                  ...puesto,
                  departamentoNombre: departamentos.find((item) => item.id === puesto.departamentoId)?.nombre ?? puesto.departamentoNombre,
                }}
                onEditar={() => { setPuestoEditar(puesto); setFormularioAbierto(true); }}
              />
            </Grid>
          ))}
        </Grid>
      )}
      <PuestoForm
        open={formularioAbierto}
        puesto={puestoEditar}
        onClose={() => { setFormularioAbierto(false); setPuestoEditar(null); }}
      />
    </Box>
  );
}
