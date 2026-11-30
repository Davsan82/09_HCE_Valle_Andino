import { getStore } from "@netlify/blobs";
export function documentsStore() {
  const name = process.env.BLOBS_STORE || "hce-valle-andino-documentos";
  const siteID = process.env.NETLIFY_BLOBS_SITE_ID,
    token = process.env.NETLIFY_BLOBS_TOKEN;
  return getStore({
    name,
    consistency: "strong",
    ...(siteID && token ? { siteID, token } : {}),
  });
}
