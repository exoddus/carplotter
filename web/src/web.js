import { track } from './uso.js';

// w: ancho del dibujo en mm a escala 1:20, para que los coches guarden su tamaño real entre ellos.
// Coche nuevo: sus láminas en public/img/ (<clave>_1..6.svg y <clave>_lat.svg) y una línea aquí.
const COCHES = {
  gt3: { marca: 'Porsche', modelo: '911 GT3 RS', anio: '2022', w: 231.1 },
  delta: { marca: 'Lancia', modelo: 'Delta HF Integrale', anio: '1992', w: 197.1 },
  850: { marca: 'Volvo', modelo: '850 T-5R', anio: '1995', w: 237.7 },
  golf: { marca: 'Volkswagen', modelo: 'Golf R32', anio: '2002', w: 211.5 },
  127: { marca: 'Seat', modelo: '127', anio: '1972', w: 181.8 },
  s60r: { marca: 'Volvo', modelo: 'S60 R', anio: '2004', w: 232.8 }
};
const ORDEN = ['gt3', 'delta', '850', 'golf', '127', 's60r'];
const FORMATOS = [
  ['Perfil', 'El coche de lado y nada más.'], ['Perfil con medidas', 'De lado, con cotas y cuatro datos del motor.'], ['Desde arriba', 'La planta, en vertical.'],
  ['Delante y detrás', 'Las dos caras, una sobre otra.'], ['Plano completo', 'Cuatro vistas, cotas y ficha técnica.'], ['La rueda', 'La llanta en grande y el coche en pequeño.']
];
const VERTICAL = [2, 3, 5];
// Marcos: cómo se dicen en el pedido. Su aspecto está en el CSS ([data-marco])
const MARCOS = { negro: 'con marco negro', oscura: 'con marco de madera oscura', clara: 'con marco de madera clara', sin: 'sin marco' };
// Los cuadros de la pared: coche, formato, papel azul. El hueco es fijo: uno grande, uno apaisado y dos verticales.
const PARED = [['delta', 4, 1], ['gt3', 0, 0], ['850', 2, 0], ['golf', 5, 1]];

const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const nombre = (k) => (COCHES[k].marca + ' ' + COCHES[k].modelo);
const RAIZ = import.meta.env.BASE_URL; // /coches/
const V = '?v=2'; // súbelo al cambiar las láminas: el navegador las guarda una hora
const lamina = (k, f) => `${RAIZ}img/${k}_${f + 1}.svg${V}`;
const PAPELES = { b: 'blanco', c: 'crema', a: 'azul' };
const visteDe = (el, papel) => { el.classList.toggle('az', papel === 'a'); el.classList.toggle('cr', papel === 'c'); }; // color del papel
const sel = { coche: 'gt3', formato: 4, papel: 'a', marco: 'negro' }; // lo que se ve al entrar: plano completo

// Menú del móvil
const menu = $('#menu');
menu.addEventListener('click', () => {
  const abierto = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', abierto); menu.textContent = abierto ? 'Cerrar' : 'Menú';
});

// Pared
$('#cuadros').innerHTML = PARED.map(([k, f, a]) => `<button type="button" data-obra aria-label="Ampliar: plano de un ${nombre(k)}, ${FORMATOS[f][0].toLowerCase()}" class="marco${a ? ' az' : ''}"><img src="${lamina(k, f)}" alt=""></button>`).join('');

