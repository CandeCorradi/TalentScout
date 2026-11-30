import Card from "@mui/material/Card";
import CardHeader from "@mui/material/CardHeader";
import CardContent from "@mui/material/CardContent";
import CardActions from "@mui/material/CardActions";
import Button from "@mui/material/Button";
import Swal from "sweetalert2";
import type IPuesto from "../../Interfaces/IPuesto";
import { usePuestoContext } from "./PuestoContext";

export default function Puesto({ puesto, onEditar }: { puesto: IPuesto; onEditar: () => void }) {
  const { verEliminados, archivarPuesto, restaurarPuesto } = usePuestoContext();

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
    <Card 
      elevation={1} 
      sx={{ 
        borderRadius: 3, 
        border: "1px solid #efebe9", 
        backgroundColor: "#fff8f6", 
        transition: "0.2s",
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
          <strong>Departamento ID:</strong> {puesto.departamentoId}
        </p>
      </CardContent>

      <CardActions sx={{ justifyContent: "flex-end", p: 2, pt: 0 }}>
        {verEliminados ? (
          <Button variant="contained" size="small" onClick={() => void restaurarPuesto(puesto.id)} sx={{ backgroundColor: "#ad1457", textTransform: "none" }}>
            Restaurar
          </Button>
        ) : (
          <>
          <Button variant="contained" size="small" onClick={onEditar} sx={{ backgroundColor: "#ad1457", textTransform: "none", "&:hover": { backgroundColor: "#880e4f" } }}>
            Editar
          </Button>
          <Button variant="outlined" size="small" onClick={() => void archivar()} sx={{ borderColor: "#bcaaa4", color: "#5d4037", textTransform: "none" }}>
            Archivar
          </Button>
          </>
        )}
      </CardActions>
    </Card>
  );
}
