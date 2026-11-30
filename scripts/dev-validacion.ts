import { configureValidation } from "./test-env.js";
configureValidation();
await import("./dev-server.js");