// Vídeo del proceso: no se descarga hasta que está cerca y solo corre mientras se ve. El botón manda;
// con «reducir movimiento» empieza parado.
const video = $('#proceso'), boton = $('#proceso-boton'), estrecho = matchMedia('(max-width: 820px)');
let parado = matchMedia('(prefers-reduced-motion: reduce)').matches, seVe = false;
const archivo = (ext) => `${RAIZ}video/proceso${estrecho.matches ? '-movil' : ''}.${ext}?v=2`; // súbelo al cambiar el vídeo
function pintaVideo() {
  boton.parentElement.classList.toggle('parado', parado); boton.setAttribute('aria-label', parado ? 'Reproducir el vídeo' : 'Parar el vídeo');
  if (parado || !seVe) return video.pause();
  if (!video.getAttribute('src')) video.src = archivo('mp4');
  // Si el navegador no deja (ahorro de batería), queda el botón para ponerlo a mano
  video.play().catch((e) => { if (e.name === 'NotAllowedError') { parado = true; pintaVideo(); } });
}
function ponVideo() { video.removeAttribute('src'); video.poster = archivo('webp'); pintaVideo(); }
estrecho.addEventListener('change', ponVideo);
new IntersectionObserver(([e]) => { seVe = e.isIntersecting; pintaVideo(); }, { rootMargin: '200px' }).observe(video);
boton.addEventListener('click', () => { parado = !parado; pintaVideo(); track('video', { accion: parado ? 'parar' : 'reproducir' }); });
ponVideo();

// Flechas de las fotos
$$('[data-mueve]').forEach((b) => b.addEventListener('click', () => {
  const p = document.getElementById(b.dataset.mueve);
  p.scrollBy({ left: b.dataset.d * p.clientWidth * .62, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}));

// Elegir coche, formato, papel y marco
$('#coches').innerHTML = ORDEN.map((k) => `<button type="button" data-coche="${k}"><i style="--w: ${(COCHES[k].w / 2.5).toFixed(1)}%"><img src="${RAIZ}img/${k}_lat.svg${V}" alt=""></i><span>${nombre(k)}</span></button>`).join('');
$('#vistas').innerHTML = FORMATOS.map((f, i) => `<button type="button" data-formato="${i}"><i class="${VERTICAL.includes(i) ? 'de-pie' : ''}"><img alt=""></i><span>${f[0]}</span></button>`).join('');
const campos = $('#ficha').elements;
function pinta() {
  const { coche: k, formato: f, papel } = sel, v = VERTICAL.includes(f), marca = (b, on) => b.setAttribute('aria-pressed', on);
  const pon = (img, src) => { if (img.getAttribute('src') !== src) img.src = src; };
  $$('[data-coche]').forEach((b) => marca(b, b.dataset.coche === k));
  $$('[data-formato]').forEach((b, i) => { marca(b, i === f); visteDe(b.firstChild, papel); pon(b.querySelector('img'), lamina(k, i)); });
  $$('[data-papel]').forEach((b) => marca(b, b.dataset.papel === papel));
  $$('[data-tipo]').forEach((b) => marca(b, b.dataset.tipo === sel.marco));
  ['#vistas', '#cuadro', '#hueco'].forEach((s) => { $(s).dataset.marco = sel.marco; });
  const c = $('#cuadro'), img = c.firstChild;
  visteDe(c, papel); c.classList.toggle('de-pie', v);
  pon(img, lamina(k, f)); img.alt = `Plano de un ${nombre(k)}, ${FORMATOS[f][0].toLowerCase()}`; c.setAttribute('aria-label', 'Ampliar: ' + img.alt);
  $('#texto-formato').innerHTML = `<b>${FORMATOS[f][0]}</b><span>${FORMATOS[f][1]}</span>`;
  $('#cual-papel').textContent = ': ' + PAPELES[papel]; $('#cual-marco').textContent = ': ' + { negro: 'negro', oscura: 'madera oscura', clara: 'madera clara', sin: 'sin marco' }[sel.marco]; // solo se ven en móvil
  campos.formato.value = f; campos.papel.value = papel; campos.marco.value = sel.marco;
  pintaHueco();
}
// Lo elegido, dicho con palabras, para los eventos de uso
const elegido = () => ({ coche: nombre(sel.coche), formato: FORMATOS[sel.formato][0], papel: PAPELES[sel.papel], marco: sel.marco });
function elige(campo) { pinta(); track('elige', { campo, valor: elegido()[campo] }); }
function pintaHueco() {
  const h = $('#hueco'), t = campos.tamano.value;
  h.className = 'marco hueco' + (VERTICAL.includes(sel.formato) ? ' vert' : '') + (t === 'A4' ? ' a4' : ''); visteDe(h, sel.papel);
  $('#hueco-coche').textContent = `${campos.marca.value} ${campos.modelo.value}`.trim() || 'Tu coche';
  $('#hueco-anio').textContent = campos.anio.value || 'Su año';
  $('#resumen').textContent = `${t} ${MARCOS[sel.marco]}`;
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-coche],[data-formato],[data-papel],[data-tipo]'); if (!b) return;
  const d = b.dataset;
  if (d.coche) { sel.coche = d.coche; elige('coche'); } else if (d.formato) { sel.formato = +d.formato; elige('formato'); }
  else if (d.tipo) { sel.marco = d.tipo; elige('marco'); } else { sel.papel = d.papel; elige('papel'); }
});
$('#pedir-este').addEventListener('click', () => {
  const c = COCHES[sel.coche]; campos.marca.value = c.marca; campos.modelo.value = c.modelo; campos.anio.value = c.anio; pintaHueco();
  track('pedir_este', elegido());
});

