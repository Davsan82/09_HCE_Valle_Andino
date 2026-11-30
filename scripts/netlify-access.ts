import { readFile } from "node:fs/promises";
import path from "node:path";
export const siteID = "7fb632cc-51ff-4af2-819b-23e006957b3e";
export async function localNetlifyToken() {
  if (process.env.NETLIFY_AUTH_TOKEN) return process.env.NETLIFY_AUTH_TOKEN;
  const file =
    process.env.NETLIFY_CONFIG_FILE ||
    path.join(process.env.APPDATA || "", "netlify/Config/config.json");
  const config = JSON.parse(await readFile(file, "utf8"));
  const token = config.users?.[config.userId]?.auth?.token;
  if (!token) throw new Error("Falta autenticación local de Netlify");
  return token as string;
}
export async function localBlobs() {
  process.env.NETLIFY_BLOBS_SITE_ID = siteID;
  process.env.NETLIFY_BLOBS_TOKEN =
    process.env.NETLIFY_BLOBS_TOKEN || (await localNetlifyToken());
}
