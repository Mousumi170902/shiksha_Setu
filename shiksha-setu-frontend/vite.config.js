import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Port 3000 is the origin the backend allows.
export default defineConfig({
  plugins: [react()],
  server: { port: 3000, proxy: { "/api": process.env.API_URL || "http://localhost:8080" } },
});
