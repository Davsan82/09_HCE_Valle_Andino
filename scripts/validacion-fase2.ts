import "dotenv/config";
import pg from "pg";
import bcrypt from "bcryptjs";
import { migrate } from "./db.js";
import { configureValidation, credentials } from "./test-env.js";
configureValidation();
const c = new pg.Client({
  connectionString: process.env.VALIDATION_DATABASE_URL,
});
await c.connect();
try {
  await c.query("SET TIME ZONE 'America/Lima'");
  await migrate(c);
  await c.query(
    `ALTER ROLE hce_app LOGIN PASSWORD '${process.env.APP_DB_PASSWORD!.replaceAll("'", "''")}'`,
  );
  const accounts = await credentials();
  for (const id of [
    "DOC01",
    "U027",
    "U050",
    "U051",
    "U056",
    "U060",
    "EST01",
    "EST39",
    "EST40",
  ]) {
    if (!accounts[id]) throw new Error("Falta cuenta de validación: " + id);
    await c.query(
      "UPDATE hce_app.cuenta SET password_hash=$2,intentos_fallidos=0,bloqueada_hasta=NULL,debe_cambiar_clave=$3 WHERE usuario_id=$1",
      [id, await bcrypt.hash(accounts[id], 12), id === "EST40"],
    );
  }
  await c.query("UPDATE hce_app.sesion SET revocada=true");
  console.log(
    "Rama de validación preparada. No se modificaron contraseñas del destino.",
  );
} finally {
  await c.end();
}
