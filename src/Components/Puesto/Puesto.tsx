import Card from "@mui/material/Card";
import CardHeader from "@mui/material/CardHeader";
import CardContent from "@mui/material/CardContent";
import CardActions from "@mui/material/CardActions";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import type { KeyboardEvent } from "react";
import { useState } from "react";
import Swal from "sweetalert2";
import type IPuesto from "../../Interfaces/IPuesto";
import { usePuestoContext } from "./PuestoContext";

export default function Puesto({ puesto, onEditar }: { puesto: IPuesto; onEditar: () => void }) {
  const { verEliminados, archivarPuesto, restaurarPuesto } = usePuestoContext();
  const [detalleAbierto, setDetalleAbierto] = useState(false);

  const abrirConTeclado = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setDetalleAbierto(true);
    }
  };

  const archivar = async () => {
    const confirmacion = await Swal.fire({
      title: "¿Archivar puesto?",
      text: "Archivá primero sus postulaciones activas. Podrás restaurarlo después.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, archivar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#ad1457",
    });
    if (confirmacion.isConfirmed) await archivarPuesto(puesto.id);
  };
  return (
    <>
    <Card
      elevation={1} 
      role="button"
      tabIndex={0}
      aria-label={`Ver detalles del puesto ${puesto.titulo}`}
      onClick={() => setDetalleAbierto(true)}
      onKeyDown={abrirConTeclado}
      sx={{ 
        borderRadius: 3, 
        border: "1px solid #efebe9", 
        backgroundColor: "#fff8f6", 
        transition: "0.2s",
        cursor: "pointer",
        "&:hover": { boxShadow: 3 }
      }}
    >
      <CardHeader 
        title={puesto.titulo} 
        titleTypographyProps={{ variant: "h6", color: "#4e342e", fontWeight: 600 }} 
        sx={{ pb: 1 }}
      />
      <CardContent sx={{ py: 1 }}>
        <p style={{ margin: "4px 0", color: "#6d4c41", fontSize: "0.9rem" }}>
          <strong>Descripción:</strong> {puesto.descripcion}
        </p>
        <p style={{ margin: "4px 0", color: "#6d4c41", fontSize: "0.9rem" }}>
          <strong>Departamento:</strong> {puesto.departamentoNombre ?? `ID #${puesto.departamentoId}`}
        </p>
        <Typography variant="caption" sx={{ color: "#8d6e63" }}>Seleccioná la tarjeta para ver los detalles</Typography>
      </CardContent>

      <CardActions sx={{ justifyContent: "flex-end", p: 2, pt: 0 }}>
        {verEliminados ? (
          <Button variant="contained" size="small" onClick={(event) => { event.stopPropagation(); void restaurarPuesto(puesto.id); }} sx={{ backgroundColor: "#ad1457", textTransform: "none" }}>
            Restaurar
          </Button>
        ) : (
          <>
          <Button variant="contained" size="small" onClick={(event) => { event.stopPropagation(); onEditar(); }} sx={{ backgroundColor: "#ad1457", textTransform: "none", "&:hover": { backgroundColor: "#880e4f" } }}>
            Editar
          </Button>
          <Button variant="outlined" size="small" onClick={(event) => { event.stopPropagation(); void archivar(); }} sx={{ borderColor: "#bcaaa4", color: "#5d4037", textTransform: "none" }}>
            Archivar
          </Button>
          </>
        )}
      </CardActions>
    </Card>
    <Dialog open={detalleAbierto} onClose={() => setDetalleAbierto(false)} fullWidth maxWidth="sm">
      <DialogTitle sx={{ color: "#4e342e", fontWeight: 700 }}>Detalle del puesto</DialogTitle>
      <DialogContent dividers sx={{ display: "grid", gap: 1 }}>
        <Typography><strong>Título:</strong> {puesto.titulo}</Typography>
        <Typography><strong>Departamento:</strong> {puesto.departamentoNombre ?? `ID #${puesto.departamentoId}`}</Typography>
        <Typography><strong>Estado:</strong> {puesto.estado}</Typography>
        <Box>
          <strong>Descripción:</strong>
          <Typography sx={{ whiteSpace: "pre-wrap", mt: 0.5 }}>{puesto.descripcion?.trim() || "Sin descripción registrada."}</Typography>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setDetalleAbierto(false)} sx={{ color: "#6d4c41", textTransform: "none" }}>Cerrar</Button>
      </DialogActions>
    </Dialog>
    </>
  );
}
