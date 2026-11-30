using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace TalentScoutAPI.Models;

[Table("postulaciones")]
public class Postulacion
{
    [Key]
    [Column("id")]
    public int Id { get; set; }

    [Column("fecha_postulacion")]
    public string FechaPostulacion { get; set; } = string.Empty;

    [Column("estado")]
    public string Estado { get; set; } = "Recibido";

    [Column("candidato_id")]
    public int CandidatoId { get; set; }

    [ForeignKey("CandidatoId")]
    public Candidato? Candidato { get; set; }

    [Column("puesto_id")]
    public int PuestoId { get; set; }

    [ForeignKey("PuestoId")]
    public Puesto? Puesto { get; set; }

    [Column("fecha_eliminacion")]
    public DateTime? FechaEliminacion { get; set; }
}
