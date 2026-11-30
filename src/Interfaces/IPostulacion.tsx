export default interface IPostulacion {
  id: number;
  fechaPostulacion: string;
  estado: 'Recibido' | 'En Evaluación' | 'Oferta' | 'Contratado' | 'Rechazado';
  candidatoId: number;
  puestoId: number;
  candidatoNombre?: string; // Opcional para mostrar el nombre en la tabla sin buscarlo aparte
  puestoTitulo?: string;    // Opcional para mostrar el título del puesto en la tabla
}