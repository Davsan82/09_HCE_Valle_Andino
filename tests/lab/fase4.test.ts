import { beforeAll, afterAll, describe, it, expect } from "vitest";
import pg from "pg";
import { readFile, readdir } from "node:fs/promises";
import { labConfig } from "../../scripts/lab-infra.js";
import { configureValidation, credentials } from "../../scripts/test-env.js";
import { prepareBuild } from "../../scripts/build.js";
import { resolve } from "../../scripts/db.js";
import edge from "../../lab/edge.js";
import { spawnSync } from "node:child_process";
import { handler as secure } from "../../server/handler.js";
let laboratory: typeof secure,
  cfg: Awaited<ReturnType<typeof labConfig>>,
  keys: Record<string, string>,
  safeKeys: Record<string, string>,
  db: pg.Client;
const origin = "http://localhost:5173";
function setup(lab: boolean) {
  if (lab) {
    const u = new URL(cfg.ownerUrl);
    u.username = "hce_app";
    u.password = cfg.appPassword;
    process.env.DATABASE_URL = u.toString();
    process.env.SESSION_SECRET = cfg.sessionSecret;
    process.env.SITE_ID = cfg.siteId;
    process.env.DATASET_ID = "LAB_SEGURIDAD";
    process.env.APP_ORIGIN = origin;
    process.env.LAB_ENABLED = "true";
    process.env.LAB_BASIC_USER = cfg.basicUser;
    process.env.LAB_BASIC_PASSWORD = cfg.basicPassword;
  } else {
    configureValidation();
    delete process.env.SITE_ID;
  }
}
async function call(lab: boolean, path: string, cookie = "", body?: unknown) {
  setup(lab);
  return (lab ? laboratory : secure)(
    new Request(origin + path, {
      method: body === undefined ? "GET" : "POST",
      headers: {
        Origin: origin,
        "Content-Type": "application/json",
        "x-local-client-ip": "127.0.0.1",
        "x-nf-client-connection-ip": "127.0.0.1",
        cookie,
        ...(lab
          ? {
              authorization:
                "Basic " +
                Buffer.from(cfg.basicUser + ":" + cfg.basicPassword).toString(
                  "base64",
                ),
            }
          : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    }),
  );
}
async function login(lab: boolean, id = "U027") {
  const r = await call(lab, "/api/auth/ingreso", "", {
    login: id,
    password: (lab ? keys : safeKeys)[id],
  });
  expect(r.status).toBe(200);
  return r.headers.get("set-cookie")!.split(";")[0];
}
beforeAll(async () => {
  cfg = await labConfig();
  keys = JSON.parse(
    await readFile(resolve("../.hce-private/lab-cuentas.json"), "utf8"),
  );
  safeKeys = await credentials();
  process.env.LAB_DATABASE_HOST = new URL(cfg.ownerUrl).hostname;
  process.env.LAB_SITE_ID = cfg.siteId;
  process.env.LAB_ESCENARIOS = "L01,L02,L03,L04,L05,L06,L07";
  await prepareBuild("laboratorio");
  laboratory = (await import("../../.generated/server/handler.js")).handler;
  db = new pg.Client({ connectionString: cfg.ownerUrl });
  await db.connect();
});
afterAll(async () => {
  await db.end();
  setup(false);
  await (await import("../../server/database.js")).database().end();
  setup(true);
  await (await import("../../.generated/server/database.js")).database().end();
});
describe("Fase 4 · controles pareados", () => {
  for (const lab of [true, false]) {
    const mode = lab ? "laboratorio" : "seguro";
    it("L01 · " + mode, async () => {
      setup(lab);
      const module = lab
        ? await import("../../.generated/server/security.js")
        : await import("../../server/security.js");
      expect(module.passwordAllowed("1234")).toBe(lab);
      expect(module.passwordAllowed("password123456789")).toBe(lab);
      const cookie = await login(lab, "U056");
      const previous = lab
        ? (
            await db.query(
              "SELECT password_hash FROM hce_app.cuenta WHERE usuario_id='U056'",
            )
          ).rows[0].password_hash
        : null;
      try {
        const response = await call(lab, "/api/auth/clave", cookie, {
          actual: (lab ? keys : safeKeys).U056,
          nueva: "1234",
        });
        expect(response.status).toBe(lab ? 200 : 400);
        const connection = lab
          ? db
          : new pg.Client({
              connectionString: process.env.VALIDATION_DATABASE_URL,
            });
        if (!lab) await connection.connect();
        try {
          const event = (
            await connection.query(
              "SELECT resultado FROM hce_audit.evento WHERE actor_id='U056' AND accion='CAMBIO_CLAVE' ORDER BY ocurrido_en DESC LIMIT 1",
            )
          ).rows[0];
          expect(event.resultado).toBe(lab ? "EXITO" : "DENEGADO");
        } finally {
          if (!lab) await connection.end();
        }
      } finally {
        if (lab)
          await db.query(
            "UPDATE hce_app.cuenta SET password_hash=$1 WHERE usuario_id='U056'",
            [previous],
          );
      }
    });
    it("L02 · " + mode, async () => {
      const cookie = await login(lab);
      const probe = JSON.parse(
        await readFile(resolve("../.hce-private/lab-probe.json"), "utf8"),
      ).search;
      const r = await call(
        lab,
        "/api/pacientes?q=" + encodeURIComponent(probe),
        cookie,
      );
      expect(r.status).toBe(lab ? 200 : 400);
      if (lab) expect((await r.json()).pacientes.length).toBe(20);
    });
    it("L03 · " + mode, async () => {
      const cookie = await login(lab, "U051");
      expect((await call(lab, "/api/atenciones/A0015667", cookie)).status).toBe(
        lab ? 200 : 403,
      );
    });
    it("L04 · " + mode, async () => {
      const cookie = await login(lab);
      const value = decodeURIComponent(cookie.slice(11));
      expect(value.includes("U027")).toBe(lab);
      if (!lab) expect(value).toMatch(/^[a-f0-9]{64}$/);
    });
    it("L05 · " + mode, async () => {
      const directory = resolve(lab ? "dist-lab/assets" : "dist/assets");
      const files = await readdir(directory);
      const js = (
        await Promise.all(
          files
            .filter((f) => f.endsWith(".js"))
            .map((f) => readFile(directory + "/" + f, "utf8")),
        )
      ).join("");
      expect(js.includes("DEMO_INEXISTENTE")).toBe(lab);
      expect(
        (
          await db.query(
            "SELECT count(*)::int AS n FROM hce_app.cuenta WHERE usuario_id=$1",
            ["DEMO_INEXISTENTE"],
          )
        ).rows[0].n,
      ).toBe(0);
    });
    it("L06 · " + mode, async () => {
      const r = await call(lab, "/api/auth/ingreso", "", {
        login: "U060",
        password: (lab ? keys : safeKeys).U060,
      });
      expect(r.status).toBe(lab ? 200 : 401);
      if (lab)
        expect(
          (
            await call(
              true,
              "/api/auth/sesion",
              r.headers.get("set-cookie")!.split(";")[0],
            )
          ).status,
        ).toBe(200);
    });
    it("L07 · " + mode, async () => {
      const connection = lab
        ? db
        : new pg.Client({
            connectionString: process.env.VALIDATION_DATABASE_URL,
          });
      if (!lab) await connection.connect();
      try {
        const before = (await connection.query("SELECT now() AS stamp")).rows[0]
          .stamp;
        const cookie = await login(lab);
        const r = await call(lab, "/api/laboratorio", cookie);
        expect(r.status).toBe(200);
        const events = (
          await connection.query(
            "SELECT accion,origen_ip,sesion_ref FROM hce_audit.evento WHERE actor_id='U027' AND ocurrido_en >= $1 ORDER BY ocurrido_en",
            [before],
          )
        ).rows;
        const loginEvent = events.find((e) => e.accion === "LOGIN");
        expect(!!loginEvent.origen_ip).toBe(!lab);
        expect(!!loginEvent.sesion_ref).toBe(!lab);
        const reads = (
          await connection.query(
            "SELECT count(*)::int AS n FROM hce_audit.evento WHERE actor_id='U027' AND ocurrido_en >= $1 AND accion='LECTURA' AND recurso_tipo='RESULTADO'",
            [before],
          )
        ).rows[0].n;
        expect(reads > 0).toBe(!lab);
      } finally {
        if (!lab) await connection.end();
      }
    });
  }
});
describe("Aislamiento", () => {
  it("el usuario SQL del curso no puede ingresar a lab", async () => {
    expect(
      (
        await db.query(
          "SELECT rolcanlogin FROM pg_roles WHERE rolname='auditor_lectura'",
        )
      ).rows[0].rolcanlogin,
    ).toBe(false);
  });
  it("rechaza conexiones del laboratorio al destino seguro", async () => {
    setup(false);
    const wrong = new URL(process.env.MIGRATION_DATABASE_URL!);
    wrong.username = "hce_app";
    process.env.DATABASE_URL = wrong.toString();
    process.env.SITE_ID = cfg.siteId;
    const result = spawnSync(
      process.execPath,
      [
        "--import",
        "tsx",
        "--input-type=module",
        "-e",
        "import {database} from './.generated/server/database.ts';try{database();process.exit(2)}catch(e){process.exit(e.message.includes('Laboratorio aislado')?0:3)}",
      ],
      { cwd: resolve(), env: process.env, encoding: "utf8" },
    );
    expect(result.status).toBe(0);
  });
  it("el rol no tiene DDL ni escritura en tablas del buscador", async () => {
    const r = (
      await db.query(
        "SELECT has_schema_privilege('hce_app','hce_app','CREATE') AS ddl,has_table_privilege('hce_app','ipress_sim.pacientes','UPDATE') AS historico,has_table_privilege('hce_app','hce_app.paciente_perfil','UPDATE') AS perfil",
      )
    ).rows[0];
    expect(r).toEqual({ ddl: false, historico: false, perfil: false });
  });
  it("excluye correos e identidades reales y usa claves propias", async () => {
    expect(
      (
        await db.query(
          "SELECT count(*)::int AS n FROM hce_app.cuenta WHERE correo IS NOT NULL OR (dataset_id<>'DEMO_SEMILLA' AND activa)",
        )
      ).rows[0].n,
    ).toBe(0);
    expect(keys.U027).not.toBe(safeKeys.U027);
  });
  for (const route of [
    "/",
    "/assets/prueba.js",
    "/api/auth/ingreso",
    "/.netlify/functions/auth",
  ])
    it("autenticación básica: " + route, async () => {
      (globalThis as any).Netlify = {
        env: {
          get: (key: string) =>
            (
              ({
                LAB_BASIC_USER: "docente",
                LAB_BASIC_PASSWORD: "prueba",
                LAB_ENABLED: "true",
              }) as Record<string, string>
            )[key],
        },
      };
      const r = await edge(new Request("https://lab.example" + route), {
        next: async () => new Response("no debe llegar"),
      });
      expect(r.status).toBe(401);
      expect(r.headers.get("x-robots-tag")).toContain("noindex");
    });
  it("credenciales correctas permiten al docente y el apagado lo bloquea", async () => {
    const req = new Request("https://lab.example/", {
      headers: { authorization: "Basic " + btoa("docente:prueba") },
    });
    expect(
      (await edge(req, { next: async () => new Response("docente") })).status,
    ).toBe(200);
    (globalThis as any).Netlify.env.get = (key: string) =>
      (
        ({
          LAB_BASIC_USER: "docente",
          LAB_BASIC_PASSWORD: "prueba",
          LAB_ENABLED: "false",
        }) as Record<string, string>
      )[key];
    expect(
      (await edge(req, { next: async () => new Response("docente") })).status,
    ).toBe(401);
  });
});
