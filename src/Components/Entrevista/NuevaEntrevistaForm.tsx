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
import Typography from "@mui/material/Typography";
import { useCandidatoContext } from "../Candidato/CandidatoContext";
import { usePostulacionContext } from "../Postulacion/PostulacionContext";
import { usePuestoContext } from "../Puesto/PuestoContext";
import type IEntrevista from "../../Interfaces/IEntrevista";
import { useEntrevistaContext } from "./EntrevistaContext";

type Modalidad = "Presencial" | "Virtual";

interface NuevaEntrevistaFormProps {
  entrevistaEditar: IEntrevista | null;
  onClose: () => void;
}

function convertirAFechaLocal(valor: string) {
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return "";
  const diferenciaZona = fecha.getTimezoneOffset() * 60_000;
  return new Date(fecha.getTime() - diferenciaZona).toISOString().slice(0, 16);
}

export default function NuevaEntrevistaForm({ entrevistaEditar, onClose }: NuevaEntrevistaFormProps) {
  const {
    openModal,
    setOpenModal,
    crearEntrevista,
    actualizarEntrevista,
    error,
  } = useEntrevistaContext();
  const { candidatos, cargando: cargandoCandidatos, error: errorCandidatos } = useCandidatoContext();
  const {
    postulaciones,
    cargando: cargandoPostulaciones,
    error: errorPostulaciones,
  } = usePostulacionContext();
  const { puestos, cargando: cargandoPuestos, error: errorPuestos } = usePuestoContext();

  const [candidatoId, setCandidatoId] = useState(0);
  const [postulacionId, setPostulacionId] = useState(0);
  const [fechaHora, setFechaHora] = useState("");
  const [modalidad, setModalidad] = useState<Modalidad>("Virtual");
  const [entrevistador, setEntrevistador] = useState("");
  const [notas, setNotas] = useState("");
  const [guardando, setGuardando] = useState(false);

  const resetearFormulario = () => {
    setOpenModal(false);
    setCandidatoId(0);
    setPostulacionId(0);
    setFechaHora("");
    setModalidad("Virtual");
    setEntrevistador("");
    setNotas("");
  };

  const cerrarFormulario = () => {
    if (!guardando) {
      resetearFormulario();
      onClose();
    }
  };

  useEffect(() => {
    if (!openModal) return;

    if (entrevistaEditar) {
      const postulacion = postulaciones.find((item) => item.id === entrevistaEditar.postulacionId);
      setCandidatoId(postulacion?.candidatoId ?? 0);
      setPostulacionId(entrevistaEditar.postulacionId);
      setFechaHora(convertirAFechaLocal(entrevistaEditar.fechaHora));
      setModalidad(entrevistaEditar.modalidad);
      setEntrevistador(entrevistaEditar.entrevistador);
      setNotas(entrevistaEditar.notas ?? "");
    } else {
      setCandidatoId(0);
      setPostulacionId(0);
      setFechaHora("");
      setModalidad("Virtual");
      setEntrevistador("");
      setNotas("");
    }
  }, [openModal, entrevistaEditar, postulaciones]);

  const postulacionesDelCandidato = postulaciones.filter(
    (postulacion) => postulacion.candidatoId === candidatoId
  );
  const cargandoCatalogos = cargandoCandidatos || cargandoPostulaciones || cargandoPuestos;
  const errorCatalogos = errorCandidatos ?? errorPostulaciones ?? errorPuestos;

  const handleAgendarEntrevista = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!postulacionId || !fechaHora || !entrevistador.trim()) return;

    setGuardando(true);
    try {
      const datosEntrevista = {
        fechaHora: new Date(fechaHora).toISOString(),
        modalidad,
        notas: notas.trim() || null,
        resultado: null,
        postulacionId,
        entrevistador: entrevistador.trim(),
      };

      const guardada = entrevistaEditar
        ? await actualizarEntrevista(entrevistaEditar.id, { ...datosEntrevista, id: entrevistaEditar.id })
        : await crearEntrevista(datosEntrevista);

      if (guardada) {
        resetearFormulario();
        onClose();
      }
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Dialog open={openModal} onClose={cerrarFormulario} fullWidth maxWidth="sm">
      <Box component="form" onSubmit={handleAgendarEntrevista}>
        <DialogTitle sx={{ color: "#4e342e", fontWeight: 700 }}>
          {entrevistaEditar ? "Editar entrevista" : "Agendar entrevista"}
        </DialogTitle>
        <DialogContent sx={{ display: "grid", gap: 2, pt: "8px !important" }}>
          {error && <Alert severity="error">{error}</Alert>}
          {errorCatalogos && <Alert severity="error">{errorCatalogos}</Alert>}

          {cargandoCatalogos ? (
            <Typography sx={{ color: "#8d6e63" }}>Cargando candidatos y postulaciones...</Typography>
          ) : (
            <>
              <FormControl fullWidth required>
                <InputLabel id="entrevista-candidato-label">Candidato</InputLabel>
                <Select<number>
                  labelId="entrevista-candidato-label"
                  label="Candidato"
                  value={candidatoId}
                  onChange={(event) => {
                    setCandidatoId(Number(event.target.value));
                    setPostulacionId(0);
                  }}
                >
                  {candidatos.map((candidato) => (
                    <MenuItem key={candidato.id} value={candidato.id}>
                      {candidato.nombre} · {candidato.email}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl fullWidth required disabled={candidatoId === 0}>
                <InputLabel id="entrevista-postulacion-label">Postulación</InputLabel>
                <Select<number>
                  labelId="entrevista-postulacion-label"
                  label="Postulación"
                  value={postulacionId}
                  onChange={(event) => setPostulacionId(Number(event.target.value))}
                >
                  {postulacionesDelCandidato.map((postulacion) => (
                    <MenuItem key={postulacion.id} value={postulacion.id}>
                      {puestos.find((puesto) => puesto.id === postulacion.puestoId)?.titulo ?? `Puesto #${postulacion.puestoId}`} · {postulacion.estado}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              {candidatoId !== 0 && postulacionesDelCandidato.length === 0 && (
                <Alert severity="info">Este candidato todavía no tiene postulaciones para entrevistar.</Alert>
              )}
              {candidatos.length === 0 && (
                <Alert severity="info">Primero cargá un candidato y una postulación.</Alert>
              )}

              <TextField
                label="Fecha y hora"
                type="datetime-local"
                value={fechaHora}
                onChange={(event) => setFechaHora(event.target.value)}
                slotProps={{ inputLabel: { shrink: true } }}
                required
                fullWidth
              />

              <FormControl fullWidth required>
                <InputLabel id="entrevista-modalidad-label">Modalidad</InputLabel>
                <Select<Modalidad>
                  labelId="entrevista-modalidad-label"
                  label="Modalidad"
                  value={modalidad}
                  onChange={(event) => setModalidad(event.target.value as Modalidad)}
                >
                  <MenuItem value="Virtual">Virtual</MenuItem>
                  <MenuItem value="Presencial">Presencial</MenuItem>
                </Select>
              </FormControl>

              <TextField
                label="Entrevistador"
                value={entrevistador}
                onChange={(event) => setEntrevistador(event.target.value)}
                required
                fullWidth
              />

              <TextField
                label="Notas (opcional)"
                value={notas}
                onChange={(event) => setNotas(event.target.value)}
                multiline
                minRows={2}
                fullWidth
              />
            </>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={cerrarFormulario} disabled={guardando} sx={{ color: "#6d4c41", textTransform: "none" }}>
            Cancelar
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={
              guardando ||
              cargandoCatalogos ||
              postulacionId === 0 ||
              !fechaHora ||
              !entrevistador.trim()
            }
            sx={{ backgroundColor: "#ad1457", textTransform: "none", "&:hover": { backgroundColor: "#880e4f" } }}
          >
            {guardando ? "Guardando..." : entrevistaEditar ? "Guardar cambios" : "Agendar entrevista"}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
