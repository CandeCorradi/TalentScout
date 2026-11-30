using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace TalentScoutAPI.Models;

[Table("entrevistas")]
public class Entrevista
{
    [Key]
    [Column("id")]
    public int Id { get; set; }

    [Column("fecha_hora")]
    public DateTime FechaHora { get; set; }

    [Column("modalidad")]
    public string Modalidad { get; set; } = "Virtual";

    [Column("notas")]
    public string? Notas { get; set; }

    [Column("resultado")]
    public string? Resultado { get; set; }

    [Column("postulacion_id")]
    public int PostulacionId { get; set; }

    [Column("entrevistador")]
    public string Entrevistador { get; set; } = string.Empty;

    [ForeignKey("PostulacionId")]
    public Postulacion? Postulacion { get; set; }

    [Column("fecha_eliminacion")]
    public DateTime? FechaEliminacion { get; set; }
}
