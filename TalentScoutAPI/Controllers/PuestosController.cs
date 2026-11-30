using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TalentScoutAPI.Data;
using TalentScoutAPI.Models;

namespace TalentScoutAPI.Controllers;

[Route("api/[controller]")]
[ApiController]
public class PuestosController : ControllerBase
{
    private readonly AppDbContext _context;

    public PuestosController(AppDbContext context)
    {
        _context = context;
    }

    // GET: api/puestos
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Puesto>>> GetPuestos()
    {
        return await _context.Puestos.ToListAsync();
    }

    [HttpGet("eliminados")]
    public async Task<ActionResult<IEnumerable<Puesto>>> GetEliminados()
    {
        return await _context.Puestos.IgnoreQueryFilters()
            .Where(puesto => puesto.FechaEliminacion != null)
            .ToListAsync();
    }

    // GET: api/puestos/5
    [HttpGet("{id}")]
    public async Task<ActionResult<Puesto>> GetPuesto(int id)
    {
        var puesto = await _context.Puestos.FirstOrDefaultAsync(item => item.Id == id);

        if (puesto is null)
            return NotFound();

        return puesto;
    }

    // POST: api/puestos
    [HttpPost]
    public async Task<ActionResult<Puesto>> PostPuesto(Puesto puesto)
    {
        _context.Puestos.Add(puesto);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetPuesto), new { id = puesto.Id }, puesto);
    }

    // PUT: api/puestos/5
    [HttpPut("{id}")]
    public async Task<IActionResult> PutPuesto(int id, Puesto puesto)
    {
        if (id != puesto.Id)
            return BadRequest();

        _context.Entry(puesto).State = EntityState.Modified;

        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateConcurrencyException)
        {
            if (!_context.Puestos.Any(p => p.Id == id))
                return NotFound();
            throw;
        }

        return NoContent();
    }

    // DELETE: api/puestos/5
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeletePuesto(int id)
    {
        var puesto = await _context.Puestos.FirstOrDefaultAsync(item => item.Id == id);

        if (puesto is null)
            return NotFound();

        var tienePostulacionesActivas = await _context.Postulaciones.IgnoreQueryFilters()
            .AnyAsync(postulacion => postulacion.PuestoId == id && postulacion.FechaEliminacion == null);

        if (tienePostulacionesActivas)
            return Conflict(new { mensaje = "Archivá primero las postulaciones activas de este puesto." });

        puesto.FechaEliminacion = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return NoContent();
    }

    [HttpPut("{id}/restaurar")]
    public async Task<IActionResult> RestaurarPuesto(int id)
    {
        var puesto = await _context.Puestos.IgnoreQueryFilters()
            .FirstOrDefaultAsync(item => item.Id == id);

        if (puesto is null)
            return NotFound();
        if (puesto.FechaEliminacion is null)
            return BadRequest(new { mensaje = "El puesto ya está activo." });

        var departamentoActivo = await _context.Departamentos.AnyAsync(
            departamento => departamento.Id == puesto.DepartamentoId);
        if (!departamentoActivo)
            return Conflict(new { mensaje = "Restaurá primero el departamento asociado a este puesto." });

        puesto.FechaEliminacion = null;
        await _context.SaveChangesAsync();
        return NoContent();
    }
}
