import { readFile } from "node:fs/promises";
import pg from "pg";
import bcrypt from "bcryptjs";
import { resolve } from "./db.js";
await import("./validacion-fase2.js");
const keys = JSON.parse(
  await readFile(
    resolve("../.hce-private/credenciales_25MGHAM001.json"),
    "utf8",
  ),
);
const c = new pg.Client({
  connectionString: process.env.VALIDATION_DATABASE_URL,
});
await c.connect();
try {
  for (const [id, key] of Object.entries(keys)) {
    await c.query(
      "UPDATE hce_app.cuenta SET password_hash=$2,debe_cambiar_clave=true,intentos_fallidos=0,bloqueada_hasta=NULL WHERE usuario_id=$1 AND dataset_id='COHORTE_25MGHAM001'",
      [id, await bcrypt.hash(key as string, 12)],
    );
  }
  console.log("Cuentas del padrón restablecidas únicamente en validación.");
} finally {
  await c.end();
}
