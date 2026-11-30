using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TalentScoutAPI.Data;
using TalentScoutAPI.Models;

namespace TalentScoutAPI.Controllers;

[Route("api/[controller]")]
[ApiController]
public class CandidatosController : ControllerBase
{
    private readonly AppDbContext _context;

    public CandidatosController(AppDbContext context)
    {
        _context = context;
    }

    // GET: api/candidatos
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Candidato>>> GetCandidatos()
    {
        return await _context.Candidatos.ToListAsync();
    }

    [HttpGet("eliminados")]
    public async Task<ActionResult<IEnumerable<Candidato>>> GetEliminados()
    {
        return await _context.Candidatos.IgnoreQueryFilters()
            .Where(candidato => candidato.FechaEliminacion != null)
            .ToListAsync();
    }

    // GET: api/candidatos/5
    [HttpGet("{id}")]
    public async Task<ActionResult<Candidato>> GetCandidato(int id)
    {
        var candidato = await _context.Candidatos.FirstOrDefaultAsync(item => item.Id == id);

        if (candidato is null)
            return NotFound();

        return candidato;
    }

    // POST: api/candidatos
    [HttpPost]
    public async Task<ActionResult<Candidato>> PostCandidato(Candidato candidato)
    {
        _context.Candidatos.Add(candidato);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetCandidato), new { id = candidato.Id }, candidato);
    }

    // PUT: api/candidatos/5
    [HttpPut("{id}")]
    public async Task<IActionResult> PutCandidato(int id, Candidato candidato)
    {
        if (id != candidato.Id)
            return BadRequest();

        _context.Entry(candidato).State = EntityState.Modified;

        try
        {
            await _context.SaveChangesAsync();
        }
        catch (DbUpdateConcurrencyException)
        {
            if (!_context.Candidatos.Any(c => c.Id == id))
                return NotFound();
            throw;
        }

        return NoContent();
    }

    // DELETE: api/candidatos/5
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteCandidato(int id)
    {
        var candidato = await _context.Candidatos.FirstOrDefaultAsync(item => item.Id == id);

        if (candidato is null)
            return NotFound();

        var tienePostulacionesActivas = await _context.Postulaciones.IgnoreQueryFilters()
            .AnyAsync(postulacion => postulacion.CandidatoId == id && postulacion.FechaEliminacion == null);

        if (tienePostulacionesActivas)
            return Conflict(new { mensaje = "Archivá primero las postulaciones activas de este candidato." });

        candidato.FechaEliminacion = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return NoContent();
    }

    [HttpPut("{id}/restaurar")]
    public async Task<IActionResult> RestaurarCandidato(int id)
    {
        var candidato = await _context.Candidatos.IgnoreQueryFilters()
            .FirstOrDefaultAsync(item => item.Id == id);

        if (candidato is null)
            return NotFound();
        if (candidato.FechaEliminacion is null)
            return BadRequest(new { mensaje = "El candidato ya está activo." });

        candidato.FechaEliminacion = null;
        await _context.SaveChangesAsync();
        return NoContent();
    }
}
