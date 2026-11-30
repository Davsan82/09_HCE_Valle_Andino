import "dotenv/config";
import { createServer } from "node:http";
import { createServer as createViteServer } from "vite";
import { handler } from "../server/handler.js";
import {localBlobs} from './netlify-access.js';
await localBlobs();
if (process.env.APP_BUILD && process.env.APP_BUILD !== "seguro")
  throw new Error("Solo existe el entorno seguro en esta fase");
const vite = await createViteServer({
  server: { middlewareMode: true },
  appType: "spa",
});
const port = Number(process.env.PORT || 5173);
const server = createServer(async (req, res) => {
  if (!req.url?.startsWith("/api/")) return vite.middlewares(req, res);
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 20000) {
      res.writeHead(413);
      res.end();
      return;
    }
    chunks.push(chunk);
  }
  const headers = new Headers();
  for (const [k, v] of Object.entries(req.headers))
    if (v) headers.set(k, Array.isArray(v) ? v.join(",") : v);
  headers.set("x-local-client-ip", req.socket.remoteAddress || "127.0.0.1");
  const request = new Request(`http://localhost:${port}${req.url}`, {
    method: req.method,
    headers,
    ...(req.method !== "GET" && req.method !== "HEAD"
      ? { body: Buffer.concat(chunks) }
      : {}),
  });
  const response = await handler(request);
  res.writeHead(response.status, Object.fromEntries(response.headers));
  res.end(Buffer.from(await response.arrayBuffer()));
});
server.listen(port, "127.0.0.1", () =>
  console.log(`HCE local: http://localhost:${port}`),
);
