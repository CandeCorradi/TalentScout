import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import TextField from "@mui/material/TextField";
import { usePuestoContext } from "./PuestoContext";
import type IPuesto from "../../Interfaces/IPuesto";

interface PuestoFormProps {
  open: boolean;
  onClose: () => void;
  puesto?: IPuesto | null;
}

export default function PuestoForm({ open, onClose, puesto = null }: PuestoFormProps) {
  const { departamentos, obtenerDepartamentos, crearPuesto, actualizarPuesto, error } = usePuestoContext();
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [departamentoId, setDepartamentoId] = useState<number | "">("");
  const [estado, setEstado] = useState<"Abierto" | "Cerrado">("Abierto");
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (!open) return;
    void obtenerDepartamentos();
    setTitulo(puesto?.titulo ?? "");
    setDescripcion(puesto?.descripcion ?? "");
    setDepartamentoId(puesto?.departamentoId ?? "");
    setEstado(puesto?.estado ?? "Abierto");
  }, [open, obtenerDepartamentos, puesto]);

  const cerrar = () => {
    if (guardando) return;
    setTitulo("");
    setDescripcion("");
    setDepartamentoId("");
    setEstado("Abierto");
    onClose();
  };

  const guardar = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const tituloLimpio = titulo.trim();
    if (!tituloLimpio || departamentoId === "") return;

    setGuardando(true);
    try {
      const datos = {
        titulo: tituloLimpio,
        descripcion: descripcion.trim(),
        estado,
        departamentoId,
      };
      const guardado = puesto
        ? await actualizarPuesto(puesto.id, { ...puesto, ...datos })
        : await crearPuesto(datos);
      if (guardado) cerrar();
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Dialog open={open} onClose={cerrar} fullWidth maxWidth="sm">
      <Box component="form" onSubmit={guardar}>
        <DialogTitle sx={{ color: "#4e342e", fontWeight: 700 }}>{puesto ? "Editar puesto" : "Nuevo puesto"}</DialogTitle>
        <DialogContent sx={{ display: "grid", gap: 2, pt: "8px !important" }}>
          {error && <Alert severity="error">{error}</Alert>}
          {departamentos.length === 0 && <Alert severity="info">Primero cargá un departamento para poder asignarlo al puesto.</Alert>}
          <TextField autoFocus label="Título del puesto" value={titulo} onChange={(event) => setTitulo(event.target.value)} required fullWidth />
          <TextField label="Descripción" value={descripcion} onChange={(event) => setDescripcion(event.target.value)} multiline minRows={3} fullWidth />
          <FormControl fullWidth required>
            <InputLabel id="departamento-puesto-label">Departamento</InputLabel>
            <Select
              labelId="departamento-puesto-label"
              label="Departamento"
              value={departamentoId}
              onChange={(event) => setDepartamentoId(Number(event.target.value))}
            >
              {departamentos.map((departamento) => (
                <MenuItem key={departamento.id} value={departamento.id}>{departamento.nombre}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl fullWidth required>
            <InputLabel id="estado-puesto-label">Estado</InputLabel>
            <Select
              labelId="estado-puesto-label"
              label="Estado"
              value={estado}
              onChange={(event) => setEstado(event.target.value as "Abierto" | "Cerrado")}
            >
              <MenuItem value="Abierto">Abierto</MenuItem>
              <MenuItem value="Cerrado">Cerrado</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={cerrar} disabled={guardando} sx={{ color: "#6d4c41", textTransform: "none" }}>Cancelar</Button>
          <Button type="submit" variant="contained" disabled={guardando || !titulo.trim() || departamentoId === "" || departamentos.length === 0} sx={{ backgroundColor: "#ad1457", textTransform: "none" }}>
            {guardando ? "Guardando..." : puesto ? "Guardar cambios" : "Guardar puesto"}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
