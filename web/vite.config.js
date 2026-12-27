import { defineConfig } from 'vite';

// index.html y src/ se compilan; lo que hay en public/ se copia tal cual.
export default defineConfig({
  server: { host: '127.0.0.1', port: 8123, strictPort: true }
});
