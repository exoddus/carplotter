import { defineConfig } from 'vite';
import { modelos } from './modelos.js';

// index.html y src/ se compilan; lo que hay en public/ se copia tal cual.
// Vive en drawnbypen.com/coches/: todo cuelga de esa carpeta.
export default defineConfig({
  base: '/coches/',
  plugins: [modelos()], // /coches/<modelo>/ y sitemap.xml
  server: { host: '127.0.0.1', port: 8123, strictPort: true }
});
