using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TalentScoutAPI.Data;
using TalentScoutAPI.Models;

namespace TalentScoutAPI.Controllers;

[Route("api/[controller]")]
[ApiController]
public class EntrevistasController : ControllerBase
{
    private readonly AppDbContext _context;

    public EntrevistasController(AppDbContext context)
    {
        _context = context;
    }

    // GET: api/entrevistas
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Entrevista>>> GetEntrevistas()
    {
        return await _context.Entrevistas.ToListAsync();
    }

    [HttpGet("eliminados")]
    public async Task<ActionResult<IEnumerable<Entrevista>>> GetEliminados()
    {
        return await _context.Entrevistas.IgnoreQueryFilters()
            .Where(entrevista => entrevista.FechaEliminacion != null)
            .ToListAsync();
    }

    // GET: api/entrevistas/5
    [HttpGet("{id}")]
    public async Task<ActionResult<Entrevista>> GetEntrevista(int id)
    {
        var entrevista = await _context.Entrevistas.FirstOrDefaultAsync(item => item.Id == id);

        if (entrevista is null)
            return NotFound();

        return entrevista;
    }

    // POST: api/entrevistas
    [HttpPost]
    public async Task<ActionResult<Entrevista>> PostEntrevista(Entrevista entrevista)
    {
        _context.Entrevistas.Add(entrevista);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetEntrevista), new { id = entrevista.Id }, entrevista);
    }

    // PUT: api/entrevistas/5
    [HttpPut("{id}")]
    public async Task<IActionResult> PutEntrevista(int id, Entrevista entrevista)
    {
        if (id != entrevista.Id)
            return BadRequest();

        _context.Entry(entrevista).State = EntityState.Modified;

        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateConcurrencyException)
        {
            if (!_context.Entrevistas.Any(e => e.Id == id))
                return NotFound();
            throw;
        }

        return NoContent();
    }

    // DELETE: api/entrevistas/5
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteEntrevista(int id)
    {
        var entrevista = await _context.Entrevistas.FirstOrDefaultAsync(item => item.Id == id);

        if (entrevista is null)
            return NotFound();

        entrevista.FechaEliminacion = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return NoContent();
    }

    [HttpPut("{id}/restaurar")]
    public async Task<IActionResult> RestaurarEntrevista(int id)
    {
        var entrevista = await _context.Entrevistas.IgnoreQueryFilters()
            .FirstOrDefaultAsync(item => item.Id == id);

        if (entrevista is null)
            return NotFound();
        if (entrevista.FechaEliminacion is null)
            return BadRequest(new { mensaje = "La entrevista ya está activa." });

        var postulacionActiva = await _context.Postulaciones.AnyAsync(
            item => item.Id == entrevista.PostulacionId);
        if (!postulacionActiva)
            return Conflict(new { mensaje = "Restaurá primero la postulación asociada a esta entrevista." });

        entrevista.FechaEliminacion = null;
        await _context.SaveChangesAsync();
        return NoContent();
    }
}
