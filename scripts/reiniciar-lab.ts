import { labConfig, netlify } from "./lab-infra.js";
import { sanitizeLab } from "./lab-datos.js";
import { writeFile, mkdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import pg from "pg";
import { resolve } from "./db.js";
import { waitForLabReady } from "./lab-reset-state.js";
const cfg = await labConfig();
const confirmed = process.argv.includes("--confirmar-lab");
if (
  !confirmed ||
  cfg.branchId !== "br-aged-tree-bevoxryo" ||
  cfg.parentId !== "br-bold-boat-berx80bn" ||
  cfg.siteId !== "27a717a5-c3f7-4e7f-b5ba-d433ad81abaf"
)
  throw new Error(
    "Indique --confirmar-lab: solo reemplaza la rama lab identificada en la configuración privada.",
  );
async function enabled(value: boolean) {
  await netlify(
    "accounts/6933be15c7d983a0a2ae89a5/env/LAB_ENABLED?site_id=" + cfg.siteId,
    "PUT",
    { key: "LAB_ENABLED", values: [{ value: String(value), context: "all" }] },
  );
}
async function deployAndVerify(open: boolean) {
  const build = await netlify("sites/" + cfg.siteId + "/builds", "POST", {});
  const id = build.deploy_id;
  if (!id) throw new Error("Falta identificador de despliegue");
  for (let attempt = 0; attempt < 90; attempt++) {
    const deployment = await netlify("deploys/" + id);
    if (deployment.state === "error")
      throw new Error("El despliegue de la puerta falló");
    if (deployment.state === "ready") {
      const response = await fetch(
        cfg.siteUrl + "/?verificacion=" + Date.now(),
        {
          headers: {
            authorization:
              "Basic " +
              Buffer.from(cfg.basicUser + ":" + cfg.basicPassword).toString(
                "base64",
              ),
          },
        },
      );
      if (response.status !== (open ? 200 : 401))
        throw new Error("No se confirmó el estado de la puerta");
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, 2000));
  }
  throw new Error("El despliegue no terminó; no se restaura la rama");
}
await enabled(false);
await deployAndVerify(false);
if (process.argv.includes("--pausar")) process.exit(0);
if (!process.argv.includes("--restaurado-por-conector")) {
  const key = process.env.NEON_API_KEY;
  if (!key)
    throw new Error(
      "Laboratorio pausado. Configure NEON_API_KEY o restaure lab mediante el conector Neon y use --restaurado-por-conector.",
    );
  const base = `https://console.neon.tech/api/v2/projects/${cfg.projectId}/branches/`;
  const headers = {
    Authorization: "Bearer " + key,
    "Content-Type": "application/json",
  };
  const check = await fetch(base + cfg.branchId, { headers });
  if (!check.ok) throw new Error("No se pudo comprobar la rama");
  const { branch } = await check.json();
  if (
    branch.name !== "lab" ||
    branch.parent_id !== cfg.parentId ||
    branch.default ||
    branch.protected
  )
    throw new Error("La rama no es el laboratorio autorizado");
  const reset = await fetch(base + cfg.branchId + "/restore", {
    method: "POST",
    headers,
    body: JSON.stringify({ source_branch_id: cfg.parentId }),
  });
  if (!reset.ok) throw new Error("No se pudo restaurar lab; permanece pausado");
  await waitForLabReady(async () => {
    const response = await fetch(base + cfg.branchId, { headers });
    if (!response.ok)
      throw new Error(
        "No se pudo confirmar el estado de Neon; lab permanece pausado",
      );
    return (await response.json()).branch;
  });
}
// Se compara el histórico completo antes de aplicar la capa de privacidad del laboratorio.
const main = new pg.Client({
  connectionString: process.env.MIGRATION_DATABASE_URL,
});
const lab = new pg.Client({ connectionString: cfg.ownerUrl });
await Promise.all([main.connect(), lab.connect()]);
try {
  const tables = [
    "pacientes",
    "atenciones",
    "accesos",
    "autorizaciones",
    "resultados",
  ];
  const evidence = [];
  for (const table of tables) {
    const sql = `SELECT count(*)::int AS n,md5(string_agg(row_to_json(t)::text,'' ORDER BY row_to_json(t)::text)) AS hash FROM ipress_sim.${table} t`;
    const [a, b] = await Promise.all([main.query(sql), lab.query(sql)]);
    if (JSON.stringify(a.rows) !== JSON.stringify(b.rows))
      throw new Error("La copia no coincide con main: " + table);
    evidence.push({ tabla: table, ...a.rows[0] });
  }
  const schemaSql =
    "SELECT table_schema,table_name,column_name,data_type,is_nullable FROM information_schema.columns WHERE table_schema IN ('ipress_sim','hce_app','hce_audit') ORDER BY table_schema,table_name,ordinal_position";
  const [a, b] = await Promise.all([
    main.query(schemaSql),
    lab.query(schemaSql),
  ]);
  if (JSON.stringify(a.rows) !== JSON.stringify(b.rows))
    throw new Error("Diferencia de esquemas respecto de main");
  await mkdir(resolve("artifacts"), { recursive: true });
  await writeFile(
    resolve("artifacts/reinicio-lab.json"),
    JSON.stringify(
      {
        fecha: new Date().toISOString(),
        branch: cfg.branchId,
        parent: cfg.parentId,
        historico: evidence,
        esquema_sha256: createHash("sha256")
          .update(JSON.stringify(a.rows))
          .digest("hex"),
      },
      null,
      2,
    ),
  );
} finally {
  await Promise.all([main.end(), lab.end()]);
}
await sanitizeLab();
await enabled(true);
await deployAndVerify(true);
console.log(
  "Reinicio comprobado; capa docente y privacidad aplicadas. Las claves nuevas están fuera de Git.",
);
