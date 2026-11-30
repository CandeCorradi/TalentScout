import Card from "@mui/material/Card";
import CardHeader from "@mui/material/CardHeader";
import CardContent from "@mui/material/CardContent";
import CardActions from "@mui/material/CardActions";
import Button from "@mui/material/Button";
import Swal from "sweetalert2";
import type { SweetAlertOptions } from "sweetalert2";
import type ICandidato from "../../Interfaces/ICandidato";
import { useCandidatoContext } from "./CandidatoContext";

const ConfigEliminar: SweetAlertOptions = {
  title: "¿Archivar candidato?",
  text: "El candidato dejará de aparecer en la lista activa y podrás restaurarlo después.",
  icon: "warning",
  showCancelButton: true,
  confirmButtonColor: "#d81b60", // Rosa fuerte / vibrante
  cancelButtonColor: "#8d6e63",  // Marrón cálido
  confirmButtonText: "Sí, archivar",
  cancelButtonText: "Cancelar"
};

export default function Candidato({ candidato }: { candidato: ICandidato }) {
  const { eliminarCandidato, restaurarCandidato, verEliminados, setOpenModal, setCandidatoSeleccionado } = useCandidatoContext();

  const onEliminar = (id: number) => {
    Swal.fire(ConfigEliminar).then((result) => {
      if (result.isConfirmed) {
        eliminarCandidato(id);
      }
    });
  };

  return (
    <Card 
      elevation={1} 
      sx={{ 
        borderRadius: 3, 
        border: "1px solid #efebe9", 
        backgroundColor: "#fff8f6", // Fondo sutil rosado/marrón muy claro estilo minimalista
        transition: "0.2s",
        "&:hover": { boxShadow: 3 }
      }}
    >
      <CardHeader 
        title={candidato.nombre} 
        titleTypographyProps={{ variant: "h6", color: "#4e342e", fontWeight: 600 }} // Marrón oscuro
        sx={{ pb: 1 }}
      />
      <CardContent sx={{ py: 1 }}>
        <p style={{ margin: "4px 0", color: "#6d4c41", fontSize: "0.9rem" }}>
          <strong>Email:</strong> {candidato.email}
        </p>
        <p style={{ margin: "4px 0", color: "#6d4c41", fontSize: "0.9rem" }}>
          <strong>Teléfono:</strong> {candidato.telefono}
        </p>
      </CardContent>

      <CardActions sx={{ justifyContent: "flex-end", p: 2, pt: 0 }}>
        {verEliminados ? (
          <Button variant="contained" size="small" onClick={() => void restaurarCandidato(candidato.id)} sx={{ backgroundColor: "#ad1457", textTransform: "none" }}>
            Restaurar
          </Button>
        ) : (
          <>
            <Button
              variant="contained"
              size="small"
              onClick={() => {
                setCandidatoSeleccionado(candidato);
                setOpenModal(true);
              }}
              sx={{ backgroundColor: "#ad1457", textTransform: "none", borderRadius: 2, "&:hover": { backgroundColor: "#880e4f" } }}
            >
              Editar
            </Button>
            <Button variant="outlined" size="small" onClick={() => onEliminar(candidato.id)} sx={{ borderColor: "#bcaaa4", color: "#5d4037", textTransform: "none", borderRadius: 2 }}>
              Archivar
            </Button>
          </>
        )}
      </CardActions>
    </Card>
  );
}
