// Sirve la web compilada (dist/). Antes hay que ejecutar «npm run build».
// PORT: puerto (3000). HOST: 127.0.0.1, para que solo entre nginx; con 0.0.0.0 queda abierto a la red.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import express from 'express';
import compression from 'compression';

const DIST = join(import.meta.dirname, 'dist');
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '127.0.0.1';

if (!existsSync(join(DIST, 'index.html'))) {
  console.error('Falta dist/index.html. Ejecuta antes: npm run build');
  process.exit(1);
}

const CABECERAS = {
  'Content-Security-Policy': [
    "default-src 'self'", "img-src 'self' data:", "font-src https://fonts.gstatic.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'self'"
  ].join('; '),
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin'
};

const app = express();
app.disable('x-powered-by');
app.use((req, res, next) => { res.set(CABECERAS); next(); });
app.use(compression());
// Los archivos de assets/ cambian de nombre en cada compilación; el resto no.
app.use('/assets', express.static(join(DIST, 'assets'), { immutable: true, maxAge: '1y', fallthrough: false }));
for (const c of ['img', 'video']) app.use('/' + c, express.static(join(DIST, c), { maxAge: '1h', fallthrough: false }));
app.use(express.static(DIST, { setHeaders: (res) => res.set('Cache-Control', 'no-cache') }));
app.use((req, res) => res.status(404).type('text').send('No encontrado'));
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const estado = err.status || 500;
  if (estado >= 500) console.error(err);
  res.status(estado).type('text').send(estado === 404 ? 'No encontrado' : 'Error');
});

const servidor = app.listen(PORT, HOST, (err) => {
  if (err) { console.error(`No puedo escuchar en ${HOST}:${PORT}: ${err.message}`); process.exit(1); }
  console.log(`Carplotter en http://${HOST}:${PORT}`);
});
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => { servidor.close(() => process.exit(0)); servidor.closeIdleConnections(); });
