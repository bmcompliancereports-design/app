import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// https://vite.dev/config/
// `npm run build` -> one self-contained dist/index.html (opens by double-click, ~17 MB).
// `npm run build:split` -> normal hashed assets in dist-split/ for real hosting (measured far faster, see docs/G_STUDIO_RUN_REPORT.md).
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), ...(mode === "split" ? [] : [viteSingleFile()])],
  server: {
    host: "0.0.0.0",
    allowedHosts: true,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
}));
