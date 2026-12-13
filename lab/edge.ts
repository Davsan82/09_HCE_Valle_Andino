import { doorCookie, doorKeys, matchesDoor, validDoor } from "./door.js";

const accessPath = "/__acceso-docente";

function page(paused: boolean, invalid = false) {
  const content = paused
    ? "<p>El laboratorio está pausado.</p>"
    : `<p>Usa las credenciales de la puerta del laboratorio. Después podrás ingresar a la HCE con tu cuenta de práctica.</p>
    ${invalid ? '<p role="alert">Los datos de acceso no coinciden. Vuelve a intentarlo.</p>' : ""}
    <form method="post" action="${accessPath}">
      <label for="usuario">Usuario de la puerta</label>
      <input id="usuario" name="usuario" autocomplete="username" required maxlength="128">
      <label for="clave">Contraseña de la puerta</label>
      <input id="clave" name="clave" type="password" autocomplete="current-password" required maxlength="128">
      <button>Continuar a la HCE</button>
    </form>`;
  return new Response(
    `<!doctype html><html lang="es"><meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Acceso docente | HCE Valle Andino</title>
    <style>
      *{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:1rem;background:#eaf1f5;color:#123449;font:1rem/1.5 system-ui,sans-serif}
      main{width:min(100%,29rem);padding:clamp(1.25rem,6vw,2.5rem);background:#fff;border-radius:1rem;border-top:.4rem solid #0b766b;box-shadow:0 .6rem 2rem #1234491a}
      h1{font-size:1.7rem;line-height:1.2;margin:.4rem 0}.marca{font-weight:700;color:#07665d;margin:0}p{margin:1rem 0}
      form{display:grid;gap:.55rem}label{font-weight:600}input,button{font:inherit;border-radius:.5rem;padding:.7rem .8rem}
      input{width:100%;border:1px solid #6a8493}button{margin-top:.6rem;border:0;background:#09685e;color:#fff;font-weight:700;cursor:pointer}
      :focus-visible{outline:3px solid #287fc1;outline-offset:2px}[role=alert]{color:#a2182b}
    </style>
    <main><p class="marca">HCE Valle Andino</p><h1>Acceso al laboratorio docente</h1>${content}</main></html>`,
    {
      status: 401,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Referrer-Policy": "same-origin",
        "Content-Security-Policy":
          "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
      },
    },
  );
}

export default async function (
  request: Request,
  context: { next: () => Promise<Response> },
) {
  const env = (
    globalThis as unknown as {
      Netlify: { env: { get: (key: string) => string | undefined } };
    }
  ).Netlify.env;
  const keys = doorKeys((key) => env.get(key));
  const url = new URL(request.url);
  let response: Response;

  if (url.pathname === accessPath && request.method === "POST") {
    if (!keys) response = page(true);
    else if (
      (request.headers.get("origin") !== url.origin &&
        request.headers.get("sec-fetch-site") !== "same-origin") ||
      !request.headers
        .get("content-type")
        ?.startsWith("application/x-www-form-urlencoded") ||
      Number(request.headers.get("content-length")) > 2048
    ) {
      response = new Response("Solicitud no válida", { status: 400 });
    } else {
      const form = new URLSearchParams(await request.text());
      const user = form.get("usuario") ?? "";
      const password = form.get("clave") ?? "";
      response =
        user.length <= 128 &&
        password.length <= 128 &&
        (await matchesDoor(keys, user.trim(), password))
          ? new Response(null, {
              status: 303,
              headers: { Location: "/", "Set-Cookie": await doorCookie(keys) },
            })
          : page(false, true);
    }
  } else if (keys && (await validDoor(request, keys))) {
    response = await context.next();
  } else if (
    request.method === "GET" &&
    (url.pathname === "/" ||
      request.headers.get("accept")?.includes("text/html"))
  ) {
    response = page(!keys);
  } else {
    response = Response.json(
      { error: "Acceso exclusivo del docente" },
      { status: 401 },
    );
  }

  const headers = new Headers(response.headers);
  headers.delete("WWW-Authenticate");
  headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  headers.set("Cache-Control", "no-store");
  headers.set("X-Content-Type-Options", "nosniff");
  return new Response(response.body, { status: response.status, headers });
}
