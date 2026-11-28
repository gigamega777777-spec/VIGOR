import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' is required so the built assets load correctly inside the
// Capacitor Android WebView (file:// / capacitor:// scheme).
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: 'es2019',
  },
});