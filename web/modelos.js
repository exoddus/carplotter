// Páginas por modelo (/coches/seat-127/…), las de cada idioma (/coches/ca/…, /coches/en/…) y sitemap. No tienen archivo
// propio: se sacan de la index.html ya compilada, traduciéndola y, en las de modelo, quedándose con las partes que
// comparten, marcadas ahí con <!--nombre--> … <!--/nombre-->.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { COCHES, FORMATOS, ORDEN, PIDE, V, balda, dato, fichas, nombre, pared, titulo } from './src/coches.js';
import { IDIOMAS, traductor } from './src/idioma.js';
import ca from './src/textos/ca.js';
import en from './src/textos/en.js';

const WEB = 'https://drawnbypen.com', RAIZ = '/coches/';
const TEXTOS = { ca, en }, LOCALE = { es: 'es_ES', ca: 'ca_ES', en: 'en_GB' };
const T = Object.fromEntries(IDIOMAS.map((l) => [l, traductor(TEXTOS[l], (s) => { throw new Error(`Falta en src/textos/${l}.js: «${s}»`); })]));
const pre = (l) => l === 'es' ? '' : l + '/', casa = (l) => RAIZ + pre(l), studio = (l) => `${WEB}/${pre(l)}`;
const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const parte = (html, n) => { const m = html.match(new RegExp(`<!--${n}-->([\\s\\S]*?)<!--/${n}-->`)); if (!m) throw new Error(`Falta la parte «${n}» en index.html`); return m[1]; };
const cambia = (t, a, b) => { if (!t.includes(a)) throw new Error(`No encuentro en index.html: ${a}`); return t.replace(a, () => b); };
const limpia = (html) => html.replace(/<!--\/?[a-z]+-->/g, '');

// ruta: lo que va detrás de /coches/ y del idioma ('' o 'seat-127/')
const alternas = (ruta) => [...IDIOMAS.map((l) => [l, l]), ['x-default', 'es']].map(([h, l]) => `<link rel="alternate" hreflang="${h}" href="${WEB}${casa(l)}${ruta}">`).join('\n');
const selector = (l, ruta) => `<div class="idiomas" role="group" aria-label="${T[l]('Idioma')}">${IDIOMAS.map((x) => `<a href="${casa(x)}${ruta}" hreflang="${x}" lang="${x}"${x === l ? ' aria-current="true"' : ''}>${x}</a>`).join('<span aria-hidden="true">/</span>')}</div>`;

// Los textos que usa web.js en el navegador: los que están dentro de t('…') y los nombres de los formatos
const delCodigo = () => {
  const codigo = ['web.js', 'coches.js'].map((f) => readFileSync(join(import.meta.dirname, 'src', f), 'utf8')).join('\n');
  return [...new Set([...[...codigo.matchAll(/\bt\('((?:[^'\\]|\\.)*)'/g)].map((m) => m[1]), ...FORMATOS.flat()])];
};

// Lo que no se traduce: marcas, medidas, contacto y signos sueltos
const IGUAL = /^(drawn by pen|hello@drawnbypen\.com|Instagram|WhatsApp 614 700 294|A3|A4|[^\p{L}]*)$/u;
/** index.html en otro idioma: textos, atributos, metadatos y enlaces. Lo que falte por traducir da error. */
function traduce(html, l) {
  if (l === 'es') return html;
  const t = (s) => { const [, a, x, b] = s.match(/^(\s*)([\s\S]*?)(\s*)$/); return IGUAL.test(x) && !Object.hasOwn(TEXTOS[l], x) ? s : a + T[l](x) + b; };
  const enlace = (h) => h.startsWith('/coches/') || h.startsWith('/retrato/') ? h.replace(/^\/\w+\//, `$&${l}/`) : `/${l}${h}`;
  return html.split(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->|<[^>]+>)/).map((x, i) => {
    if (!(i % 2)) return t(x);
    if (x.startsWith('<script')) return !x.includes('ld+json') ? x : x.replace(/"(name|description)": "([^"]*)"/g, (_, k, s) => `"${k}": "${t(s)}"`)
      .replace('"inLanguage": "es"', `"inLanguage": "${l}"`).replaceAll(`"${WEB}${RAIZ}"`, `"${WEB}${casa(l)}"`).replace(`"item": "${WEB}/"`, `"item": "${studio(l)}"`);
    if (x.startsWith('<html')) return x.replace('lang="es"', `lang="${l}"`);
    if (/^<meta (name="description"|property="og:(title|description)")/.test(x)) return x.replace(/content="([^"]*)"/, (_, s) => `content="${t(s)}"`);
    if (x.includes('og:locale')) return x.replace(LOCALE.es, LOCALE[l]);
    if (/^<(meta|link)/.test(x)) return x.replace(`"${WEB}${RAIZ}"`, `"${WEB}${casa(l)}"`);
    if (x.startsWith('<a ')) x = x.replace(/ href="(\/[^"]*)"/, (_, h) => ` href="${enlace(h)}"`);
    // data-es: el texto original de las fotos, para los eventos de uso
    return x.replace(/ (alt|aria-label|placeholder)="([^"]+)"/g, (_, k, s) => ` ${k}="${t(s)}"` + (k === 'alt' ? ` data-es="${s}"` : ''));
  }).join('').replace('</head>', () => `<script type="application/json" id="textos">${JSON.stringify(Object.fromEntries(delCodigo().map((s) => [s, T[l](s)]))).replace(/</g, '\\u003c')}</script>\n</head>`);
}

