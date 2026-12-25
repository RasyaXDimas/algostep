import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  // Browsers keep the first worker file for a year, without the rules the server sends with it now. Another name replaces it.
  worker: { rolldownOptions: { output: { entryFileNames: 'assets/[name]-2-[hash].js' } } },
  // `vite preview` uses the same proxy.
  server: { proxy: { '/api': 'http://127.0.0.1:8091' } },
});
