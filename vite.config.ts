/**
 * The vite config.
 * Produces: the build and dev-server configuration — the public base and the LAN-open dev server.
 * Consumes: vite's defineConfig.
 */
import { defineConfig } from "vite";

export default defineConfig({
  base: "/",
  server: {
    host: true,
  },
});
