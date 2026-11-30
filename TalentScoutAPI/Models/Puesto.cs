using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace TalentScoutAPI.Models;

[Table("puestos")]
public class Puesto
{
    [Key]
    [Column("id")]
    public int Id { get; set; }

    [Required]
    [Column("titulo")]
    public string Titulo { get; set; } = string.Empty;

    [Column("descripcion")]
    public string? Descripcion { get; set; }

    [Column("estado")]
    public string Estado { get; set; } = "Abierto";

    [Column("departamento_id")]
    public int DepartamentoId { get; set; }

    [ForeignKey("DepartamentoId")]
    public Departamento? Departamento { get; set; }

    [Column("fecha_eliminacion")]
    public DateTime? FechaEliminacion { get; set; }
}
