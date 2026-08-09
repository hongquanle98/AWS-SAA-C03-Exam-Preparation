import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Served from the custom domain root (saa-exam.badrabbit.site), not a
  // GitHub Pages project subpath, so assets/routes resolve from "/".
  base: "/",
});
