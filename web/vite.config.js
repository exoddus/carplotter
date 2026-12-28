import { defineConfig } from 'vite';

// index.html y src/ se compilan; lo que hay en public/ se copia tal cual.
// Vive en drawnbypen.com/coches/: todo cuelga de esa carpeta.
export default defineConfig({
  base: '/coches/',
  server: { host: '127.0.0.1', port: 8123, strictPort: true }
});
