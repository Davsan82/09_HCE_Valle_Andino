import { describe, it, expect } from "vitest";
import bcrypt from "bcryptjs";
import { hashPassword, verifyPassword } from "../server/passwords.js";
import { calendarDate, dateRange, pageNumber } from "../server/filters.js";
import { waitForLabReady } from "../scripts/lab-reset-state.js";
describe("Revisión integral · límites y credenciales", () => {
  it("espera el reinicio de Neon y rechaza un cambio de destino o un plazo vencido", async () => {
    const branch = {
      id: "br-aged-tree-bevoxryo",
      name: "lab",
      parent_id: "br-bold-boat-berx80bn",
      current_state: "resetting",
    };
    let calls = 0;
    await waitForLabReady(
      async () => ({
        ...branch,
        current_state: ++calls === 3 ? "ready" : "resetting",
      }),
      async () => {},
      4,
    );
    expect(calls).toBe(3);
    await expect(
      waitForLabReady(
        async () => ({ ...branch, id: "main", current_state: "ready" }),
        async () => {},
        1,
      ),
    ).rejects.toThrow("autorizado");
    await expect(
      waitForLabReady(
        async () => branch,
        async () => {},
        2,
      ),
    ).rejects.toThrow("permanece pausado");
  });
  it("verifica todos los bytes de frases largas y multibyte", async () => {
    const first = "á".repeat(60) + " final A",
      second = "á".repeat(60) + " final B";
    const hash = await hashPassword(first);
    expect(await verifyPassword(first, hash)).toBe(true);
    expect(await verifyPassword(second, hash)).toBe(false);
  });
  it("conserva las claves heredadas y rechaza candidatos que bcrypt truncaría", async () => {
    const hash = await bcrypt.hash("Clave heredada válida 1469", 12);
    expect(await verifyPassword("Clave heredada válida 1469", hash)).toBe(true);
    expect(await verifyPassword("Clave incorrecta", hash)).toBe(false);
    expect(
      await verifyPassword(
        "x".repeat(73),
        await bcrypt.hash("x".repeat(72), 12),
      ),
    ).toBe(false);
  });
  it("valida días reales y años bisiestos", () => {
    expect(calendarDate("2024-02-29")).toBe("2024-02-29");
    for (const d of [
      "2025-02-29",
      "2024-02-30",
      "2026-13-01",
      "0000-01-01",
      "2026-11-31",
    ])
      expect(() => calendarDate(d)).toThrow();
  });
  it("rechaza intervalos invertidos antes de consultar PostgreSQL", () => {
    expect(() =>
      dateRange(new URLSearchParams("desde=2026-12-01&hasta=2026-11-30")),
    ).toThrow();
    expect(() =>
      dateRange(new URLSearchParams("desde=2024-02-29&hasta=2024-02-29")),
    ).not.toThrow();
  });
  it("mantiene páginas enteras y acotadas", () => {
    expect(pageNumber(null, 500)).toBe(1);
    expect(pageNumber("999", 500)).toBe(500);
    for (const p of ["0", "-1", "1.5", "NaN", "Infinity", "texto"])
      expect(() => pageNumber(p, 500)).toThrow();
  });
});
