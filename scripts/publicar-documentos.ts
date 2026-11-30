import "dotenv/config";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { localBlobs } from "./netlify-access.js";
import { resolve, run } from "./db.js";
import { documentsStore } from "../server/storage.js";
if (process.env.DB_TARGET === "validacion")
  process.env.BLOBS_STORE = "hce-valle-andino-validacion";
await localBlobs();
await run(async (c) => {
  const { rows } = await c.query(
    "SELECT blob_key,nombre_archivo,sha256 FROM hce_app.documento WHERE dataset_id='DEMO_SEMILLA' ORDER BY documento_id",
  );
  const store = documentsStore();
  for (const d of rows) {
    const bytes = await readFile(
      resolve("artifacts/documentos", d.nombre_archivo),
    );
    if (createHash("sha256").update(bytes).digest("hex") !== d.sha256)
      throw new Error("Hash del documento local no conforme");
    await store.set(d.blob_key, new Uint8Array(bytes).buffer, {
      metadata: { sha256: d.sha256, tipo: "application/pdf" },
    });
    const remote = await store.get(d.blob_key, { type: "arrayBuffer" });
    if (
      !remote ||
      createHash("sha256").update(new Uint8Array(remote)).digest("hex") !==
        d.sha256
    )
      throw new Error("Hash remoto no conforme");
  }
  console.log(
    "Documentos publicados y verificados:",
    rows.length,
    "almacén:",
    process.env.BLOBS_STORE || "hce-valle-andino-documentos",
  );
});
