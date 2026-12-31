// Sirve la web compilada (dist/). Antes hay que ejecutar «npm run build».
// PORT: puerto (3000). HOST: 127.0.0.1, para que solo entre nginx; con 0.0.0.0 queda abierto a la red.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import express from 'express';
import compression from 'compression';

const DIST = join(import.meta.dirname, 'dist');
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '127.0.0.1';
// Eventos de uso: se pasan a webstats, en esta misma máquina. WEBSTATS_URL=off los apaga. Desde otro dominio cuentan como prueba.
const WEBSTATS = process.env.WEBSTATS_URL || 'http://127.0.0.1:3400';
const DOMINIO = process.env.DOMINIO || 'drawnbypen.com';
const RAIZ = '/coches'; // la misma carpeta que «base» en vite.config.js
const EVENTOS = {
  open: ['idioma', 'ref', 'utm_source', 'utm_medium', 'utm_campaign'], tiempo: ['segundos'], elige: ['campo', 'valor'], filtra: ['campo', 'valor'], amplia: ['que', 'valor'],
  video: ['accion'], pedir_este: ['coche', 'formato', 'papel', 'marco'], pedido: ['coche', 'formato', 'papel', 'marco', 'tamano', 'matricula', 'regalo', 'via']
};
const POR_MINUTO = 600; // tope entre todos, para que nadie pueda llenar la base de datos
let minuto = 0, van = 0;

if (!existsSync(join(DIST, 'index.html'))) {
  console.error('Falta dist/index.html. Ejecuta antes: npm run build');
  process.exit(1);
}

const CABECERAS = {
  'Content-Security-Policy': [
    "default-src 'self'", "img-src 'self' data:", "font-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'self'"
  ].join('; '),
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin'
};

const app = express();
app.disable('x-powered-by');
app.use((req, res, next) => { res.set(CABECERAS); next(); });
app.use(compression());
app.post(RAIZ + '/api/track', express.json({ limit: '2kb' }), (req, res) => {
  const b = req.body || {};
  if (!Object.hasOwn(EVENTOS, b.event) || !/^v_[0-9a-f]{16}$/.test(b.uid)) return res.sendStatus(400);
  const ahora = Math.floor(Date.now() / 60000);
  if (ahora !== minuto) { minuto = ahora; van = 0; }
  if (++van > POR_MINUTO) return res.sendStatus(429);
  const props = {};
  for (const k of EVENTOS[b.event]) {
    if (k === 'segundos') props[k] = Math.min(86400, Math.max(0, Math.round(Number(b[k])) || 0));
    else if (typeof b[k] === 'string' && b[k]) props[k] = b[k].slice(0, 120);
  }
  res.sendStatus(204);
  if (WEBSTATS === 'off') return;
  const evento = {
    ...props, host: DOMINIO, app: 'coches', event: b.event, uid: b.uid, ts: Date.now(), simulated: req.hostname !== DOMINIO,
    ua: (req.get('user-agent') || '').slice(0, 400), country: req.get('cf-ipcountry'), tz: typeof b.tz === 'string' ? b.tz.slice(0, 64) : undefined,
    me: /(^|;\s*)webstats_me=1(;|$)/.test(req.get('cookie') || '')
  };
  fetch(WEBSTATS + '/api/app-events', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(evento), signal: AbortSignal.timeout(5000) })
    .then((r) => { if (!r.ok) console.warn('webstats no acepta el evento:', r.status); }, (e) => console.warn('webstats no responde:', e.message));
});
// Los archivos de assets/ cambian de nombre en cada compilación; el resto no.
app.use(RAIZ + '/assets', express.static(join(DIST, 'assets'), { immutable: true, maxAge: '1y', fallthrough: false }));
for (const c of ['img', 'video', 'fonts']) app.use(`${RAIZ}/${c}`, express.static(join(DIST, c), { maxAge: c === 'fonts' ? '1y' : '1h', fallthrough: false }));
app.get('/', (req, res) => res.redirect(RAIZ + '/'));
app.use(RAIZ, express.static(DIST, { setHeaders: (res) => res.set('Cache-Control', 'no-cache') }));
app.use((req, res) => res.status(404).type('text').send('No encontrado'));
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const estado = err.status || 500;
  if (estado >= 500) console.error(err);
  res.status(estado).type('text').send(estado === 404 ? 'No encontrado' : 'Error');
});

const servidor = app.listen(PORT, HOST, (err) => {
  if (err) { console.error(`No puedo escuchar en ${HOST}:${PORT}: ${err.message}`); process.exit(1); }
  console.log(`Carplotter en http://${HOST}:${PORT}${RAIZ}/`);
});
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => { servidor.close(() => process.exit(0)); servidor.closeIdleConnections(); });
