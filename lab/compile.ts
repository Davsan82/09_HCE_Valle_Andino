import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
// Este módulo es una herramienta de compilación; nunca se importa desde la aplicación segura.
export async function patchLaboratory(target: string) {
  const scenarios = (process.env.LAB_ESCENARIOS || "")
    .split(",")
    .filter(Boolean);
  if (scenarios.some((x) => !/^L0[1-7]$/.test(x)))
    throw new Error("Escenario no válido");
  if (process.env.NETLIFY === "true" && scenarios.length)
    throw new Error("El despliegue alojado requiere cero escenarios");
  const enabled = (id: string) => scenarios.includes(id);
  async function edit(name: string, from: string, to: string) {
    const file = path.join(target, "server", name + ".ts");
    const text = await readFile(file, "utf8");
    if (!text.includes(from))
      throw new Error("Cambió el punto de integración: " + name);
    await writeFile(file, text.replace(from, to));
  }
  const hostname = process.env.LAB_DATABASE_HOST;
  const site = process.env.LAB_SITE_ID;
  if (!hostname || !site || /shiny-salad|silent-bread/.test(hostname))
    throw new Error("Falta destino exclusivo del laboratorio");
  await edit(
    "handler",
    "export async function handler(req: Request) {",
    `import { doorKeys, validDoor } from "./door.js";
export async function handler(req: Request) {
 const keys = doorKeys((key) => process.env[key]);
 if (!keys || !(await validDoor(req, keys))) return Response.json({error:'Acceso exclusivo del docente'},{status:401,headers:{'X-Robots-Tag':'noindex, nofollow','Cache-Control':'no-store'}});`,
  );
  const doorSource = await readFile(
    new URL("./door.ts", import.meta.url),
    "utf8",
  );
  await writeFile(path.join(target, "server", "door.ts"), doorSource);
  await edit(
    "database",
    "const url = process.env.DATABASE_URL;",
    `const url = process.env.DATABASE_URL;
    if (!url || new URL(url).hostname.replace('-pooler','')!==${JSON.stringify(hostname.replace("-pooler", ""))} || process.env.SITE_ID!==${JSON.stringify(site)}) throw new Error('Laboratorio aislado: destino no autorizado');`,
  );
  await edit(
    "security",
    "VALUES(now(),$1,'SEGURO'",
    "VALUES(now(),$1,'LABORATORIO'",
  );
  if (enabled("L01"))
    await edit(
      "security",
      "export function passwordAllowed(value: string) {",
      "export function passwordAllowed(value: string) {\n // LAB: L01\n if(value.length>=1 && value.length<=128) return true;",
    );
  if (enabled("L03"))
    await edit(
      "security",
      "const url = new URL(req.url);",
      "// LAB: L03\n  if(kind === 'ATENCION') return;\n  const url = new URL(req.url);",
    );
  if (enabled("L04")) {
    await edit(
      "auth",
      "cookie: sessionCookie(token),",
      `// LAB: L04
        cookie: sessionCookie(token) + '; hce_context=' + encodeURIComponent(JSON.stringify({usuario:a.usuario_id,rol:a.rol_app,nombre:a.nombre_mostrado})),`,
    );
    // Un único cookie contiene un identificador opaco y el contexto legible. El servidor valida el identificador, no el rol del cliente.
    await edit(
      "auth",
      "sessionCookie(token) + '; hce_context=' + encodeURIComponent",
      "sessionCookie(token + '.' + encodeURIComponent",
    );
    await edit(
      "auth",
      "nombre:a.nombre_mostrado})),",
      "nombre:a.nombre_mostrado}))),",
    );
    await edit(
      "security",
      '?.slice(11) || ""',
      '?.slice(11).split(".")[0] || ""',
    );
  }
  if (enabled("L06")) {
    await edit(
      "auth",
      "const ceased = a && (!a.activa || a.cesada);",
      "// LAB: L06\n      const ceased = a && !a.activa && !a.fecha_baja;",
    );
    await edit(
      "security",
      "AND c.activa AND (c.fecha_baja IS NULL OR c.fecha_baja>=(now() AT TIME ZONE 'America/Lima')::date)",
      "-- LAB: L06\n AND (c.activa OR c.fecha_baja IS NOT NULL)",
    );
  }
  if (enabled("L07")) {
    await edit(
      "security",
      "const candidate = process.env.SITE_ID",
      "// LAB: L07\n  if(data.accion==='LECTURA' && data.recurso_tipo==='RESULTADO') return;\n  const candidate = process.env.SITE_ID",
    );
    await edit(
      "security",
      "data.sesion_ref ||",
      "data.accion==='LOGIN' ? null : data.sesion_ref ||",
    );
    await edit(
      "security",
      "      ip,",
      "      data.accion==='LOGIN' ? null : ip,",
    );
  }
  if (enabled("L02")) {
    await edit("clinical", "search.length < 3 ||", "search.length < 1 ||");
    await edit("clinical", "!/^[\\p{L}\\p{N} ._-]+$/u.test(search)", "false");
    const start =
      '    const { rows } = await c.query(\n      patientSQL +\n        ` WHERE p.paciente_id ILIKE $1 OR f.nombre_mostrado ILIKE $1 ORDER BY p.paciente_id LIMIT 21 OFFSET $2`,\n      ["%" + search + "%", (page - 1) * 20],\n    );';
    await edit(
      "clinical",
      start,
      `    // LAB: L02. Transacción de solo lectura, tiempo y volumen acotados.
    let rows;
    await c.query('BEGIN READ ONLY');
    try {
      await c.query("SET LOCAL statement_timeout='1500ms'");
      const result=await c.query({text:patientSQL + " WHERE p.paciente_id ILIKE '%" + search + "%' OR f.nombre_mostrado ILIKE '%" + search + "%' ORDER BY p.paciente_id LIMIT 21",queryMode:'extended'} as pg.QueryConfig & {queryMode:string});
      rows=result.rows;
    } finally { await c.query('ROLLBACK'); }
    await audit(c,req,a,{accion:'LECTURA',recurso_tipo:'PACIENTE',recurso_id:'BUSQUEDA',motivo:'Resultados: '+rows.length});`,
    );
  }
  // El laboratorio no tiene acceso a Blobs ni a servicios documentales externos.
  await edit(
    "handler",
    '    if (path === "/api/bitacora/exportaciones"',
    `    if(path.startsWith('/api/documentos')) throw new HttpError(403,'Documentos no disponibles en laboratorio.');
    if (path === "/api/bitacora/exportaciones"`,
  );
  await mkdir(path.join(target, "edge"), { recursive: true });
  await writeFile(path.join(target, "edge", "door.ts"), doorSource);
  await writeFile(
    path.join(target, "edge", "lab-access.ts"),
    (await readFile(new URL("./edge.ts", import.meta.url), "utf8")).replace(
      "./door.js",
      "./door.ts",
    ),
  );
  await writeFile(
    path.join(target, "manifest.json"),
    JSON.stringify({ mode: "laboratorio", scenarios }),
  );
  await (
    await import("node:fs/promises")
  ).cp(new URL("../web/", import.meta.url), path.join(target, "web"), {
    recursive: true,
  });
  const html = path.join(target, "web/index.html");
  await writeFile(
    html,
    (await readFile(html, "utf8")).replace(
      "<body>",
      '<body><div class="lab-banner">Entorno de laboratorio · controles desactivados para enseñanza</div>',
    ),
  );
  const main = path.join(target, "web/src/main.tsx");
  let frontend = (await readFile(main, "utf8")).replaceAll(
    "Entorno seguro",
    "Entorno de laboratorio",
  );
  if (enabled("L01")) {
    // LAB: L01 · la pantalla docente permite observar el mismo contraste que la API.
    frontend = frontend
      .replace("minLength={15}", "minLength={1}")
      .replace(
        "Elija una frase de 15 a 128 caracteres. No use una contraseña común.",
        "Laboratorio: política de longitud mínima desactivada. Máximo 128 caracteres.",
      );
  }
  await writeFile(main, "import './lab.css';\n" + frontend);
  await writeFile(
    path.join(target, "web/src/lab.css"),
    ".lab-banner{position:sticky;top:0;z-index:9999;background:#a00000;color:white;padding:14px;text-align:center;font-weight:700}",
  );
}
