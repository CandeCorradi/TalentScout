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
import { useCandidatoContext } from "./CandidatoContext";

export default function CandidatoForm() {
  const {
    openModal,
    setOpenModal,
    candidatoSeleccionado,
    setCandidatoSeleccionado,
    crearCandidato,
    actualizarCandidato,
    error,
  } = useCandidatoContext();

  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [telefono, setTelefono] = useState("");
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (!openModal) return;
    setNombre(candidatoSeleccionado?.nombre ?? "");
    setEmail(candidatoSeleccionado?.email ?? "");
    setTelefono(candidatoSeleccionado?.telefono ?? "");
  }, [openModal, candidatoSeleccionado]);

  const cerrar = () => {
    if (guardando) return;
    setOpenModal(false);
    setCandidatoSeleccionado(null);
  };

  const guardar = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!nombre.trim() || !email.trim()) return;

    setGuardando(true);
    try {
      const guardado = candidatoSeleccionado
        ? await actualizarCandidato(candidatoSeleccionado.id, {
            id: candidatoSeleccionado.id,
            nombre: nombre.trim(),
            email: email.trim(),
            telefono: telefono.trim() || null,
          })
        : await crearCandidato({
            nombre: nombre.trim(),
            email: email.trim(),
            telefono: telefono.trim() || null,
          });

      if (guardado) {
        setOpenModal(false);
        setCandidatoSeleccionado(null);
      }
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Dialog open={openModal} onClose={cerrar} fullWidth maxWidth="sm">
      <Box component="form" onSubmit={guardar}>
        <DialogTitle sx={{ color: "#4e342e", fontWeight: 700 }}>
          {candidatoSeleccionado ? "Editar candidato" : "Nuevo candidato"}
        </DialogTitle>
        <DialogContent sx={{ display: "grid", gap: 2, pt: "8px !important" }}>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField label="Nombre" value={nombre} onChange={(event) => setNombre(event.target.value)} required fullWidth />
          <TextField label="Email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required fullWidth />
          <TextField label="Teléfono" value={telefono} onChange={(event) => setTelefono(event.target.value)} fullWidth />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={cerrar} disabled={guardando} sx={{ color: "#6d4c41", textTransform: "none" }}>Cancelar</Button>
          <Button type="submit" variant="contained" disabled={guardando || !nombre.trim() || !email.trim()} sx={{ backgroundColor: "#ad1457", textTransform: "none" }}>
            {guardando ? "Guardando..." : "Guardar"}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
