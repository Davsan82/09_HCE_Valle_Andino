import { beforeAll, afterAll, describe, it, expect } from "vitest";
import pg from "pg";
import { connect, migrate, resolve } from "../scripts/db.js";
import { prepareAuditor } from "../scripts/auditoria.js";
import { readFile } from "node:fs/promises";
let owner: pg.Client, reader: pg.Client;
beforeAll(async () => {
  owner = await connect();
  await migrate(owner);
  const url = await prepareAuditor(owner, "validacion");
  reader = new pg.Client({ connectionString: url });
  await reader.connect();
});
afterAll(async () => {
  await reader?.end();
  await owner?.end();
});
async function denied(sql: string) {
  await reader.query("BEGIN");
  try {
    await reader.query("SET TRANSACTION READ WRITE");
    await expect(reader.query(sql)).rejects.toMatchObject({ code: "42501" });
  } finally {
    await reader.query("ROLLBACK");
  }
}
describe("Fase 5 · auditoría SQL y Power BI", () => {
  it("se conecta como auditor, con TLS, solo lectura y horario de Lima", async () => {
    expect(
      (
        await reader.query(
          "SELECT current_user AS actor,current_setting('transaction_read_only') AS lectura,current_setting('TimeZone') AS zona",
        )
      ).rows[0],
    ).toEqual({
      actor: "auditor_lectura",
      lectura: "on",
      zona: "America/Lima",
    });
    const transport = (
      reader as unknown as {
        connection: { stream: { encrypted: boolean; authorized: boolean } };
      }
    ).connection.stream;
    expect(transport.encrypted && transport.authorized).toBe(true);
  });
  it("consulta todas las tablas y vistas históricas y todas las vistas de auditoría", async () => {
    const { rows } = await owner.query(
      "SELECT n.nspname AS schema,c.relname AS name FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE (n.nspname='ipress_sim' AND c.relkind IN ('r','v')) OR (n.nspname='hce_audit' AND c.relkind='v' AND left(c.relname,2)='v_')",
    );
    expect(rows.length).toBeGreaterThanOrEqual(15);
    for (const r of rows)
      await reader.query(`SELECT * FROM ${r.schema}."${r.name}" LIMIT 1`);
  });
  it("niega lectura de cuentas, sesiones, notas y tabla base de eventos", async () => {
    for (const table of [
      "hce_app.cuenta",
      "hce_app.sesion",
      "hce_app.nota",
      "hce_audit.evento",
    ])
      await expect(
        reader.query("SELECT * FROM " + table + " LIMIT 1"),
      ).rejects.toMatchObject({ code: "42501" });
    const { rows } = await reader.query(
      "SELECT column_name FROM information_schema.columns WHERE table_schema='hce_audit' AND table_name LIKE 'v\\_%' ESCAPE '\\'",
    );
    expect(
      rows.some((r) =>
        [
          "password_hash",
          "login",
          "correo",
          "codigo_alumno",
          "sesion_id",
        ].includes(r.column_name),
      ),
    ).toBe(false);
  });
  it("niega toda escritura y DDL incluso solicitando una transacción de lectura/escritura", async () => {
    const { rows } = await owner.query(
      "SELECT c.oid,n.nspname AS schema,c.relname AS name FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname IN ('ipress_sim','hce_app','hce_audit') AND c.relkind IN ('r','v')",
    );
    for (const r of rows) {
      const p = (
        await reader.query(
          "SELECT has_table_privilege(current_user,$1::oid,'INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER') AS writes",
          [r.oid],
        )
      ).rows[0];
      expect(p.writes).toBe(false);
    }
    for (const sql of [
      "INSERT INTO ipress_sim.pacientes DEFAULT VALUES",
      "UPDATE ipress_sim.pacientes SET sexo_registrado=sexo_registrado WHERE false",
      "DELETE FROM ipress_sim.pacientes WHERE false",
      "TRUNCATE ipress_sim.pacientes",
      "ALTER TABLE ipress_sim.pacientes ADD COLUMN fase5_prueba text",
      "CREATE TABLE hce_audit.fase5_prueba(id int)",
      "INSERT INTO hce_audit.evento DEFAULT VALUES",
    ])
      await denied(sql);
    expect(
      (
        await reader.query(
          "SELECT count(*)::int AS n FROM pg_namespace WHERE nspname NOT LIKE 'pg_temp_%' AND nspname NOT LIKE 'pg_toast_temp_%' AND has_schema_privilege(current_user,oid,'CREATE')",
        )
      ).rows[0].n,
    ).toBe(0);
  });
  it("identifica U060 posterior a baja y las 78 atenciones de 2022–2024 por su origen", async () => {
    const q =
      "SELECT count(*)::int AS n FROM hce_audit.v_bitacora_unificada b JOIN ipress_sim.atenciones a USING(atencion_id) JOIN ipress_sim.usuarios u ON u.usuario_id=b.actor WHERE b.actor='U060' AND b.resultado='EXITO' AND b.origen='HISTORICO_2022_2025' AND (b.momento AT TIME ZONE 'America/Lima')::date>u.fecha_baja AND a.inicio<'2025-01-01'";
    expect((await reader.query(q)).rows[0].n).toBe(78);
    const { rows } = await reader.query(
      "SELECT count(*)::int AS n FROM hce_audit.v_cuentas_cesadas_con_actividad b JOIN ipress_sim.atenciones a USING(atencion_id) WHERE b.actor='U060' AND b.origen='HISTORICO_2022_2025' AND a.inicio<'2025-01-01'",
    );
    expect(rows[0].n).toBe(78);
  });
  it("conserva la baja histórica al editar una cuenta y distingue el límite de día en Lima", async () => {
    await owner.query("BEGIN");
    try {
      await owner.query(
        "UPDATE hce_app.cuenta SET fecha_baja='2026-01-01' WHERE usuario_id='U060'",
      );
      expect(
        (
          await owner.query(
            "SELECT count(*)::int AS n FROM hce_audit.v_cuentas_cesadas_con_actividad b JOIN ipress_sim.atenciones a USING(atencion_id) WHERE actor='U060' AND origen='HISTORICO_2022_2025' AND a.inicio<'2025-01-01'",
          )
        ).rows[0].n,
      ).toBe(78);
      for (const [moment, id] of [
        ["2026-01-02T04:59:59Z", "F5_ANTES"],
        ["2026-01-02T05:00:00Z", "F5_DESPUES"],
      ])
        await owner.query(
          "INSERT INTO hce_audit.evento(ocurrido_en,dataset_id,entorno,actor_id,rol,accion,recurso_tipo,recurso_id,resultado,request_id,regla) VALUES($1,'FASE5_TEST','SEGURO','U060','SOPORTE','LOGIN','CUENTA',$2,'EXITO',$2,'TEST')",
          [moment, id],
        );
      const events = (
        await owner.query(
          "SELECT recurso_id FROM hce_audit.v_cuentas_cesadas_con_actividad WHERE dataset_id='FASE5_TEST'",
        )
      ).rows;
      expect(events).toEqual([{ recurso_id: "F5_DESPUES" }]);
    } finally {
      await owner.query("ROLLBACK");
    }
  });
  it("ejecuta las tres consultas parametrizadas y conserva los tres eventos de U027", async () => {
    const args = [
      ["2024-03-03T00:00:00-05:00", "2024-03-04T00:00:00-05:00", "U027"],
      ["U060"],
      ["2024-03-03T00:00:00-05:00", "2024-03-04T00:00:00-05:00"],
    ];
    for (const [i, file] of [
      "01_bitacora_filtrada.sql",
      "02_actividad_posterior_baja.sql",
      "03_indicadores_diarios.sql",
    ].entries()) {
      const { rows } = await reader.query(
        await readFile(resolve("db/auditoria", file), "utf8"),
        args[i],
      );
      expect(rows.length).toBeGreaterThan(0);
      if (i === 0)
        expect(
          rows
            .filter((r) => r.atencion_id === "A0015667")
            .map((r) => r.evento_id),
        ).toEqual(["E00046999", "E00047000", "E00047001"]);
      if (i === 2)
        for (const r of rows)
          expect(Number(r.eventos)).toBe(
            Number(r.exitosos) + Number(r.denegados),
          );
    }
  });
  it("repite la migración y conserva vistas y permisos de aplicación", async () => {
    await migrate(owner);
    expect(
      (
        await owner.query(
          "SELECT has_table_privilege('hce_app','hce_audit.evento','INSERT') AS inserta,has_table_privilege('hce_app','hce_audit.evento','DELETE') AS borra",
        )
      ).rows[0],
    ).toEqual({ inserta: true, borra: false });
    expect(
      (await reader.query("SELECT count(*)::int AS n FROM ipress_sim.accesos"))
        .rows[0].n,
    ).toBe(78000);
  });
});
