import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";
import path from "node:path";

export default defineConfig({
  base: "/",
  plugins: [react(), viteSingleFile()],
  resolve: { alias: { "@": path.resolve(__dirname) } },
  build: { target: "es2020", chunkSizeWarningLimit: 5000 },
});