function portada(html, l) {
  const h = cambia(cambia(traduce(html, l), '<!--cuadros-->', pared(RAIZ, T[l])), '<!--balda-->', fichas(RAIZ, ORDEN, casa(l)));
  return limpia(cambia(h, '</head>', alternas('') + '\n</head>').replaceAll('<!--idiomas-->', selector(l, '')));
}

function modelo(html, k, l) {
  const c = COCHES[k], n = nombre(k), t = T[l], ruta = c.ruta + '/', url = `${WEB}${casa(l)}${ruta}`, og = `${WEB}${RAIZ}img/og-${k}.jpg`;
  const corto = t('Cuadro del {coche}: plano técnico dibujado a pluma', { coche: n }), tit = `${corto} — drawn by pen`;
  const desc = t('Cuadro del {coche} de {anio}: su plano técnico, dibujado a pluma con tinta de verdad. En papel blanco, crema o azul, en A3 y A4, con o sin marco. Desde 20 €.', { coche: n, anio: c.anio });
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebPage', name: tit, url, inLanguage: l, description: desc, primaryImageOfPage: og, isPartOf: { '@type': 'WebSite', name: 'drawn by pen', url: WEB + '/' },
      mainEntity: { '@type': 'VisualArtwork', name: t('Plano técnico del {coche}', { coche: n }), image: og, artform: t('Dibujo con pen plotter'), artMedium: t('Tinta'), artworkSurface: t('Papel'), creator: { '@type': 'Organization', name: 'drawn by pen', url: WEB + '/' } } },
    { '@type': 'BreadcrumbList', itemListElement: [['drawn by pen', studio(l)], [t('Coches'), WEB + casa(l)], [n, url]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) }] };
  html = traduce(html, l);
  // De la cabecera se conservan los estilos, el código, los textos y el icono que ha puesto Vite
  const cabeza = html.match(/<head>([\s\S]*?)<\/head>/)[1]
    .replace(/<title>[\s\S]*?<\/title>/, '').replace(/<meta (name="(description|twitter:[^"]*|theme-color)"|property="og:[^"]*")[^>]*>\s*/g, '')
    .replace(/<link rel="canonical"[^>]*>\s*/, '').replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/, '').trim();
  // En la página de un modelo el coche ya está elegido: sin el selector
  const elige = cambia(cambia(parte(html, 'elige').replace(/<!--selector-->[\s\S]*?<!--\/selector-->/, ''), '<div class="elige-opciones">', `<div class="elige-opciones">\n<div class="modelo-texto"><h1>${esc(n)}</h1><p>${esc(t(c.texto))}</p></div>`),
    'id="cuadro" class="marco"><img alt="" loading="lazy">', `id="cuadro" class="marco az"><img src="${RAIZ}img/${k}_5.svg${V}" alt="${esc(titulo(t, k, 4))}" fetchpriority="high">`);
  const pedir = cambia(cambia(parte(html, 'pedir'), `>${PIDE(t)[0]}</h2>`, `>${esc(PIDE(t, k)[0])}</h2>`),
    `>${PIDE(t)[1]}</p>`, `>${PIDE(t, k)[1]}</p>`);
  const fotos = c.fotos ? `<section class="modelo-fotos" id="fotos" aria-label="${t('Fotos del cuadro')}">${c.fotos.map(([f, alt]) => `<button type="button"><img src="${RAIZ}img/${f}.webp" alt="${esc(t(alt))}"${l === 'es' ? '' : ` data-es="${esc(alt)}"`} loading="lazy"></button>`).join('')}</section>\n` : '';
  return limpia(`<!doctype html>
<html lang="${l}">
<head>
${cabeza}
<title>${esc(tit)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
${alternas(ruta)}
<meta property="og:site_name" content="drawn by pen">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(corto)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${og}">
<meta property="og:locale" content="${LOCALE[l]}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#fafaf7">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
</head>
<body>
<div class="s" data-modelo="${k}">
${cambia(parte(html, 'cabecera'), ' aria-current="page"', ' aria-current="true"')}
<main>
<nav class="migas" aria-label="${t('Migas de pan')}"><a href="${casa(l)}">${t('Coches')}</a><span aria-hidden="true">/</span><span aria-current="page">${esc(n)}</span></nav>
${elige}
<dl class="datos" aria-label="${t('Datos del plano')}">${c.datos.map(([a, b]) => `<div><dt>${esc(t(a))}</dt><dd>${esc(dato(t, b))}</dd></div>`).join('')}</dl>
${fotos}${parte(html, 'visor')}
${pedir}
<section class="elige-coche otros"><div class="tira-cab"><h2>${t('Otros coches')}</h2></div>
<nav class="coches" aria-label="${t('Otros coches')}">${balda(RAIZ, ORDEN.filter((x) => x !== k), casa(l))}</nav></section>
</main>
${parte(html, 'pie')}
</div>
${html.match(/<script[^>]*\/src\/web\.js[^>]*><\/script>/)?.[0] || ''}
</body>
</html>
`.replaceAll('<!--idiomas-->', selector(l, ruta)));
}

