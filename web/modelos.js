// Páginas por modelo (/coches/seat-127/…) y sitemap. No tienen archivo propio: se sacan de la index.html ya compilada,
// quedándose con las partes que comparten, marcadas ahí con <!--nombre--> … <!--/nombre-->.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { COCHES, ORDEN, V, balda, nombre, pared } from './src/coches.js';

const WEB = 'https://drawnbypen.com', RAIZ = '/coches/';
const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const parte = (html, n) => { const m = html.match(new RegExp(`<!--${n}-->([\\s\\S]*?)<!--/${n}-->`)); if (!m) throw new Error(`Falta la parte «${n}» en index.html`); return m[1]; };
const cambia = (t, a, b) => { if (!t.includes(a)) throw new Error(`No encuentro en index.html: ${a}`); return t.replace(a, () => b); };
const limpia = (html) => html.replace(/<!--\/?[a-z]+-->/g, '');
export const completa = (html) => limpia(cambia(cambia(html, '<!--cuadros-->', pared(RAIZ)), '<!--balda-->', balda(RAIZ)));

export function modelo(html, k) {
  const c = COCHES[k], n = nombre(k), url = `${WEB}${RAIZ}${c.ruta}/`, og = `${WEB}${RAIZ}img/og-${k}.jpg`;
  const titulo = `Cuadro del ${n}: plano técnico dibujado a pluma — drawn by pen`;
  const desc = `Cuadro del ${n} de ${c.anio}: su plano técnico, dibujado a pluma con tinta de verdad. En papel blanco, crema o azul, en A3 y A4, con o sin marco.`;
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebPage', name: titulo, url, inLanguage: 'es', description: desc, primaryImageOfPage: og, isPartOf: { '@type': 'WebSite', name: 'drawn by pen', url: WEB + '/' },
      mainEntity: { '@type': 'VisualArtwork', name: `Plano técnico del ${n}`, image: og, artform: 'Dibujo con pen plotter', artMedium: 'Tinta', artworkSurface: 'Papel', creator: { '@type': 'Organization', name: 'drawn by pen', url: WEB + '/' } } },
    { '@type': 'BreadcrumbList', itemListElement: [['drawn by pen', WEB + '/'], ['Coches', WEB + RAIZ], [n, url]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) }] };
  // De la cabecera se conservan los estilos, el código y el icono que ha puesto Vite
  const cabeza = html.match(/<head>([\s\S]*?)<\/head>/)[1]
    .replace(/<title>[\s\S]*?<\/title>/, '').replace(/<meta (name="(description|twitter:[^"]*|theme-color)"|property="og:[^"]*")[^>]*>\s*/g, '')
    .replace(/<link rel="canonical"[^>]*>\s*/, '').replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/, '').trim();
  const elige = cambia(cambia(parte(html, 'elige'), '<div class="elige-opciones">', `<div class="elige-opciones">\n<div class="modelo-texto"><h1>${esc(n)}</h1><p>${esc(c.texto)}</p></div>`),
    'id="cuadro" class="marco"><img alt="" loading="lazy">', `id="cuadro" class="marco az"><img src="${RAIZ}img/${k}_5.svg${V}" alt="Plano de un ${esc(n)}, plano completo" fetchpriority="high">`);
  const pedir = cambia(cambia(parte(html, 'pedir'), '<h2>¿No está el que buscas?</h2>', `<h2>Pide tu ${esc(n)}</h2>`),
    '<p>Dime qué coche es y lo dibujo. Si no sabes la versión exacta, mándame una foto y lo vemos.</p>', '<p>Si el tuyo es de otra versión o de otro año, dímelo y lo dibujo.</p>');
  const fotos = c.fotos ? `<section class="modelo-fotos" id="fotos" aria-label="Fotos del cuadro">${c.fotos.map(([f, alt]) => `<button type="button"><img src="${RAIZ}img/${f}.webp" alt="${esc(alt)}" loading="lazy"></button>`).join('')}</section>\n` : '';
  return limpia(`<!doctype html>
<html lang="es">
<head>
${cabeza}
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:site_name" content="drawn by pen">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(`Cuadro del ${n}: plano técnico dibujado a pluma`)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${og}">
<meta property="og:locale" content="es_ES">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#fafaf7">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
</head>
<body>
<div class="s" data-modelo="${k}">
${cambia(parte(html, 'cabecera'), ' aria-current="page"', ' aria-current="true"')}
<main>
<nav class="migas" aria-label="Migas de pan"><a href="${RAIZ}">Coches</a><span aria-hidden="true">/</span><span aria-current="page">${esc(n)}</span></nav>
${elige}
<dl class="datos" aria-label="Datos del plano">${c.datos.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>
${fotos}${parte(html, 'visor')}
${pedir}
<section class="elige-coche otros"><div class="tira-cab"><h2>Otros coches</h2></div>
<nav class="coches" style="--n: ${ORDEN.length - 1}" aria-label="Otros coches">${balda(RAIZ, ORDEN.filter((x) => x !== k))}</nav></section>
</main>
${parte(html, 'pie')}
</div>
${html.match(/<script[^>]*\/src\/web\.js[^>]*><\/script>/)?.[0] || ''}
</body>
</html>
`);
}

export function modelos() {
  let salida;
  return {
    name: 'modelos',
    configResolved(c) { salida = resolve(c.root, c.build.outDir); },
    // En desarrollo se montan al pedirlas
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const ruta = (req.originalUrl || req.url).split('?')[0], k = ORDEN.find((x) => ruta === `${RAIZ}${COCHES[x].ruta}/`);
        if (!k && ruta !== RAIZ) return next();
        try {
          const html = await server.transformIndexHtml('/index.html', readFileSync(join(server.config.root, 'index.html'), 'utf8'));
          res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.end(k ? modelo(html, k) : completa(html));
        } catch (e) { next(e); }
      });
    },
    closeBundle() {
      const html = readFileSync(join(salida, 'index.html'), 'utf8');
      for (const k of ORDEN) { mkdirSync(join(salida, COCHES[k].ruta), { recursive: true }); writeFileSync(join(salida, COCHES[k].ruta, 'index.html'), modelo(html, k)); }
      writeFileSync(join(salida, 'index.html'), completa(html));
      // Con las imágenes de cada página: los cuadros también se buscan en Google Imágenes
      const url = (ruta, imgs) => `  <url><loc>${WEB}${RAIZ}${ruta}</loc>${imgs.map((i) => `<image:image><image:loc>${WEB}${RAIZ}img/${i}</image:loc></image:image>`).join('')}</url>`;
      writeFileSync(join(salida, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${[url('', ['coches-og.jpg']), ...ORDEN.map((k) => url(COCHES[k].ruta + '/', [`og-${k}.jpg`, ...(COCHES[k].fotos || []).map(([f]) => f + '.webp')]))].join('\n')}\n</urlset>\n`);
    }
  };
}
