import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Formatters rewrite files in place on Windows. Wait for the complete write
  // before invalidating Vite's module cache, rather than caching an empty module.
  server: { watch: { awaitWriteFinish: { stabilityThreshold: 200, pollInterval: 50 } } },
});