// Visor a pantalla completa para los cuadros de la pared, el cuadro elegido y las fotos (Escape cierra: lo hace <dialog>)
// Cada pieza: src, alt, texto, r (proporción), plano, papel y origen (el botón que recupera el foco al cerrar)
const visor = $('#visor'), lienzo = $('#lienzo'), hoja = lienzo.firstChild, imagen = hoja.firstChild, acercar = $('[data-acerca]');
let piezas = [], pieza = 0;
const plano = (k, f, papel, origen) => ({ src: lamina(k, f), alt: `Plano de un ${nombre(k)}, ${FORMATOS[f][0].toLowerCase()}`, texto: `${nombre(k)}, ${COCHES[k].anio}. ${FORMATOS[f][0]}, papel ${PAPELES[papel]}`, r: VERTICAL.includes(f) ? 297 / 420 : 420 / 297, plano: true, papel, origen });
// Acerca o aleja dejando en el centro el punto (x, y) de la pantalla; sin punto, el centro de la hoja
function zoom(si, x, y) {
  const a = hoja.getBoundingClientRect(), fx = x === undefined ? .5 : (x - a.left) / a.width, fy = y === undefined ? .5 : (y - a.top) / a.height;
  // Los planos son vectores y aguantan lo que haga falta; las fotos, no
  hoja.style.setProperty('--z', si ? (piezas[pieza].plano ? Math.max(2.5, 1600 / a.width) : 2) : 1);
  lienzo.classList.toggle('cerca-ya', si); acercar.setAttribute('aria-pressed', si);
  const b = hoja.getBoundingClientRect(), l = lienzo.getBoundingClientRect();
  lienzo.scrollBy({ left: b.left + fx * b.width - l.left - l.width / 2, top: b.top + fy * b.height - l.top - l.height / 2, behavior: 'instant' });
}
const cerca = () => lienzo.classList.contains('cerca-ya');
function muestra(i) {
  pieza = (i + piezas.length) % piezas.length; const o = piezas[pieza];
  if (cerca()) zoom(false);
  hoja.style.setProperty('--r', o.r); hoja.className = 'hoja' + (o.plano ? ' plano' : ''); visteDe(hoja, o.papel);
  imagen.src = o.src; imagen.alt = o.alt; $('#visor-texto').textContent = o.texto || '';
}
const abre = (lista, i) => { piezas = lista; visor.showModal(); muestra(i); track('amplia', { que: lista[i].plano ? 'plano' : 'foto', valor: lista[i].texto || lista[i].alt }); };
imagen.addEventListener('load', () => hoja.style.setProperty('--r', imagen.naturalWidth / imagen.naturalHeight));

