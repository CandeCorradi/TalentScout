import { useState } from "react";
import type { KeyboardEvent } from "react";
import Card from "@mui/material/Card";
import CardHeader from "@mui/material/CardHeader";
import CardContent from "@mui/material/CardContent";
import CardActions from "@mui/material/CardActions";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Typography from "@mui/material/Typography";
import Swal from "sweetalert2";
import type IEntrevista from "../../Interfaces/IEntrevista";
import { useEntrevistaContext } from "./EntrevistaContext";

interface EntrevistaProps {
  entrevista: IEntrevista;
  onEdit?: () => void;
}

export default function Entrevista({ entrevista, onEdit }: EntrevistaProps) {
  const { eliminarEntrevista, restaurarEntrevista, verEliminados } = useEntrevistaContext();
  const [detalleAbierto, setDetalleAbierto] = useState(false);

  const archivar = async () => {
    const confirmacion = await Swal.fire({
      title: "¿Archivar entrevista?",
      text: "La entrevista se ocultará de la agenda y podrás restaurarla después.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, archivar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#ad1457",
    });
    if (confirmacion.isConfirmed) await eliminarEntrevista(entrevista.id);
  };

  const abrirConTeclado = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setDetalleAbierto(true);
    }
  };

  return (
    <>
      <Card
        elevation={1}
        role="button"
        tabIndex={0}
        aria-label={`Ver detalles de la entrevista ${entrevista.id}`}
        onClick={() => setDetalleAbierto(true)}
        onKeyDown={abrirConTeclado}
        sx={{
          borderRadius: 3,
          border: "1px solid #efebe9",
          backgroundColor: "#fff8f6",
          transition: "0.2s",
          cursor: "pointer",
          "&:hover": { boxShadow: 3 },
        }}
      >
        <CardHeader
          title={`Entrevista #${entrevista.id}`}
          titleTypographyProps={{ variant: "h6", color: "#4e342e", fontWeight: 600 }}
          sx={{ pb: 1 }}
        />
        <CardContent sx={{ py: 1 }}>
          <p style={{ margin: "4px 0", color: "#6d4c41", fontSize: "0.9rem" }}>
            <strong>Candidato:</strong> {entrevista.candidatoNombre ?? "Sin candidato"}
          </p>
          <p style={{ margin: "4px 0", color: "#6d4c41", fontSize: "0.9rem" }}>
            <strong>Puesto:</strong> {entrevista.puestoTitulo ?? `Postulación #${entrevista.postulacionId}`}
          </p>
          <p style={{ margin: "4px 0", color: "#6d4c41", fontSize: "0.9rem" }}>
            <strong>Fecha:</strong> {new Date(entrevista.fechaHora).toLocaleString()}
          </p>
          <Typography variant="caption" sx={{ color: "#8d6e63" }}>Seleccioná la tarjeta para ver el detalle</Typography>
        </CardContent>
        <CardActions sx={{ justifyContent: "flex-end", p: 2, pt: 0 }}>
          {verEliminados ? (
            <Button
              variant="contained"
              size="small"
              onClick={(event) => { event.stopPropagation(); void restaurarEntrevista(entrevista.id); }}
              sx={{ backgroundColor: "#ad1457", textTransform: "none" }}
            >
              Restaurar
            </Button>
          ) : (
            <>
              {onEdit && (
                <Button
                  variant="contained"
                  size="small"
                  onClick={(event) => { event.stopPropagation(); onEdit(); }}
                  sx={{ backgroundColor: "#ad1457", textTransform: "none", "&:hover": { backgroundColor: "#880e4f" } }}
                >
                  Editar
                </Button>
              )}
              <Button
                variant="outlined"
                size="small"
                onClick={(event) => { event.stopPropagation(); void archivar(); }}
                sx={{ borderColor: "#bcaaa4", color: "#5d4037", textTransform: "none" }}
              >
                Archivar
              </Button>
            </>
          )}
        </CardActions>
      </Card>

      <Dialog open={detalleAbierto} onClose={() => setDetalleAbierto(false)} fullWidth maxWidth="sm">
        <DialogTitle sx={{ color: "#4e342e", fontWeight: 700 }}>Detalle de entrevista</DialogTitle>
        <DialogContent dividers sx={{ display: "grid", gap: 1 }}>
          <Typography><strong>Candidato:</strong> {entrevista.candidatoNombre ?? "Sin candidato"}</Typography>
          <Typography><strong>Puesto:</strong> {entrevista.puestoTitulo ?? `Postulación #${entrevista.postulacionId}`}</Typography>
          <Typography><strong>Fecha y hora:</strong> {new Date(entrevista.fechaHora).toLocaleString()}</Typography>
          <Typography><strong>Modalidad:</strong> {entrevista.modalidad}</Typography>
          <Typography><strong>Entrevistador:</strong> {entrevista.entrevistador}</Typography>
          <Typography><strong>Resultado:</strong> {entrevista.resultado ?? "Pendiente"}</Typography>
          <Box>
            <strong>Notas:</strong>
            <Typography sx={{ whiteSpace: "pre-wrap", mt: 0.5 }}>
              {entrevista.notas?.trim() || "Sin notas registradas."}
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetalleAbierto(false)} sx={{ color: "#6d4c41", textTransform: "none" }}>Cerrar</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