// Todas las páginas: idioma, coche (sin él, la portada) y ruta detrás de /coches/
const PAGINAS = IDIOMAS.flatMap((l) => [{ l, ruta: '' }, ...ORDEN.map((k) => ({ l, k, ruta: COCHES[k].ruta + '/' }))]);
const monta = (html, { l, k }) => k ? modelo(html, k, l) : portada(html, l);

export function modelos() {
  let salida;
  return {
    name: 'modelos',
    configResolved(c) { salida = resolve(c.root, c.build.outDir); },
    // En desarrollo se montan al pedirlas
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const pide = (req.originalUrl || req.url).split('?')[0], p = PAGINAS.find((x) => pide === casa(x.l) + x.ruta);
        if (!p) return next();
        try {
          const html = await server.transformIndexHtml('/index.html', readFileSync(join(server.config.root, 'index.html'), 'utf8'));
          res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.end(monta(html, p));
        } catch (e) { next(e); }
      });
    },
    closeBundle() {
      const html = readFileSync(join(salida, 'index.html'), 'utf8');
      for (const p of PAGINAS) { const d = join(salida, pre(p.l), p.ruta); mkdirSync(d, { recursive: true }); writeFileSync(join(d, 'index.html'), monta(html, p)); }
      // Con las imágenes de cada página: los cuadros también se buscan en Google Imágenes
      const url = ({ l, k, ruta }) => `  <url><loc>${WEB}${casa(l)}${ruta}</loc>${alternas(ruta).replace(/<link/g, '<xhtml:link').replace(/">/g, '"/>').replace(/\n/g, '')}${(k ? [`og-${k}.jpg`, ...(COCHES[k].fotos || []).map(([f]) => f + '.webp')] : ['coches-og.jpg']).map((i) => `<image:image><image:loc>${WEB}${RAIZ}img/${i}</image:loc></image:image>`).join('')}</url>`;
      writeFileSync(join(salida, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${PAGINAS.map(url).join('\n')}\n</urlset>\n`);
    }
  };
}
