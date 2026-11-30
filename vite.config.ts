import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({
  root: process.env.APP_BUILD === "laboratorio" ? ".generated/web" : "web",
  plugins: [
    react(),
    ...(process.env.APP_BUILD === "laboratorio"
      ? [
          {
            name: "lab-demostracion",
            generateBundle(
              _options: unknown,
              bundle: Record<string, { type: string; code?: string }>,
            ) {
              // LAB: L05 · credenciales de ejemplo, sin cuenta asociada en ninguna base.
              if ((process.env.LAB_ESCENARIOS || "").split(",").includes("L05"))
                for (const entry of Object.values(bundle))
                  if (entry.type === "chunk")
                    entry.code =
                      "/* LAB_DEMO usuario=DEMO_INEXISTENTE clave=SoloEjemploSinCuenta */\n" +
                      entry.code;
            },
          },
        ]
      : []),
  ],
  build: {
    outDir:
      process.env.APP_BUILD === "laboratorio" ? "../../dist-lab" : "../dist",
    emptyOutDir: true,
  },
  server: { host: "127.0.0.1" },
});
