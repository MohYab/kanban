import { defineConfig } from "vite";

/**
 * Dynamically import @vitejs/plugin-react because the plugin is ESM-only.
 * Using an async default export avoids the "ESM file cannot be loaded by `require`" error.
 */
export default defineConfig(async () => {
  const reactPluginModule = await import("@vitejs/plugin-react");
  const react = reactPluginModule?.default ?? reactPluginModule;
  return {
    plugins: [react()],
    server: {
      port: 5173,
    },
  };
});
