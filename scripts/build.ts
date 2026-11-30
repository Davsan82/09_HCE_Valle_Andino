import { cp, mkdir, readFile, writeFile, rm, readdir } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { root } from "./db.js";
export async function prepareBuild(mode = process.env.APP_BUILD || "seguro") {
  if (!["seguro", "laboratorio"].includes(mode))
    throw new Error("APP_BUILD no válido");
  const target = path.join(root, ".generated");
  await rm(target, { recursive: true, force: true });
  await mkdir(target, { recursive: true });
  await cp(path.join(root, "server"), path.join(target, "server"), {
    recursive: true,
  });
  await cp(
    path.join(root, "netlify/functions"),
    path.join(target, "functions"),
    { recursive: true },
  );
  for (const name of await readdir(path.join(target, "functions"))) {
    const file = path.join(target, "functions", name);
    await writeFile(
      file,
      (await readFile(file, "utf8")).replace("../../server/", "../server/"),
    );
  }
  if (mode === "laboratorio") {
    const { patchLaboratory } = await import("../lab/compile.js");
    await patchLaboratory(target);
  }
  return mode;
}
if (process.argv[1]?.endsWith("build.ts")) {
  const mode = await prepareBuild();
  const result = spawnSync(
    process.execPath,
    ["node_modules/vite/bin/vite.js", "build"],
    { cwd: root, stdio: "inherit", env: { ...process.env, APP_BUILD: mode } },
  );
  if (result.status !== 0) process.exit(result.status || 1);
  if (mode === "seguro") {
    const check = spawnSync(
      process.execPath,
      ["--import", "tsx", "scripts/comprobar-bundle.ts"],
      { cwd: root, stdio: "inherit" },
    );
    if (check.status !== 0) process.exit(check.status || 1);
  }
}
