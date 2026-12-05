import { defineConfig } from "vite";

export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? "/claude-gta/" : "/",
  build: { target: "es2022", sourcemap: false }
});
