import { afterEach, describe, expect, it, vi } from "vitest";
import edge from "../lab/edge.js";
import { doorKeys, validDoor } from "../lab/door.js";

const origin = "https://lab.example.test";
const env: Record<string, string> = {
  LAB_ENABLED: "true",
  LAB_BASIC_USER: "docente",
  LAB_BASIC_PASSWORD: "clave larga solo para pruebas automatizadas",
};
const next = () => Promise.resolve(new Response("HCE"));
const useEnv = (values = env) =>
  vi.stubGlobal("Netlify", { env: { get: (key: string) => values[key] } });
const submit = (password: string, from = origin) =>
  new Request(origin + "/__acceso-docente", {
    method: "POST",
    headers: { Origin: from },
    body: new URLSearchParams({ usuario: "docente", clave: password }),
  });

afterEach(() => vi.unstubAllGlobals());

describe("Puerta web del laboratorio", () => {
  it("muestra el formulario sin desafío nativo ni acceso a la HCE", async () => {
    useEnv();
    const r = await edge(new Request(origin), { next });
    expect(r.status).toBe(401);
    expect(r.headers.has("WWW-Authenticate")).toBe(false);
    expect(await r.text()).toContain("Continuar a la HCE");
  });

  it("reconoce en Edge y API la misma cookie segura tras iniciar sesión", async () => {
    useEnv();
    const login = await edge(submit(env.LAB_BASIC_PASSWORD), { next });
    expect(login.status).toBe(303);
    expect(login.headers.get("location")).toBe("/");
    const setCookie = login.headers.get("set-cookie")!;
    expect(setCookie).toContain("Secure; HttpOnly; SameSite=Strict");
    const cookie = setCookie.split(";")[0];
    const request = new Request(origin + "/api/auth/sesion", {
      headers: { cookie },
    });
    expect((await edge(request, { next })).status).toBe(200);
    expect(
      await validDoor(
        request,
        doorKeys((key) => env[key])!,
      ),
    ).toBe(true);
    const forged = cookie.slice(0, -1) + (cookie.endsWith("0") ? "1" : "0");
    expect(
      (
        await edge(new Request(request.url, { headers: { cookie: forged } }), {
          next,
        })
      ).status,
    ).toBe(401);
  });

  it("rechaza la clave incorrecta, el origen ajeno y el acceso con la puerta pausada", async () => {
    useEnv();
    const invalid = await edge(submit("incorrecta"), { next });
    expect(invalid.status).toBe(401);
    expect(invalid.headers.has("set-cookie")).toBe(false);
    expect(
      (
        await edge(submit(env.LAB_BASIC_PASSWORD, "https://otro.example"), {
          next,
        })
      ).status,
    ).toBe(400);
    useEnv({ ...env, LAB_ENABLED: "false" });
    const closed = await edge(submit(env.LAB_BASIC_PASSWORD), { next });
    expect(closed.status).toBe(401);
    expect(await closed.text()).toContain("está pausado");
  });
});
