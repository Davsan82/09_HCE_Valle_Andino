import { describe, it, expect } from "vitest";
import { unzipSync, strFromU8 } from "fflate";
import { createHash } from "node:crypto";
import { csvCell, exportArchive } from "../server/export.js";
import { documentSignature, validSignature } from "../server/operations.js";
describe("Fase 3 · integridad y enlaces", () => {
  it("el CSV y SHA-256 proceden del mismo conjunto de bytes", () => {
    const out = exportArchive(
      [{ evento_id: "E01", motivo: "=SUM(1,2)", recurso_id: 'atención "A1"' }],
      new Date("2026-11-30T16:23:00Z"),
    );
    const files = unzipSync(out.bytes);
    expect(Object.keys(files)).toHaveLength(2);
    expect(strFromU8(files[out.name + ".sha256"])).toBe(
      createHash("sha256").update(files[out.name]).digest("hex") +
        "  " +
        out.name +
        "\n",
    );
    expect(out.name).toBe("bitacora_20261130_1123.csv");
    expect(strFromU8(files[out.name])).toContain("'=SUM(1,2)");
  });
  it("escapa delimitadores, saltos de línea y fórmulas de hoja de cálculo", () => {
    expect(csvCell('a,"b"\nc')).toBe('"a,""b""\nc"');
    expect(csvCell("@cmd")).toBe('"\'@cmd"');
    expect(csvCell(null)).toBe('""');
  });
  it("un enlace solo sirve para el documento, sesión y periodo firmados", () => {
    process.env.SESSION_SECRET = "prueba-unitaria-firmas-documentos-1469";
    const now = Date.now(),
      exp = Math.floor(now / 1000) + 60;
    const sig = documentSignature("DOC-A1", exp, "sesion-a");
    expect(validSignature("DOC-A1", exp, sig, "sesion-a", now)).toBe(true);
    expect(validSignature("DOC-A2", exp, sig, "sesion-a", now)).toBe(false);
    expect(validSignature("DOC-A1", exp, sig, "sesion-b", now)).toBe(false);
    expect(validSignature("DOC-A1", exp, sig, "sesion-a", now + 61000)).toBe(
      false,
    );
  });
});
