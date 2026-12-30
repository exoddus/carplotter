import { LANG, seVa } from './textos.js';

// Eventos de uso → POST /coches/api/track (servidor.js los pasa a webstats). Sin cookies ni nada guardado en el navegador:
// el uid es aleatorio y dura lo que la página abierta. Nunca se manda lo que se escribe en la ficha.
const uid = 'v_' + Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, '0')).join('');
export function track(event, props = {}) {
  if (seVa) return; // va camino de la página en su idioma, que ya lo contará
  try {
    const body = JSON.stringify({ event, uid, tz: Intl.DateTimeFormat().resolvedOptions().timeZone, ...props });
    fetch(import.meta.env.BASE_URL + 'api/track', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => {});
  } catch {}
}

// Apertura, con el origen: la web que enlaza y los utm_*
const origen = { idioma: LANG };
for (const k of ['utm_source', 'utm_medium', 'utm_campaign']) { const v = new URLSearchParams(location.search).get(k); if (v) origen[k] = v; }
try { const r = new URL(document.referrer); if (r.host !== location.host) origen.ref = r.host; } catch {}
track('open', origen);

// Segundos con la página a la vista, acumulados; se mandan cada vez que se oculta y cuenta el último
let total = 0, desde = document.hidden ? null : performance.now();
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) { desde = performance.now(); return; }
  if (desde === null) return;
  total += performance.now() - desde; desde = null;
  track('tiempo', { segundos: Math.round(total / 1000) });
});
