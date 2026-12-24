import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { port: 5260, strictPort: true },
  preview: { port: 5260, strictPort: true },
  build: {
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (/node_modules[\\/](three|@react-three)/.test(id)) return 'three';
          if (/node_modules[\\/](gsap|lenis)/.test(id)) return 'motion';
        },
      },
    },
  },
});
