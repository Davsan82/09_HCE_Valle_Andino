import { run, resolve } from "./db.js";
import { readFile } from "node:fs/promises";
import { prepareAuditor } from "./auditoria.js";
const target =
  process.env.DB_TARGET === "validacion" ? "validacion" : "destino";
await run(async (c) => {
  // El aplicativo ya está desplegado: aplicar solo la ampliación de fase 5,
  // sin revocar temporalmente sus permisos al repetir migraciones anteriores.
  await c.query("BEGIN");
  try {
    await c.query(
      await readFile(
        resolve("db/migrations/009_auditoria_sql_powerbi.sql"),
        "utf8",
      ),
    );
    await c.query("COMMIT");
  } catch (e) {
    await c.query("ROLLBACK");
    throw e;
  }
  await prepareAuditor(c, target);
});
