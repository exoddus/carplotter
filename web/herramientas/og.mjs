// Imagen para compartir de cada coche (public/img/og-<clave>.jpg, 1200 × 630): su plano completo enmarcado.
// Uso: PLAYWRIGHT=/ruta/a/playwright-core CHROME=/ruta/a/chrome node herramientas/og.mjs [clave…]
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { ORDEN } from '../src/coches.js';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright-core');
const img = new URL('../public/img/', import.meta.url).pathname, claves = process.argv.slice(2);
const b = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] });
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
for (const k of claves.length ? claves : ORDEN) {
  await p.setContent(`<style>body{margin:0;height:630px;display:grid;place-items:center;background:linear-gradient(#f1f1ec,#e4e4de)}div{width:770px;box-sizing:border-box;border:15px solid #191a1b;background:#2b3757;box-shadow:0 5px 8px #0003,0 26px 40px -10px #0006}img{display:block;width:100%;filter:invert(1)}</style><div><img src="data:image/svg+xml;base64,${readFileSync(`${img}${k}_5.svg`).toString('base64')}"></div>`);
  await p.waitForTimeout(300);
  await p.screenshot({ path: `${img}og-${k}.jpg`, type: 'jpeg', quality: 84 });
}
await b.close();
