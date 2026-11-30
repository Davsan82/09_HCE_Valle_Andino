import bcrypt from "bcryptjs";
import { createHash } from "node:crypto";
const prefix = "bcrypt-sha256-v1$";
// bcrypt solo procesa 72 bytes. La versión nueva procesa la frase completa
// mediante un digest de longitud fija, con sal bcrypt y coste 12.
const digest = (value: string) =>
  createHash("sha256")
    .update("hce-password-v1:" + value, "utf8")
    .digest("base64");
export async function hashPassword(value: string) {
  return prefix + (await bcrypt.hash(digest(value), 12));
}
export async function verifyPassword(value: string, stored: string) {
  if (stored.startsWith(prefix))
    return bcrypt.compare(digest(value), stored.slice(prefix.length));
  // Compatibilidad con las claves ya entregadas. No permite autenticar una
  // clave heredada truncada que exceda el límite del formato antiguo.
  if (bcrypt.truncates(value)) return false;
  return bcrypt.compare(value, stored);
}
