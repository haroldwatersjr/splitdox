import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // Vercel sets VERCEL_ENV at build time. billing.ts uses it to keep test checkout off the live site.
  define: { __LIVE_BUILD__: JSON.stringify(process.env.VERCEL_ENV === 'production') },
  build: {
    rollupOptions: {
      input: { main: resolve(__dirname, 'index.html'), landing: resolve(__dirname, 'landing.html') },
    },
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
