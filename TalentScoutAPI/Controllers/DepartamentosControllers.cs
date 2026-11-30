using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TalentScoutAPI.Data;
using TalentScoutAPI.Models;

namespace TalentScoutAPI.Controllers;

[Route("api/[controller]")]
[ApiController]
public class DepartamentosController : ControllerBase
{
    private readonly AppDbContext _context;

    public DepartamentosController(AppDbContext context)
    {
        _context = context;
    }

    // GET: api/departamentos
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Departamento>>> GetDepartamentos()
    {
        return await _context.Departamentos.ToListAsync();
    }

    [HttpGet("eliminados")]
    public async Task<ActionResult<IEnumerable<Departamento>>> GetEliminados()
    {
        return await _context.Departamentos.IgnoreQueryFilters()
            .Where(departamento => departamento.FechaEliminacion != null)
            .ToListAsync();
    }

    // POST: api/departamentos
    [HttpPost]
    public async Task<ActionResult<Departamento>> PostDepartamento(Departamento departamento)
    {
        _context.Departamentos.Add(departamento);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetDepartamentos), new { id = departamento.Id }, departamento);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> ActualizarDepartamento(int id, Departamento departamento)
    {
        if (id != departamento.Id)
            return BadRequest();

        var existente = await _context.Departamentos.FirstOrDefaultAsync(item => item.Id == id);
        if (existente is null)
            return NotFound();

        existente.Nombre = departamento.Nombre;
        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> ArchivarDepartamento(int id)
    {
        var departamento = await _context.Departamentos.FirstOrDefaultAsync(item => item.Id == id);
        if (departamento is null)
            return NotFound();

        var tienePuestosActivos = await _context.Puestos.IgnoreQueryFilters()
            .AnyAsync(puesto => puesto.DepartamentoId == id && puesto.FechaEliminacion == null);

        if (tienePuestosActivos)
            return Conflict(new { mensaje = "Archivá primero los puestos activos de este departamento." });

        departamento.FechaEliminacion = DateTime.UtcNow;
        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpPut("{id}/restaurar")]
    public async Task<IActionResult> RestaurarDepartamento(int id)
    {
        var departamento = await _context.Departamentos.IgnoreQueryFilters()
            .FirstOrDefaultAsync(item => item.Id == id);

        if (departamento is null)
            return NotFound();
        if (departamento.FechaEliminacion is null)
            return BadRequest(new { mensaje = "El departamento ya está activo." });

        departamento.FechaEliminacion = null;
        await _context.SaveChangesAsync();
        return NoContent();
    }
}
