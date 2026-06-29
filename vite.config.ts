import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";

let webPort = 5173;
let apiPort = 5184;
try {
  const yaml = fs.readFileSync("config/project.yml", "utf8");
  const project = YAML.parse(yaml);
  if (project?.web_port) webPort = project.web_port;
  if (project?.api_port) apiPort = project.api_port;
} catch {}

export default defineConfig({
  root: "public",
  plugins: [react()],
  publicDir: "",
  resolve: {
    alias: {
      "/src": path.resolve(__dirname, "src")
    }
  },
  build: {
    outDir: "../dist",
    emptyOutDir: true
  },
  server: {
    port: webPort,
    proxy: {
      "/api": `http://127.0.0.1:${apiPort}`,
      "/uploads": `http://127.0.0.1:${apiPort}`
    }
  }
});
