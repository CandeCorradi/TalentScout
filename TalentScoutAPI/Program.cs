using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using FirebaseAdmin;
using FirebaseAdmin.Auth;
using Google.Apis.Auth.OAuth2;
using TalentScoutAPI.Data;

var builder = WebApplication.CreateBuilder(args);

// 1. Configurar CORS para permitir que React se conecte
var origenesPermitidos = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>()
    ?? ["http://localhost:5173"];

builder.Services.AddCors(options =>
{
    options.AddPolicy("PermitirFrontend", policy =>
    {
        policy.WithOrigins(origenesPermitidos)
              .AllowAnyHeader()
                  .AllowAnyMethod();
    });
});

// 2. Configurar la conexión a PostgreSQL con Entity Framework
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("CadenaConexion")));

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

// Aplica las migraciones pendientes al iniciar, también en una base recién creada.
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.Migrate();
}

FirebaseAuth? firebaseAuth = null;
var firebaseProjectId = builder.Configuration["Firebase:ProjectId"];
var serviceAccountPath = builder.Configuration["Firebase:ServiceAccountPath"];
if (!string.IsNullOrWhiteSpace(firebaseProjectId) && !string.IsNullOrWhiteSpace(serviceAccountPath))
{
    var resolvedServiceAccountPath = Path.IsPathRooted(serviceAccountPath)
        ? serviceAccountPath
        : Path.Combine(builder.Environment.ContentRootPath, serviceAccountPath);
    if (File.Exists(resolvedServiceAccountPath))
    {
        var firebaseApp = FirebaseApp.Create(new AppOptions
        {
            Credential = CredentialFactory.FromFile<ServiceAccountCredential>(resolvedServiceAccountPath).ToGoogleCredential(),
            ProjectId = firebaseProjectId,
        }, "TalentScout");
        firebaseAuth = FirebaseAuth.GetAuth(firebaseApp);
    }
}

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

// 3. Activar el middleware de CORS (antes de MapControllers)
app.UseCors("PermitirFrontend");

app.Use(async (context, next) =>
{
    if (!context.Request.Path.StartsWithSegments("/api") || HttpMethods.IsOptions(context.Request.Method))
    {
        await next();
        return;
    }

    if (firebaseAuth is null)
    {
        context.Response.StatusCode = StatusCodes.Status503ServiceUnavailable;
        await context.Response.WriteAsJsonAsync(new { mensaje = "Falta configurar Firebase Admin en la API." });
        return;
    }

    var authorizationHeader = context.Request.Headers.Authorization.ToString();
    if (!authorizationHeader.StartsWith("Bearer ", StringComparison.OrdinalIgnoreCase) ||
        string.IsNullOrWhiteSpace(authorizationHeader[7..]))
    {
        context.Response.StatusCode = StatusCodes.Status401Unauthorized;
        await context.Response.WriteAsJsonAsync(new { mensaje = "Iniciá sesión para acceder a TalentScout." });
        return;
    }

    FirebaseToken decodedToken;
    try
    {
        decodedToken = await firebaseAuth.VerifyIdTokenAsync(authorizationHeader[7..].Trim());
    }
    catch (FirebaseAuthException)
    {
        context.Response.StatusCode = StatusCodes.Status401Unauthorized;
        await context.Response.WriteAsJsonAsync(new { mensaje = "La sesión de Firebase no es válida o venció." });
        return;
    }

    var correo = decodedToken.Claims.TryGetValue("email", out var emailClaim)
        ? emailClaim?.ToString()?.Trim()
        : null;
    var correoVerificado = decodedToken.Claims.TryGetValue("email_verified", out var verifiedClaim) &&
        string.Equals(verifiedClaim?.ToString(), "true", StringComparison.OrdinalIgnoreCase);
    var correosAutorizados = builder.Configuration.GetSection("Firebase:AllowedEmails").Get<string[]>() ?? [];

    if (!correoVerificado || string.IsNullOrWhiteSpace(correo) ||
        !correosAutorizados.Contains(correo, StringComparer.OrdinalIgnoreCase))
    {
        context.Response.StatusCode = StatusCodes.Status403Forbidden;
        await context.Response.WriteAsJsonAsync(new { mensaje = "Esta cuenta no está autorizada para entrar a TalentScout." });
        return;
    }

    context.User = new ClaimsPrincipal(new ClaimsIdentity(
    [
        new Claim(ClaimTypes.NameIdentifier, decodedToken.Uid),
        new Claim(ClaimTypes.Name, decodedToken.Claims.TryGetValue("name", out var nameClaim) ? nameClaim?.ToString() ?? correo : correo),
        new Claim(ClaimTypes.Email, correo),
    ], "Firebase"));

    await next();
});

app.MapControllers();

app.Run();
