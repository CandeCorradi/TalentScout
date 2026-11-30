using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using TalentScoutAPI.Data;

#nullable disable

namespace TalentScoutAPI.Migrations;

[DbContext(typeof(AppDbContext))]
[Migration("20261129200000_BorradoLogico")]
public partial class BorradoLogico : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<DateTime>(name: "fecha_eliminacion", table: "candidatos", type: "timestamp with time zone", nullable: true);
        migrationBuilder.AddColumn<DateTime>(name: "fecha_eliminacion", table: "departamentos", type: "timestamp with time zone", nullable: true);
        migrationBuilder.AddColumn<DateTime>(name: "fecha_eliminacion", table: "entrevistas", type: "timestamp with time zone", nullable: true);
        migrationBuilder.AddColumn<DateTime>(name: "fecha_eliminacion", table: "postulaciones", type: "timestamp with time zone", nullable: true);
        migrationBuilder.AddColumn<DateTime>(name: "fecha_eliminacion", table: "puestos", type: "timestamp with time zone", nullable: true);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn(name: "fecha_eliminacion", table: "candidatos");
        migrationBuilder.DropColumn(name: "fecha_eliminacion", table: "departamentos");
        migrationBuilder.DropColumn(name: "fecha_eliminacion", table: "entrevistas");
        migrationBuilder.DropColumn(name: "fecha_eliminacion", table: "postulaciones");
        migrationBuilder.DropColumn(name: "fecha_eliminacion", table: "puestos");
    }
}
