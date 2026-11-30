import "dotenv/config";
import { readFile, writeFile } from "node:fs/promises";
import { randomBytes, createHash, randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import { resolve, run } from "./db.js";
const privateDir = resolve("../.hce-private");
const source = JSON.parse(
  await readFile(privateDir + "/alumnos_25MGHAM001.json", "utf8"),
);
const planFile = privateDir + "/credenciales_25MGHAM001.json";
let saved: Record<string, string> = {};
try {
  saved = JSON.parse(await readFile(planFile, "utf8"));
} catch (e) {
  if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
}
const students = source.alumnos as {
  codigo: string;
  nombre: string;
  correo2: string;
  correo_ingreso?: string;
  origen_correo?: string;
  fila: number;
}[];
const users = [
  {
    usuario_id: "SUP01",
    nombre: source.superadministrador.nombre,
    correo: source.superadministrador.correo,
    codigo: null,
    rol: "SUPERADMINISTRADOR",
  },
  ...students.map((s) => ({
    usuario_id:
      "ALU" +
      createHash("sha256")
        .update("25MGHAM001:" + s.codigo)
        .digest("hex")
        .slice(0, 10)
        .toUpperCase(),
    nombre: s.nombre,
    correo: s.correo_ingreso || s.correo2 || null,
    codigo: s.codigo,
    rol: "ESTUDIANTE",
  })),
];
for (const u of users) {
  if (u.correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(u.correo))
    throw new Error("Correo 2 no válido en el padrón");
  saved[u.usuario_id] ||= randomBytes(18).toString("base64url");
}
await writeFile(planFile, JSON.stringify(saved, null, 2), { mode: 0o600 });
await run(async (c) => {
  await c.query("BEGIN");
  try {
    for (const u of users) {
      const login = u.correo || u.usuario_id;
      const existing = (
        await c.query(
          "SELECT usuario_id,login,rol_app,correo FROM hce_app.cuenta WHERE usuario_id=$1",
          [u.usuario_id],
        )
      ).rows[0];
      if (existing) {
        if (existing.rol_app !== u.rol)
          throw new Error("Existe una cuenta con rol incompatible");
        if (existing.correo === null && u.correo)
          await c.query(
            "UPDATE hce_app.cuenta SET login=$2,correo=$2,activa=true WHERE usuario_id=$1",
            [u.usuario_id, u.correo],
          );
        else if (existing.login.toLowerCase() !== login.toLowerCase())
          throw new Error(
            "El correo existente no coincide; no se sobrescribió la cuenta",
          );
        continue;
      }
      await c.query(
        `INSERT INTO hce_app.cuenta(usuario_id,login,password_hash,nombre_mostrado,rol_app,activa,debe_cambiar_clave,dataset_id,correo,codigo_alumno)
   VALUES($1,$2,$3,$4,$5,$6,true,'COHORTE_25MGHAM001',$7,$8)`,
        [
          u.usuario_id,
          login,
          await bcrypt.hash(saved[u.usuario_id], 12),
          u.nombre,
          u.rol,
          !!u.correo,
          u.correo,
          u.codigo,
        ],
      );
      await c.query(
        `INSERT INTO hce_audit.evento(ocurrido_en,dataset_id,entorno,actor_id,rol,accion,recurso_tipo,recurso_id,resultado,motivo,request_id,regla)
   VALUES(now(),'COHORTE_25MGHAM001','SEGURO','SUP01','SUPERADMINISTRADOR','CREACION','CUENTA',$1,'EXITO','Alta desde padrón autorizado; CORREO 2',$2,'ADMIN:PADRON')`,
        [u.usuario_id, randomUUID()],
      );
    }
    await c.query("COMMIT");
  } catch (e) {
    await c.query("ROLLBACK");
    throw e;
  }
});
const escape = (v: unknown) =>
  String(v ?? "")
    .replaceAll("|", "\\|")
    .replaceAll("\n", " ");
const md = [
  "# Usuarios y claves iniciales · HCE Valle Andino",
  "",
  "Archivo privado para el docente y pruebas de Claude. No subir a GitHub ni publicar en Netlify.",
  "",
  "Sitio: https://hce-valle-andino.netlify.app",
  "Origen: PERFIL  25MGHAM001.xlsx · Hoja1 · CORREO 2; para el alumno sin CORREO 2 se usa CORREO 1 por autorización expresa del docente.",
  "Todas las claves activas deben cambiarse en el primer ingreso. Si una clave ya fue modificada, esta lista conserva únicamente su valor inicial.",
  "",
  "| Nombre | Código | Usuario de ingreso | Rol | Clave inicial | Estado |",
  "|---|---|---|---|---|---|",
  ...users.map(
    (u) =>
      "| " +
      [
        u.nombre,
        u.codigo || "—",
        u.correo || u.usuario_id,
        u.rol,
        saved[u.usuario_id],
        u.correo
          ? "Activa; cambio inicial obligatorio"
          : "Inactiva; falta CORREO 2",
      ]
        .map(escape)
        .join(" | ") +
      " |",
  ),
  "",
  "Se usa CORREO 2 para ocho alumnos y CORREO 1 para el alumno que no tiene CORREO 2, según autorización del docente.",
  "Las cuentas se preparan también en la rama de validación; allí las pruebas pueden cambiar las claves. Las contraseñas del sitio de destino no se restablecen al repetir este script.",
  "",
].join("\n");
await writeFile(privateDir + "/Usuarios_y_claves_HCE_Valle_Andino.md", md, {
  mode: 0o600,
});
console.log(
  "Padrón procesado:",
  students.length,
  "alumnos;",
  users.filter((u) => u.correo).length,
  "cuentas activas incluido el superadministrador;",
  users.filter((u) => !u.correo).length,
  "pendientes de correo. Markdown privado actualizado.",
);
