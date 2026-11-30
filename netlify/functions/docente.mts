import type { Config } from "@netlify/functions";
import { handler } from "../../server/handler.js";
export default handler;
export const config: Config = {
  path: ["/api/docente", "/api/docente/*", "/api/usuarios"],
};
