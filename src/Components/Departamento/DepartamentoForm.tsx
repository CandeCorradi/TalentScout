import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import TextField from "@mui/material/TextField";
import { useDepartamentoContext } from "./DepartamentoContext";
import type IDepartamento from "../../Interfaces/IDepartamento";

interface DepartamentoFormProps {
  open: boolean;
  onClose: () => void;
  departamento?: IDepartamento | null;
}

export default function DepartamentoForm({ open, onClose, departamento = null }: DepartamentoFormProps) {
  const { crearDepartamento, actualizarDepartamento, error } = useDepartamentoContext();
  const [nombre, setNombre] = useState("");
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (open) setNombre(departamento?.nombre ?? "");
  }, [open, departamento]);

  const cerrar = () => {
    if (guardando) return;
    setNombre("");
    onClose();
  };

  const guardar = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nombreLimpio = nombre.trim();
    if (!nombreLimpio) return;

    setGuardando(true);
    try {
      const guardado = departamento
        ? await actualizarDepartamento(departamento.id, { ...departamento, nombre: nombreLimpio })
        : await crearDepartamento({ nombre: nombreLimpio });
      if (guardado) cerrar();
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Dialog open={open} onClose={cerrar} fullWidth maxWidth="sm">
      <Box component="form" onSubmit={guardar}>
        <DialogTitle sx={{ color: "#4e342e", fontWeight: 700 }}>{departamento ? "Editar departamento" : "Nuevo departamento"}</DialogTitle>
        <DialogContent sx={{ display: "grid", gap: 2, pt: "8px !important" }}>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField autoFocus label="Nombre del departamento" value={nombre} onChange={(event) => setNombre(event.target.value)} required fullWidth />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={cerrar} disabled={guardando} sx={{ color: "#6d4c41", textTransform: "none" }}>Cancelar</Button>
          <Button type="submit" variant="contained" disabled={guardando || !nombre.trim()} sx={{ backgroundColor: "#ad1457", textTransform: "none" }}>
            {guardando ? "Guardando..." : departamento ? "Guardar cambios" : "Guardar departamento"}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
