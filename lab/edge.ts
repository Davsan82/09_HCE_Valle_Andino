// La puerta docente protege HTML, archivos estáticos y Functions, incluso rutas directas.
export default async function (
  request: Request,
  context: { next: () => Promise<Response> },
) {
  const env = (
    globalThis as unknown as {
      Netlify: { env: { get: (key: string) => string | undefined } };
    }
  ).Netlify.env;
  const user = env.get("LAB_BASIC_USER"),
    pass = env.get("LAB_BASIC_PASSWORD");
  const authorization = request.headers.get("authorization") || "";
  let valid = false;
  if (user && pass && authorization.startsWith("Basic ")) {
    try {
      valid = atob(authorization.slice(6)) === user + ":" + pass;
    } catch {
      /* cabecera malformada */
    }
  }
  const response =
    valid && env.get("LAB_ENABLED") === "true"
      ? await context.next()
      : new Response("Acceso exclusivo del docente", {
          status: 401,
          headers: {
            "WWW-Authenticate":
              'Basic realm="Laboratorio docente", charset="UTF-8"',
          },
        });
  const headers = new Headers(response.headers);
  headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  headers.set("Cache-Control", "no-store");
  return new Response(response.body, { status: response.status, headers });
}
