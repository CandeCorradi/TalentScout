using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TalentScoutAPI.Data;
using TalentScoutAPI.Models;

namespace TalentScoutAPI.Controllers;

[Route("api/[controller]")]
[ApiController]
public class PostulacionesController : ControllerBase
{
    private readonly AppDbContext _context;

    public PostulacionesController(AppDbContext context)
    {
        _context = context;
    }

    // GET: api/postulaciones
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Postulacion>>> GetPostulaciones()
    {
        return await _context.Postulaciones.ToListAsync();
    }

    [HttpGet("eliminados")]
    public async Task<ActionResult<IEnumerable<Postulacion>>> GetEliminados()
    {
        return await _context.Postulaciones.IgnoreQueryFilters()
            .Where(postulacion => postulacion.FechaEliminacion != null)
            .ToListAsync();
    }

    // GET: api/postulaciones/5
    [HttpGet("{id}")]
    public async Task<ActionResult<Postulacion>> GetPostulacion(int id)
    {
        var postulacion = await _context.Postulaciones.FirstOrDefaultAsync(item => item.Id == id);

        if (postulacion is null)
            return NotFound();

        return postulacion;
    }

    // POST: api/postulaciones
    [HttpPost]
    public async Task<ActionResult<Postulacion>> PostPostulacion(Postulacion postulacion)
    {
        _context.Postulaciones.Add(postulacion);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetPostulacion), new { id = postulacion.Id }, postulacion);
    }

    // PUT: api/postulaciones/5/estado
    [HttpPut("{id}/estado")]
    public async Task<IActionResult> ActualizarEstado(int id, [FromBody] ActualizarEstadoDto dto)
    {
        var postulacion = await _context.Postulaciones.FirstOrDefaultAsync(item => item.Id == id);

        if (postulacion is null)
            return NotFound(new { mensaje = $"No se encontró la postulación con ID {id}." });

        postulacion.Estado = dto.Estado;
        await _context.SaveChangesAsync();

        return NoContent();
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> ActualizarPostulacion(int id, [FromBody] Postulacion datos)
    {
        if (id != datos.Id)
            return BadRequest();

        var postulacion = await _context.Postulaciones.FirstOrDefaultAsync(item => item.Id == id);
        if (postulacion is null)
            return NotFound();

        postulacion.FechaPostulacion = datos.FechaPostulacion;
        postulacion.Estado = datos.Estado;
        postulacion.CandidatoId = datos.CandidatoId;
        postulacion.PuestoId = datos.PuestoId;
        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> ArchivarPostulacion(int id)
    {
        var postulacion = await _context.Postulaciones.FirstOrDefaultAsync(item => item.Id == id);
        if (postulacion is null)
            return NotFound();

        var tieneEntrevistasActivas = await _context.Entrevistas.IgnoreQueryFilters()
            .AnyAsync(entrevista => entrevista.PostulacionId == id && entrevista.FechaEliminacion == null);

        if (tieneEntrevistasActivas)
            return Conflict(new { mensaje = "Archivá primero las entrevistas activas de esta postulación." });

        postulacion.FechaEliminacion = DateTime.UtcNow;
        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpPut("{id}/restaurar")]
    public async Task<IActionResult> RestaurarPostulacion(int id)
    {
        var postulacion = await _context.Postulaciones.IgnoreQueryFilters()
            .FirstOrDefaultAsync(item => item.Id == id);

        if (postulacion is null)
            return NotFound();
        if (postulacion.FechaEliminacion is null)
            return BadRequest(new { mensaje = "La postulación ya está activa." });

        var candidatoActivo = await _context.Candidatos.AnyAsync(item => item.Id == postulacion.CandidatoId);
        var puestoActivo = await _context.Puestos.AnyAsync(item => item.Id == postulacion.PuestoId);
        if (!candidatoActivo || !puestoActivo)
            return Conflict(new { mensaje = "Restaurá primero el candidato y el puesto asociados." });

        postulacion.FechaEliminacion = null;
        await _context.SaveChangesAsync();
        return NoContent();
    }
}

public record ActualizarEstadoDto(string Estado);
