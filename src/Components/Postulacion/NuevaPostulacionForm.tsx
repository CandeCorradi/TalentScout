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
import { usePuestoContext } from "../Puesto/PuestoContext";
import { usePostulacionContext } from "./PostulacionContext";
import type IPostulacion from "../../Interfaces/IPostulacion";

function fechaLocalActual() {
  const hoy = new Date();
  const mes = String(hoy.getMonth() + 1).padStart(2, "0");
  const dia = String(hoy.getDate()).padStart(2, "0");
  return `${hoy.getFullYear()}-${mes}-${dia}`;
}

interface NuevaPostulacionFormProps {
  open?: boolean;
  onClose?: () => void;
  postulacionEditar?: IPostulacion | null;
}

export default function NuevaPostulacionForm({ open: openProp, onClose, postulacionEditar = null }: NuevaPostulacionFormProps) {
  const { openModal, setOpenModal, crearPostulacion, actualizarPostulacion, error } = usePostulacionContext();
  const { candidatos, cargando: cargandoCandidatos, error: errorCandidatos } = useCandidatoContext();
  const { puestos, departamentos, cargando: cargandoPuestos, error: errorPuestos } = usePuestoContext();

  const [candidatoId, setCandidatoId] = useState(0);
  const [puestoId, setPuestoId] = useState(0);
  const [fechaPostulacion, setFechaPostulacion] = useState(fechaLocalActual);
  const [estado, setEstado] = useState<IPostulacion["estado"]>("Recibido");
  const [guardando, setGuardando] = useState(false);
  const abierto = openProp ?? openModal;

  useEffect(() => {
    if (!abierto) return;
    setCandidatoId(postulacionEditar?.candidatoId ?? 0);
    setPuestoId(postulacionEditar?.puestoId ?? 0);
    setFechaPostulacion(postulacionEditar?.fechaPostulacion ?? fechaLocalActual());
    setEstado(postulacionEditar?.estado ?? "Recibido");
  }, [abierto, postulacionEditar]);

  const resetearFormulario = () => {
    setOpenModal(false);
    setCandidatoId(0);
    setPuestoId(0);
    setFechaPostulacion(fechaLocalActual());
  };

  const cerrarFormulario = () => {
    if (guardando) return;
    if (onClose) onClose();
    else resetearFormulario();
  };

  const handleCrearPostulacion = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (candidatoId === 0 || puestoId === 0) return;

    setGuardando(true);
    try {
      const datos = {
        fechaPostulacion,
        estado,
        candidatoId,
        puestoId,
      };
      const creada = postulacionEditar
        ? await actualizarPostulacion(postulacionEditar.id, { ...postulacionEditar, ...datos })
        : await crearPostulacion(datos);

      if (creada) {
        if (onClose) onClose();
        else resetearFormulario();
      }
    } finally {
      setGuardando(false);
    }
  };

  const cargandoCatalogos = cargandoCandidatos || cargandoPuestos;
  const errorCatalogos = errorCandidatos ?? errorPuestos;
  const puestosAbiertos = puestos.filter((puesto) => puesto.estado === "Abierto");
  const puestosDisponibles = postulacionEditar ? puestos : puestosAbiertos;

  return (
    <Dialog open={abierto} onClose={cerrarFormulario} fullWidth maxWidth="sm">
      <Box component="form" onSubmit={handleCrearPostulacion}>
        <DialogTitle sx={{ color: "#4e342e", fontWeight: 700 }}>{postulacionEditar ? "Editar postulación" : "Nueva postulación"}</DialogTitle>
        <DialogContent sx={{ display: "grid", gap: 2, pt: "8px !important" }}>
          {error && <Alert severity="error">{error}</Alert>}
          {errorCatalogos && <Alert severity="error">{errorCatalogos}</Alert>}
          {cargandoCatalogos ? (
            <Typography sx={{ color: "#8d6e63" }}>Cargando candidatos y puestos...</Typography>
          ) : (
            <>
              <FormControl fullWidth required>
                <InputLabel id="candidato-label">Candidato</InputLabel>
                <Select<number>
                  labelId="candidato-label"
                  label="Candidato"
                  value={candidatoId}
                  onChange={(event) => setCandidatoId(Number(event.target.value))}
                >
                  {candidatos.map((candidato) => (
                    <MenuItem key={candidato.id} value={candidato.id}>
                      {candidato.nombre} · {candidato.email}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl fullWidth required>
                <InputLabel id="puesto-label">Puesto</InputLabel>
                <Select<number>
                  labelId="puesto-label"
                  label="Puesto"
                  value={puestoId}
                  onChange={(event) => setPuestoId(Number(event.target.value))}
                >
                  {puestosDisponibles.map((puesto) => {
                    const departamento = departamentos.find((item) => item.id === puesto.departamentoId);
                    return (
                      <MenuItem key={puesto.id} value={puesto.id}>
                        {puesto.titulo}{departamento ? ` · ${departamento.nombre}` : ""}
                      </MenuItem>
                    );
                  })}
                </Select>
              </FormControl>

              <TextField
                label="Fecha de postulación"
                type="date"
                value={fechaPostulacion}
                onChange={(event) => setFechaPostulacion(event.target.value)}
                slotProps={{ inputLabel: { shrink: true } }}
                required
                fullWidth
              />

              {postulacionEditar && (
                <FormControl fullWidth required>
                  <InputLabel id="estado-postulacion-label">Estado</InputLabel>
                  <Select<IPostulacion["estado"]>
                    labelId="estado-postulacion-label"
                    label="Estado"
                    value={estado}
                    onChange={(event) => setEstado(event.target.value as IPostulacion["estado"])}
                  >
                    {["Recibido", "En Evaluación", "Oferta", "Contratado", "Rechazado"].map((opcion) => (
                      <MenuItem key={opcion} value={opcion}>{opcion}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}

              {candidatos.length === 0 && (
                <Alert severity="info">Primero cargá al menos un candidato para registrar una postulación.</Alert>
              )}
              {!postulacionEditar && puestosAbiertos.length === 0 && (
                <Alert severity="info">No hay puestos abiertos para seleccionar.</Alert>
              )}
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
            disabled={guardando || cargandoCatalogos || candidatos.length === 0 || puestosDisponibles.length === 0 || candidatoId === 0 || puestoId === 0}
            sx={{ backgroundColor: "#ad1457", textTransform: "none", "&:hover": { backgroundColor: "#880e4f" } }}
          >
            {guardando ? "Guardando..." : postulacionEditar ? "Guardar cambios" : "Crear postulación"}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
