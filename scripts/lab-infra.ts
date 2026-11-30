import "dotenv/config";
import { readFile, writeFile } from "node:fs/promises";
import { randomBytes } from "node:crypto";
import { resolve } from "./db.js";
import { localNetlifyToken } from "./netlify-access.js";
export const privateLabFile = resolve("../.hce-private/lab-infra.json");
export async function labConfig() {
  return JSON.parse(await readFile(privateLabFile, "utf8"));
}
export async function netlify(path: string, method = "GET", body?: unknown) {
  const r = await fetch("https://api.netlify.com/api/v1/" + path, {
    method,
    headers: {
      Authorization: "Bearer " + (await localNetlifyToken()),
      "Content-Type": "application/json",
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!r.ok)
    throw new Error(
      "Netlify: " + r.status + " " + (await r.text()).slice(0, 150),
    );
  return r.status === 204 ? null : r.json();
}
export async function configureLabSite(config: Record<string, string>) {
  if (!config.siteId) {
    const site = await netlify("sites", "POST", {
      name: "hce-valleandino-lab",
      account_slug: "davsan82-xjie65s",
      repo: {
        provider: "github",
        repo: "Davsan82/09_HCE_Valle_Andino",
        private: false,
        branch: "main",
        installation_id: 148956650,
        configuration_file_path: "lab/netlify.toml",
        stop_builds: true,
      },
    });
    config.siteId = site.id;
    config.siteUrl = site.ssl_url || site.url;
  }
  config.basicUser ||= "docente";
  config.basicPassword ||= randomBytes(24).toString("base64url");
  config.sessionSecret ||= randomBytes(48).toString("hex");
  config.appPassword ||= randomBytes(32).toString("hex");
  await writeFile(privateLabFile, JSON.stringify(config, null, 2));
  const app = new URL(config.ownerUrl);
  app.username = "hce_app";
  app.password = config.appPassword;
  app.hostname = app.hostname
    .replace("-pooler", "")
    .replace(".c-9", "-pooler.c-9");
  const values = {
    DATABASE_URL: app.toString(),
    SESSION_SECRET: config.sessionSecret,
    APP_ORIGIN: config.siteUrl,
    DATASET_ID: "LAB_SEGURIDAD",
    LAB_BASIC_USER: config.basicUser,
    LAB_BASIC_PASSWORD: config.basicPassword,
    LAB_ENABLED: "true",
    LAB_SITE_ID: config.siteId,
    LAB_DATABASE_HOST: new URL(config.ownerUrl).hostname,
    LAB_ESCENARIOS: "L01,L02,L03,L04,L05,L06,L07",
  };
  const envPath = "accounts/6933be15c7d983a0a2ae89a5/env";
  const query = "?site_id=" + config.siteId;
  const existing = new Set(
    (await netlify(envPath + query)).map((entry: { key: string }) => entry.key),
  );
  for (const [key, value] of Object.entries(values)) {
    const variable = { key, values: [{ value, context: "all" }] };
    if (existing.has(key))
      await netlify(envPath + "/" + key + query, "PUT", variable);
    else await netlify(envPath + query, "POST", [variable]);
  }
  await netlify("sites/" + config.siteId, "PATCH", {
    repo: {
      provider: "github",
      repo: "Davsan82/09_HCE_Valle_Andino",
      private: false,
      branch: "main",
      installation_id: 148956650,
      configuration_file_path: "lab/netlify.toml",
    },
  });
  console.log("Sitio docente configurado:", config.siteId, config.siteUrl);
  return config;
}
if (process.argv[1]?.endsWith("lab-infra.ts"))
  await configureLabSite(await labConfig());
