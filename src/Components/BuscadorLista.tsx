import TextField from "@mui/material/TextField";

interface BuscadorListaProps {
  valor: string;
  onChange: (valor: string) => void;
  placeholder: string;
}

export function normalizarBusqueda(valor: string) {
  return valor
    .trim()
    .toLocaleLowerCase("es")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export default function BuscadorLista({ valor, onChange, placeholder }: BuscadorListaProps) {
  return (
    <TextField
      value={valor}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      aria-label={placeholder}
      size="small"
      fullWidth
      sx={{ maxWidth: 460, mb: 2.5 }}
    />
  );
}
