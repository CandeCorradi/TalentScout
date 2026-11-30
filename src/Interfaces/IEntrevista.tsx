export default interface IEntrevista {
  id: number;
  fechaHora: string;
  modalidad: 'Presencial' | 'Virtual';
  notas?: string | null;
  resultado: 'Pendiente' | 'Aprobada' | 'Desestimada' | null;
  postulacionId: number;
  entrevistador: string;
  candidatoNombre?: string;
  puestoTitulo?: string;
}