const obras = $$('[data-obra]'), fotos = $$('#fotos button');
obras.forEach((b, i) => b.addEventListener('click', () => abre(PARED.map(([k, f, a], n) => plano(k, f, a ? 'a' : 'b', obras[n])), i)));
$('#cuadro').addEventListener('click', (e) => abre(FORMATOS.map((_, f) => plano(sel.coche, f, sel.papel, e.currentTarget)), sel.formato));
fotos.forEach((b, i) => {
  b.setAttribute('aria-label', 'Ampliar: ' + b.firstChild.alt);
  b.addEventListener('click', () => abre(fotos.map((o) => { const m = o.firstChild; return { src: m.src, alt: m.alt, r: m.naturalWidth / m.naturalHeight || 1.25, origen: o }; }), i));
});
$$('[data-pasa]').forEach((b) => b.addEventListener('click', () => muestra(pieza + +b.dataset.pasa)));
acercar.addEventListener('click', () => zoom(!cerca()));
// Con el dedo se desplaza solo; con el ratón, arrastrando. Un arrastre no cuenta como clic.
let arrastre = 0;
lienzo.addEventListener('pointerdown', () => { arrastre = 0; });
lienzo.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse' || !(e.buttons & 1)) return;
  arrastre += Math.abs(e.movementX) + Math.abs(e.movementY);
  if (cerca()) lienzo.scrollBy({ left: -e.movementX, top: -e.movementY, behavior: 'instant' });
});
hoja.addEventListener('click', (e) => { if (arrastre < 6) zoom(!cerca(), e.clientX, e.clientY); });
visor.addEventListener('keydown', (e) => {
  const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return;
  if (cerca()) { e.preventDefault(); lienzo.scrollBy({ left: d[0] * 120, top: d[1] * 120 }); } else if (d[0]) muestra(pieza + d[0]);
});
$('[data-cierra]').addEventListener('click', () => visor.close());
visor.addEventListener('close', () => { zoom(false); piezas[pieza].origen.focus(); });

// Pedido: no hay servidor; abre WhatsApp o el correo con todo escrito y lo envía la persona
$('#ficha').addEventListener('input', (e) => {
  if (e.target.name === 'formato') { sel.formato = +e.target.value; elige('formato'); } else if (e.target.name === 'papel') { sel.papel = e.target.value; elige('papel'); } else if (e.target.name === 'marco') { sel.marco = e.target.value; elige('marco'); } else pintaHueco();
});
function mensaje() {
  const v = (n) => campos[n].value.trim();
  const l = [['Coche', [v('marca'), v('modelo'), v('version')].filter(Boolean).join(' ')], ['Año', v('anio')], ['Formato', FORMATOS[sel.formato][0]], ['Papel', PAPELES[sel.papel]],
    ['Tamaño', `${v('tamano')}, ${MARCOS[sel.marco]}`], ['Comentarios', v('notas')], ['Nombre', v('nombre')], ['Contacto', v('contacto')]];
  return 'Hola, quiero pedir un plano.\n\n' + l.filter((x) => x[1]).map((x) => x.join(': ')).join('\n');
}
$('#ficha').addEventListener('submit', (e) => {
  e.preventDefault(); const t = encodeURIComponent(mensaje());
  // Del coche solo se cuenta si es uno de los de la web; lo escrito a mano se queda en la ficha
  const suyo = ORDEN.find((k) => COCHES[k].marca === campos.marca.value.trim() && COCHES[k].modelo === campos.modelo.value.trim());
  track('pedido', { ...elegido(), coche: suyo ? nombre(suyo) : 'otro', tamano: campos.tamano.value, via: e.submitter?.value === 'correo' ? 'correo' : 'whatsapp' });
  if (e.submitter?.value === 'correo') {
    location.href = `mailto:hello@drawnbypen.com?subject=${encodeURIComponent('Quiero un plano')}&body=${t}`;
    $('#aviso').textContent = 'Se abre tu correo con el pedido escrito. Añade las fotos si tienes y envíalo.';
  } else {
    open(`https://wa.me/34614700294?text=${t}`, '_blank', 'noopener');
    $('#aviso').textContent = 'Se abre WhatsApp con el pedido escrito. Envíalo y mándame ahí las fotos si tienes.';
  }
});
pinta();
