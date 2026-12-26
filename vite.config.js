import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Served from the domain root on Cloudflare Workers, so assets/routes resolve from "/".
  base: "/",
});
