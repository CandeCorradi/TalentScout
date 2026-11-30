import Card from "@mui/material/Card";
import CardHeader from "@mui/material/CardHeader";
import CardContent from "@mui/material/CardContent";
import CardActions from "@mui/material/CardActions";
import Button from "@mui/material/Button";
import Swal from "sweetalert2";
import type IDepartamento from "../../Interfaces/IDepartamento";
import { useDepartamentoContext } from "./DepartamentoContext";

export default function Departamento({ departamento, onEditar }: { departamento: IDepartamento; onEditar: () => void }) {
  const { verEliminados, archivarDepartamento, restaurarDepartamento } = useDepartamentoContext();

  const archivar = async () => {
    const confirmacion = await Swal.fire({
      title: "¿Archivar departamento?",
      text: "No se puede archivar mientras tenga puestos activos; podrás restaurarlo después.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, archivar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#ad1457",
    });
    if (confirmacion.isConfirmed) await archivarDepartamento(departamento.id);
  };

  return (
    <Card elevation={1} sx={{ borderRadius: 3, border: "1px solid #efebe9", backgroundColor: "#fff8f6" }}>
      <CardHeader title={departamento.nombre} titleTypographyProps={{ variant: "h6", color: "#4e342e", fontWeight: 600 }} />
      <CardContent>
        <p style={{ margin: "4px 0", color: "#6d4c41", fontSize: "0.9rem" }}><strong>ID:</strong> {departamento.id}</p>
      </CardContent>
      <CardActions sx={{ justifyContent: "flex-end", p: 2, pt: 0 }}>
        {verEliminados ? (
          <Button variant="contained" onClick={() => void restaurarDepartamento(departamento.id)} sx={{ backgroundColor: "#ad1457", textTransform: "none" }}>Restaurar</Button>
        ) : (
          <>
          <Button variant="contained" onClick={onEditar} sx={{ backgroundColor: "#ad1457", textTransform: "none", "&:hover": { backgroundColor: "#880e4f" } }}>Editar</Button>
          <Button variant="outlined" onClick={() => void archivar()} sx={{ borderColor: "#bcaaa4", color: "#5d4037", textTransform: "none" }}>Archivar</Button>
          </>
        )}
      </CardActions>
    </Card>
  );
}
