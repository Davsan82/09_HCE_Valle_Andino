import "dotenv/config";
import { readFile } from "node:fs/promises";
import { resolve } from "./db.js";
export async function credentials() {
  const file =
    process.env.TEST_CUENTAS_CSV ||
    resolve("../.hce-private/cuentas-validacion.csv");
  const csv = await readFile(file, "utf8");
  return Object.fromEntries(
    csv
      .trim()
      .split(/\r?\n/)
      .slice(1)
      .map((line) => {
        const [id, , clave] = line.split(",");
        return [id, clave];
      }),
  );
}
export function configureValidation() {
  const source = process.env.VALIDATION_DATABASE_URL;
  if (!source || !process.env.APP_DB_PASSWORD)
    throw new Error("Falta conexión de validación o contraseña del rol app");
  const url = new URL(source);
  if (url.hostname === new URL(process.env.MIGRATION_DATABASE_URL!).hostname)
    throw new Error("Las pruebas requieren una rama distinta del destino");
  url.username = "hce_app";
  url.password = process.env.APP_DB_PASSWORD;
  process.env.DATABASE_URL = url.toString();
  process.env.DATASET_ID = "FASE2_ACEPTACION";
  process.env.APP_ORIGIN = "http://localhost:5173";
  process.env.BLOBS_STORE='hce-valle-andino-validacion';
  process.env.SESSION_SECRET =
    "pruebas-locales-exclusivas-rama-validacion-1469";
  return url.toString();
}
