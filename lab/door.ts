// Compartido por la Edge Function y la API del laboratorio.
const cookieName = "__Host-hce_lab";
const lifetime = 4 * 60 * 60;
const encode = (value: string) => new TextEncoder().encode(value);
type Env = (key: string) => string | undefined;

export function doorKeys(env: Env) {
  const user = env("LAB_BASIC_USER"),
    password = env("LAB_BASIC_PASSWORD");
  return env("LAB_ENABLED") === "true" && user && password
    ? { user, password }
    : null;
}

type Keys = NonNullable<ReturnType<typeof doorKeys>>;

async function signingKey(keys: Keys) {
  return crypto.subtle.importKey(
    "raw",
    encode(keys.password),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

export async function matchesDoor(keys: Keys, user: string, password: string) {
  const key = await signingKey(keys);
  const expected = await crypto.subtle.sign(
    "HMAC",
    key,
    encode(JSON.stringify([keys.user, keys.password])),
  );
  return crypto.subtle.verify(
    "HMAC",
    key,
    expected,
    encode(JSON.stringify([user, password])),
  );
}

export async function doorCookie(keys: Keys) {
  const expires = Math.floor(Date.now() / 1000) + lifetime;
  const signature = new Uint8Array(
    await crypto.subtle.sign(
      "HMAC",
      await signingKey(keys),
      encode(`hce-lab:${keys.user}:${expires}`),
    ),
  );
  const hex = Array.from(signature, (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
  return `${cookieName}=${expires}.${hex}; Path=/; Max-Age=${lifetime}; Secure; HttpOnly; SameSite=Strict`;
}

export async function validDoor(request: Request, keys: Keys) {
  const token = request.headers
    .get("cookie")
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(cookieName + "="))
    ?.slice(cookieName.length + 1);
  const match = token?.match(/^(\d{10})\.([a-f0-9]{64})$/);
  if (match && Number(match[1]) > Math.floor(Date.now() / 1000)) {
    const signature = Uint8Array.from(match[2].match(/../g)!, (pair) =>
      Number.parseInt(pair, 16),
    );
    if (
      await crypto.subtle.verify(
        "HMAC",
        await signingKey(keys),
        signature,
        encode(`hce-lab:${keys.user}:${match[1]}`),
      )
    )
      return true;
  }

  // Los clientes docentes existentes pueden enviar Basic explícitamente.
  const basic = request.headers.get("authorization");
  if (!basic?.startsWith("Basic ")) return false;
  let credentials: string;
  try {
    credentials = new TextDecoder().decode(
      Uint8Array.from(atob(basic.slice(6)), (char) => char.charCodeAt(0)),
    );
  } catch {
    return false;
  }
  const separator = credentials.indexOf(":");
  return (
    separator >= 0 &&
    matchesDoor(
      keys,
      credentials.slice(0, separator),
      credentials.slice(separator + 1),
    )
  );
}
