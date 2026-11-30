import { describe, it, expect } from "vitest";
import {
  checkOrigin,
  HttpError,
  passwordAllowed,
  sessionCookie,
  sessionHash,
  tokenFrom,
} from "../server/security.js";
describe("Política de seguridad de fase 2", () => {
  it("exige frases largas y rechaza claves comunes", () => {
    expect(passwordAllowed("123456789012345")).toBe(false);
    expect(passwordAllowed("corta")).toBe(false);
    expect(passwordAllowed("Una frase larga para el curso 1469")).toBe(true);
    expect(passwordAllowed("x".repeat(129))).toBe(false);
  });
  it("guarda una referencia distinta del token y usa cookie protegida", () => {
    process.env.SESSION_SECRET =
      "solo-pruebas-unitarias-secreto-aleatorio-1469";
    const token = "b".repeat(64);
    expect(sessionHash(token)).toMatch(/^[a-f0-9]{64}$/);
    expect(sessionHash(token)).not.toBe(token);
    expect(sessionCookie(token)).toContain("HttpOnly; Secure; SameSite=Lax");
    expect(
      tokenFrom(
        new Request("https://example.org", {
          headers: { cookie: sessionCookie(token) },
        }),
      ),
    ).toBe(token);
  });
  it("rechaza escrituras de otro origen o sin JSON", () => {
    process.env.APP_ORIGIN = "https://example.org";
    expect(() =>
      checkOrigin(
        new Request("https://example.org/api/auth/ingreso", {
          method: "POST",
          headers: {
            origin: "https://otro.org",
            "Content-Type": "application/json",
          },
        }),
      ),
    ).toThrow(HttpError);
    expect(() =>
      checkOrigin(
        new Request("https://example.org/api/auth/ingreso", {
          method: "POST",
          headers: {
            origin: "https://example.org",
            "Content-Type": "text/plain",
          },
        }),
      ),
    ).toThrow(HttpError);
  });
});
