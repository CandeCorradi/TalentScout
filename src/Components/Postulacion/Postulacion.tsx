import { useState } from "react";
import Card from "@mui/material/Card";
import CardHeader from "@mui/material/CardHeader";
import CardContent from "@mui/material/CardContent";
import CardActions from "@mui/material/CardActions";
import Button from "@mui/material/Button";
import Swal from "sweetalert2";
import type IPostulacion from "../../Interfaces/IPostulacion";
import { usePostulacionContext } from "./PostulacionContext";

const ESTADOS: readonly IPostulacion["estado"][] = [
  "Recibido",
  "En Evaluación",
  "Oferta",
  "Contratado",
  "Rechazado",
];

interface PostulacionProps {
  postulacion: IPostulacion;
  onEditar: () => void;
}

export default function Postulacion({ postulacion, onEditar }: PostulacionProps) {
  const { actualizarEstado, archivarPostulacion, restaurarPostulacion, verEliminados } = usePostulacionContext();
  const [actualizando, setActualizando] = useState<boolean>(false);

  const handleCambiarEstado = async () => {
    if (actualizando) return;

    const indiceActual = ESTADOS.indexOf(postulacion.estado);
    const siguienteIndice = indiceActual === -1 ? 0 : (indiceActual + 1) % ESTADOS.length;
    const siguienteEstado = ESTADOS[siguienteIndice];

    setActualizando(true);
    try {
      await actualizarEstado(postulacion.id, siguienteEstado);
    } finally {
      setActualizando(false);
    }
  };

  const handleArchivar = async () => {
    const confirmacion = await Swal.fire({
      title: "¿Archivar postulación?",
      text: "Archivá antes sus entrevistas activas. Podrás restaurarla más adelante.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, archivar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#ad1457",
    });
    if (confirmacion.isConfirmed) await archivarPostulacion(postulacion.id);
  };

  return (
    <Card
      elevation={1}
      sx={{
        borderRadius: 3,
        border: "1px solid #efebe9",
        backgroundColor: "#fff8f6",
        transition: "0.2s",
        "&:hover": { boxShadow: 3 },
      }}
    >
      <CardHeader
        title={`Postulación #${postulacion.id}`}
        titleTypographyProps={{ variant: "h6", color: "#4e342e", fontWeight: 600 }}
        sx={{ pb: 1 }}
      />
      <CardContent sx={{ py: 1 }}>
        <p style={{ margin: "4px 0", color: "#6d4c41", fontSize: "0.9rem" }}>
          <strong>Candidato:</strong>{" "}
          {postulacion.candidatoNombre ?? `ID #${postulacion.candidatoId}`}
        </p>
        <p style={{ margin: "4px 0", color: "#6d4c41", fontSize: "0.9rem" }}>
          <strong>Puesto:</strong>{" "}
          {postulacion.puestoTitulo ?? `ID #${postulacion.puestoId}`}
        </p>
        <p style={{ margin: "4px 0", color: "#ad1457", fontSize: "0.9rem", fontWeight: 500 }}>
          <strong>Estado:</strong> {postulacion.estado}
        </p>
      </CardContent>

      <CardActions sx={{ justifyContent: "flex-end", p: 2, pt: 0 }}>
        {verEliminados ? (
          <Button variant="contained" size="small" onClick={() => void restaurarPostulacion(postulacion.id)} sx={{ backgroundColor: "#ad1457", textTransform: "none" }}>
            Restaurar
          </Button>
        ) : (
          <>
          <Button
            variant="contained"
            size="small"
            onClick={onEditar}
            sx={{ backgroundColor: "#ad1457", textTransform: "none", borderRadius: 2, "&:hover": { backgroundColor: "#880e4f" } }}
          >
            Editar
          </Button>
          <Button
          variant="outlined"
          size="small"
          disabled={actualizando}
          onClick={handleCambiarEstado}
          sx={{
            borderColor: "#bcaaa4",
            color: "#5d4037",
            textTransform: "none",
            borderRadius: 2,
            "&:hover": { borderColor: "#8d6e63", backgroundColor: "#efebe9" },
          }}
          >
          {actualizando ? "Actualizando..." : "Cambiar Estado"}
          </Button>
          <Button variant="outlined" size="small" onClick={() => void handleArchivar()} sx={{ borderColor: "#bcaaa4", color: "#5d4037", textTransform: "none" }}>
            Archivar
          </Button>
          </>
        )}
      </CardActions>
    </Card>
  );
}
