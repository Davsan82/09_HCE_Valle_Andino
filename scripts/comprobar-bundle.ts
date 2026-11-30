import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { resolve } from "./db.js";
async function walk(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  return (
    await Promise.all(
      entries.map((e) =>
        e.isDirectory()
          ? walk(path.join(dir, e.name))
          : [path.join(dir, e.name)],
      ),
    )
  ).flat();
}
const files = (await walk(resolve("dist"))).filter((f) =>
  /\.(js|css|html)$/.test(f),
);
for (const file of files) {
  const text = await readFile(file, "utf8");
  if (
    /postgres(?:ql)?:\/\/|DATABASE_URL|SESSION_SECRET|npg_[A-Za-z0-9]+|\/\/ LAB:/.test(
      text,
    )
  )
    throw new Error(
      "Se detectó información prohibida en el bundle: " + path.basename(file),
    );
}
console.log(
  "Bundle de cliente comprobado: sin secretos ni escenarios de laboratorio.",
);
for (const file of [
  ...(await walk(resolve(".generated/server"))),
  ...(await walk(resolve(".generated/functions"))),
]) {
  const text = await readFile(file, "utf8");
  if (
    /LAB:|LAB_DEMO|DEMO_INEXISTENTE|patchLaboratory|LAB_ESCENARIOS/.test(text)
  )
    throw new Error(
      "Código de laboratorio en funciones seguras: " + path.basename(file),
    );
}
console.log(
  "Funciones seguras comprobadas: sin código ni marcadores de laboratorio.",
);
