export default interface IPuesto {
  id: number;
  departamentoId: number;
  titulo: string;
  estado: 'Abierto' | 'Cerrado';
  descripcion?: string; // Agregada (opcional con '?' por si algún puesto no la trae)
  departamentoNombre?: string; // Opcional para cuando el backend en C# devuelva el JOIN
}