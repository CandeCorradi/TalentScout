using Microsoft.EntityFrameworkCore;
using TalentScoutAPI.Models;

namespace TalentScoutAPI.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Candidato>().HasQueryFilter(item => item.FechaEliminacion == null);
        modelBuilder.Entity<Departamento>().HasQueryFilter(item => item.FechaEliminacion == null);
        modelBuilder.Entity<Entrevista>().HasQueryFilter(item => item.FechaEliminacion == null);
        modelBuilder.Entity<Postulacion>().HasQueryFilter(item => item.FechaEliminacion == null);
        modelBuilder.Entity<Puesto>().HasQueryFilter(item => item.FechaEliminacion == null);
    }

    public DbSet<Departamento> Departamentos { get; set; }
    public DbSet<Candidato> Candidatos { get; set; }
    public DbSet<Puesto> Puestos { get; set; }
    public DbSet<Postulacion> Postulaciones { get; set; }
    public DbSet<Entrevista> Entrevistas { get; set; }
}
