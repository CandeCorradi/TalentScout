using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace TalentScoutAPI.Models;

[Table("departamentos")]
public class Departamento
{
    [Key]
    [Column("id")]
    public int Id { get; set; }

    [Required]
    [Column("nombre")]
    public string Nombre { get; set; } = string.Empty;

    [Column("fecha_eliminacion")]
    public DateTime? FechaEliminacion { get; set; }
}
