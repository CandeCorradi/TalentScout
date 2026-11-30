using System.Security.Claims;
using Microsoft.AspNetCore.Mvc;

namespace TalentScoutAPI.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    [HttpGet("me")]
    public IActionResult GetCurrentUser()
    {
        return Ok(new
        {
            email = User.FindFirstValue(ClaimTypes.Email),
            nombre = User.FindFirstValue(ClaimTypes.Name),
        });
    }
}
