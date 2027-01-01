import { COCHES, FORMATOS, MATRICULA, ORDEN, PARED, PIDE, V, nombre, silueta, titulo } from './coches.js';
import { LANG, t } from './textos.js';
import { track } from './uso.js';

const VERTICAL = [2, 3, 5];
// Los textos, en castellano y dentro de t(…): así se traducen (idioma.js). A los eventos de uso va siempre el castellano.
// Marcos: cómo se dicen en el pedido. Su aspecto está en el CSS ([data-marco])
const MARCOS = { negro: t('con marco negro'), oscura: t('con marco de madera oscura'), clara: t('con marco de madera clara'), sin: t('sin marco') };
const MARCO = { negro: t('negro'), oscura: t('madera oscura'), clara: t('madera clara'), sin: t('sin marco') };

const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const RAIZ = import.meta.env.BASE_URL; // /coches/
const lamina = (k, f) => `${RAIZ}img/${k}_${f + 1}.svg${V}`;
const PAPELES = { b: 'blanco', c: 'crema', a: 'azul' }, PAPEL = { b: t('blanco'), c: t('crema'), a: t('azul') };
const EPOCAS = { '': 'Todos', cla: 'Clásicos', ochenta: 'Años 80 y 90', mod: 'Desde 2000' }; // para los eventos de uso
const PRECIO = { A4: 20, A3: 40 }; // lámina sin marco, «desde»; también en index.html
const visteDe = (el, papel) => { el.classList.toggle('az', papel === 'a'); el.classList.toggle('cr', papel === 'c'); }; // color del papel
// Página de un modelo (la monta modelos.js) o, si no, la de todos los coches
const MODELO = $('.s').dataset.modelo;
const sel = { coche: MODELO || 'gt3', formato: 4, papel: 'a', marco: 'negro' }; // lo que se ve al entrar: plano completo

// Menú del móvil
const menu = $('#menu');
menu.addEventListener('click', () => {
  const abierto = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', abierto); menu.textContent = abierto ? t('Cerrar') : t('Menú');
});

// Vídeo del proceso: no se descarga hasta que está cerca y solo corre mientras se ve. El botón manda;
// con «reducir movimiento» empieza parado.
if (!MODELO) {
  const video = $('#proceso'), boton = $('#proceso-boton'), estrecho = matchMedia('(max-width: 820px)');
  let parado = matchMedia('(prefers-reduced-motion: reduce)').matches, seVe = false;
  const archivo = (ext) => `${RAIZ}video/proceso${estrecho.matches ? '-movil' : ''}.${ext}?v=3`; // súbelo al cambiar el vídeo
  function pintaVideo() {
    boton.parentElement.classList.toggle('parado', parado); boton.setAttribute('aria-label', parado ? t('Reproducir el vídeo') : t('Parar el vídeo'));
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
}

// Flechas de las fotos
$$('[data-mueve]').forEach((b) => b.addEventListener('click', () => {
  const p = document.getElementById(b.dataset.mueve);
  p.scrollBy({ left: b.dataset.d * p.clientWidth * .62, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}));

// Fila de modelos: filtros por época y marca, flechas y barra que dice por dónde va
const fila = $('#coches');
if (fila) {
  const caja = fila.parentElement, pie = $('.fila-pie'), barra = $('.barra span'), [atras, alante] = $$('[data-fila]'), fichas = $$('#coches a');
  const filtro = { epoca: '', marca: '' }, suave = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  const cuantos = {}; fichas.forEach((a) => { cuantos[a.dataset.marca] = (cuantos[a.dataset.marca] || 0) + 1; });
  $('#marca').insertAdjacentHTML('beforeend', Object.keys(cuantos).sort((a, b) => a.localeCompare(b, 'es')).map((m) => `<option value="${m}">${m} (${cuantos[m]})</option>`).join(''));
  const mide = () => {
    const max = fila.scrollWidth - fila.clientWidth, vis = fila.clientWidth / fila.scrollWidth, pos = max > 0 ? fila.scrollLeft / max : 0, hay = max > 2;
    pie.hidden = !hay; barra.style.width = `${vis * 100}%`; barra.style.marginLeft = `${pos * (1 - vis) * 100}%`;
    atras.disabled = !hay || pos < .01; alante.disabled = !hay || pos > .99;
    caja.classList.toggle('antes', !atras.disabled); caja.classList.toggle('despues', !alante.disabled);
  };
  const filtra = () => {
    let n = 0;
    fichas.forEach((a) => { const si = (!filtro.epoca || a.dataset.epoca === filtro.epoca) && (!filtro.marca || a.dataset.marca === filtro.marca); a.hidden = !si; n += si; });
    $$('.epocas button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.epoca === filtro.epoca));
    $('#cuenta').textContent = n === fichas.length ? t('{n} modelos', { n }) : t('{n} de {total} modelos', { n, total: fichas.length });
    $('.vacio').hidden = n > 0; fila.scrollLeft = 0; mide();
  };
  $('.epocas').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; filtro.epoca = b.dataset.epoca; filtra(); track('filtra', { campo: 'epoca', valor: EPOCAS[filtro.epoca] }); });
  $('#marca').addEventListener('change', (e) => { filtro.marca = e.target.value; filtra(); track('filtra', { campo: 'marca', valor: e.target.value || 'todas' }); });
  [atras, alante].forEach((b) => b.addEventListener('click', () => fila.scrollBy({ left: b.dataset.fila * Math.max(192, fila.clientWidth - 240), behavior: suave() })));
  fila.addEventListener('scroll', mide, { passive: true }); addEventListener('resize', mide);
  filtra();
}

// Selector de coche junto al cuadro, con buscador y agrupado por marca (en las páginas de modelo no está)
const cambia = $('#cambia-coche'), desplegable = $('#lista-coches');
if (cambia) {
  const busca = $('#busca-coche'), marcas = [...new Set(ORDEN.map((k) => COCHES[k].marca))].sort((a, b) => a.localeCompare(b, 'es'));
  desplegable.querySelector('.opciones').innerHTML = marcas.map((m) => `<div class="grupo"><p>${m}</p>${ORDEN.filter((k) => COCHES[k].marca === m).map((k) => `<button type="button" data-elige="${k}"><i>${silueta(RAIZ, k)}</i><span>${COCHES[k].modelo}</span><small>${COCHES[k].anio}</small></button>`).join('')}</div>`).join('');
  const buscaCoche = () => {
    const q = busca.value.trim().toLowerCase(); let n = 0;
    $$('#lista-coches .grupo').forEach((g) => { let en = 0; g.querySelectorAll('button').forEach((b) => { const c = COCHES[b.dataset.elige], si = !q || `${c.marca} ${c.modelo} ${c.anio}`.toLowerCase().includes(q); b.hidden = !si; en += si; }); g.hidden = !en; n += en; });
    desplegable.querySelector('.nada').hidden = n > 0;
  };
  const despliega = (si) => { desplegable.hidden = !si; cambia.setAttribute('aria-expanded', si); if (si) busca.focus(); else { busca.value = ''; buscaCoche(); } };
  cambia.addEventListener('click', () => despliega(desplegable.hidden));
  busca.addEventListener('input', buscaCoche);
  desplegable.addEventListener('click', (e) => {
    if (e.target.closest('a')) return despliega(false);
    const b = e.target.closest('[data-elige]'); if (!b) return;
    sel.coche = b.dataset.elige; despliega(false); cambia.focus(); elige('coche');
    // La ficha elegida se pone a la vista en la fila de arriba, sin mover la página
    const a = $(`#coches a[data-coche="${sel.coche}"]`);
    if (fila && a && !a.hidden) fila.scrollTo({ left: a.offsetLeft - fila.offsetLeft - (fila.clientWidth - a.offsetWidth) / 2 });
  });
  document.addEventListener('click', (e) => { if (!desplegable.hidden && !e.target.closest('.elige-coche-sel')) despliega(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !desplegable.hidden) { despliega(false); cambia.focus(); } });
}

// Elegir coche, formato, papel y marco
$('#vistas').innerHTML = FORMATOS.map((f, i) => `<button type="button" data-formato="${i}"><i class="${VERTICAL.includes(i) ? 'de-pie' : ''}"><img alt="" loading="lazy"></i><span>${t(f[0])}</span></button>`).join('');
const campos = $('#ficha').elements;
function pinta() {
  const { coche: k, formato: f, papel } = sel, v = VERTICAL.includes(f), marca = (b, on) => b.setAttribute('aria-pressed', on);
  const pon = (img, src) => { if (img.getAttribute('src') !== src) img.src = src; };
  $$('#coches a').forEach((a) => { if (a.dataset.coche === k) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  if (cambia) {
    const i = cambia.querySelector('i');
    if (i.dataset.k !== k) { i.innerHTML = silueta(RAIZ, k); i.dataset.k = k; }
    cambia.querySelector('b').textContent = nombre(k); cambia.querySelector('small').textContent = COCHES[k].anio;
    $$('[data-elige]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.elige === k));
  }
  $$('[data-formato]').forEach((b, i) => { marca(b, i === f); visteDe(b.firstChild, papel); pon(b.querySelector('img'), lamina(k, i)); });
  $$('[data-papel]').forEach((b) => marca(b, b.dataset.papel === papel));
  $$('[data-tipo]').forEach((b) => marca(b, b.dataset.tipo === sel.marco));
  ['#vistas', '#cuadro', '#hueco'].forEach((s) => { $(s).dataset.marco = sel.marco; });
  const c = $('#cuadro'), img = c.firstChild;
  visteDe(c, papel); c.classList.toggle('de-pie', v);
  pon(img, lamina(k, f)); img.alt = titulo(t, k, f); c.setAttribute('aria-label', t('Ampliar: {que}', { que: img.alt }));
  $('#texto-formato').innerHTML = `<b>${t(FORMATOS[f][0])}</b><span>${t(FORMATOS[f][1])}</span>`;
  $('#cual-papel').textContent = ': ' + PAPEL[papel]; $('#cual-marco').textContent = ': ' + MARCO[sel.marco]; // solo se ven en móvil
  campos.formato.value = f; campos.papel.value = papel; campos.marco.value = sel.marco;
  ponMatricula(c.querySelector('.matricula'), f, matricula()); if (matricula()) img.alt += t(', con la matrícula {matricula}', { matricula: matricula() });
  if (document.activeElement !== $('#matricula-cuadro')) $('#matricula-cuadro').value = campos.matricula.value;
  pintaHueco();
}
// El coche escrito en la ficha, si es uno de los de la web
const deLaWeb = () => ORDEN.find((k) => COCHES[k].marca === campos.marca.value.trim() && COCHES[k].modelo === campos.modelo.value.trim());
// Lo elegido, dicho con palabras y en castellano, para los eventos de uso
const elegido = () => ({ coche: nombre(sel.coche), formato: FORMATOS[sel.formato][0], papel: PAPELES[sel.papel], marco: sel.marco });
// La matrícula se escribe en la ficha o junto al cuadro; las dos casillas van a la par
const matricula = () => campos.matricula.value.trim().toUpperCase();
// La pinta donde la escribe el plotter en ese formato (MATRICULA en coches.js); sin matrícula, la esconde
function ponMatricula(el, f, m) {
  const [x, y, mm, al, campo] = MATRICULA[f], [an, alto] = VERTICAL.includes(f) ? [297, 420] : [420, 297];
  el.hidden = !m; el.classList.toggle('campo', !!campo); el.textContent = m || '';
  Object.assign(el.style, { left: `${x / an * 100}%`, top: `${y / alto * 100}%`, fontSize: `${mm / an * 100}cqw`, translate: `${{ start: 0, middle: -50, end: -100 }[al]}% -80%` });
}
$('#matricula-cuadro').addEventListener('input', (e) => { campos.matricula.value = e.target.value; pinta(); });
function elige(campo) { pinta(); track('elige', { campo, valor: elegido()[campo] }); }
function pintaHueco() {
  const h = $('#hueco'), a = campos.tamano.value, k = deLaWeb(), img = $('#hueco-plano');
  h.className = 'marco hueco' + (VERTICAL.includes(sel.formato) ? ' vert' : '') + (a === 'A4' ? ' a4' : ''); visteDe(h, sel.papel);
  // Un coche de la web se ve tal como se ha elegido; de otro, solo su nombre dentro del marco
  img.hidden = !k; $('#hueco-texto').hidden = !!k;
  if (k) { const src = lamina(k, sel.formato); if (img.getAttribute('src') !== src) img.src = src; img.alt = `${titulo(t, k, sel.formato)}, ${t('papel {papel}', { papel: PAPEL[sel.papel] })}, ${MARCOS[sel.marco]}`; }
  [$('#pregunta-titulo').textContent, $('#pregunta-texto').textContent] = PIDE(t, k);
  $('#hueco-coche').textContent = `${campos.marca.value} ${campos.modelo.value}`.trim() || t('El coche que quieras');
  $('#hueco-anio').textContent = campos.anio.value;
  // La matrícula, donde la escribe el plotter en ese formato; en un coche que no está en la web, junto al año
  const m = matricula();
  ponMatricula($('#hueco-matricula'), sel.formato, k && m);
  if (k && m) img.alt += t(', con la matrícula {matricula}', { matricula: m });
  if (!k && m) $('#hueco-anio').textContent = [campos.anio.value, m].filter(Boolean).join(' · ');
  $('#nota-caja').hidden = !campos.regalo.checked;
  $('#resumen').textContent = `${a} ${MARCOS[sel.marco]}` + (sel.marco === 'sin' ? t(': desde {precio} €', { precio: PRECIO[a] }) : t(': lámina desde {precio} € más el marco, te digo el precio al contestarte', { precio: PRECIO[a] })) + (campos.regalo.checked ? t(', envuelto para regalo') : '');
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('#coches a,[data-formato],[data-papel],[data-tipo]'); if (!b) return;
  const d = b.dataset;
  if (d.coche) {
    // Son enlaces a la página de cada modelo: el clic normal elige aquí; abrir en otra pestaña funciona como siempre
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault(); sel.coche = d.coche; elige('coche'); } else if (d.formato) { sel.formato = +d.formato; elige('formato'); }
  else if (d.tipo) { sel.marco = d.tipo; elige('marco'); } else { sel.papel = d.papel; elige('papel'); }
});
function rellena() { const c = COCHES[sel.coche]; campos.marca.value = c.marca; campos.modelo.value = c.modelo; campos.anio.value = c.anio; pintaHueco(); }
$('#pedir-este').addEventListener('click', () => {
  rellena();
  track('pedir_este', elegido());
});

// Visor a pantalla completa para los cuadros de la pared, el cuadro elegido y las fotos (Escape cierra: lo hace <dialog>)
// Cada pieza: src, alt, texto, uso (cómo se llama en los eventos de uso), r (proporción), plano, papel y origen (el botón que recupera el foco al cerrar)
const visor = $('#visor'), lienzo = $('#lienzo'), hoja = lienzo.firstChild, imagen = hoja.firstChild, acercar = $('[data-acerca]');
let piezas = [], pieza = 0;
const plano = (k, f, papel, origen, mat = '') => ({ f, mat, src: lamina(k, f), alt: titulo(t, k, f), texto: `${nombre(k)}, ${COCHES[k].anio}. ${t(FORMATOS[f][0])}, ${t('papel {papel}', { papel: PAPEL[papel] })}`, uso: `${nombre(k)}, ${COCHES[k].anio}. ${FORMATOS[f][0]}, papel ${PAPELES[papel]}`, r: VERTICAL.includes(f) ? 297 / 420 : 420 / 297, plano: true, papel, origen });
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
  imagen.src = o.src; imagen.alt = o.alt; ponMatricula(hoja.querySelector('.matricula'), o.f ?? 0, o.plano && o.mat); $('#visor-texto').textContent = o.texto || '';
}
const abre = (lista, i) => { piezas = lista; visor.showModal(); muestra(i); track('amplia', { que: lista[i].plano ? 'plano' : 'foto', valor: lista[i].uso }); };
imagen.addEventListener('load', () => hoja.style.setProperty('--r', imagen.naturalWidth / imagen.naturalHeight));

const obras = $$('[data-obra]'), fotos = $$('#fotos button');
obras.forEach((b, i) => { b.setAttribute('aria-label', t('Ampliar: {que}', { que: b.firstChild.alt })); b.addEventListener('click', () => abre(PARED.map(([k, f, a], n) => plano(k, f, a ? 'a' : 'b', obras[n])), i)); });
$('#cuadro').addEventListener('click', (e) => abre(FORMATOS.map((_, f) => plano(sel.coche, f, sel.papel, e.currentTarget, matricula())), sel.formato));
fotos.forEach((b, i) => {
  b.setAttribute('aria-label', t('Ampliar: {que}', { que: b.firstChild.alt }));
  b.addEventListener('click', () => abre(fotos.map((o) => { const m = o.firstChild; return { src: m.src, alt: m.alt, uso: m.dataset.es || m.alt, r: m.naturalWidth / m.naturalHeight || 1.25, origen: o }; }), i));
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

// Pedido: la solicitud se guarda en la administración del estudio (POST /api/solicitudes, que es de esa otra aplicación),
// que avisa por Telegram. Quien prefiera WhatsApp lo abre con todo escrito, y también queda la copia.
let clave = '', claveDe = ''; // una por coche: pulsar dos veces, o los dos botones, actualiza la misma solicitud
async function guarda(via) {
  const datos = Object.fromEntries(['marca', 'modelo', 'version', 'anio', 'tamano', 'matricula', 'nota', 'notas', 'nombre', 'contacto'].map((n) => [n, campos[n].value.trim()]));
  if (!campos.regalo.checked) delete datos.nota;
  const de = `${datos.marca} ${datos.modelo}`;
  if (!clave || de !== claveDe) { clave = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join(''); claveDe = de; }
  // Como en los eventos de uso, lo elegido va en castellano
  const marco = { negro: 'negro', oscura: 'madera oscura', clara: 'madera clara', sin: 'sin marco' }[sel.marco];
  try {
    const r = await fetch('/api/solicitudes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true, signal: AbortSignal.timeout(15000),
      body: JSON.stringify({ ...datos, key: clave, via, lang: LANG, formato: FORMATOS[sel.formato][0], papel: PAPELES[sel.papel], marco, regalo: campos.regalo.checked }) });
    return r.ok;
  } catch { return false; }
}
$('#ficha').addEventListener('input', (e) => {
  if (e.target.name === 'formato') { sel.formato = +e.target.value; elige('formato'); } else if (e.target.name === 'papel') { sel.papel = e.target.value; elige('papel'); } else if (e.target.name === 'marco') { sel.marco = e.target.value; elige('marco'); } else if (e.target.name === 'matricula') pinta(); else pintaHueco();
});
function mensaje() {
  const v = (n) => campos[n].value.trim();
  const l = [[t('Coche'), [v('marca'), v('modelo'), v('version')].filter(Boolean).join(' ')], [t('Año'), v('anio')], [t('Formato'), t(FORMATOS[sel.formato][0])], [t('Papel'), PAPEL[sel.papel]],
    [t('Tamaño'), `${v('tamano')}, ${MARCOS[sel.marco]}`], [t('Matrícula'), v('matricula').toUpperCase()], [t('Regalo'), !campos.regalo.checked ? '' : v('nota') ? t('sí, envuelto, con esta nota: «{nota}»', { nota: v('nota') }) : t('sí, envuelto y con una nota')],
    [t('Comentarios'), v('notas')], [t('Nombre'), v('nombre')], [t('Contacto'), v('contacto')]];
  return t('Hola, quiero pedir un plano.') + '\n\n' + l.filter((x) => x[1]).map((x) => x.join(': ')).join('\n');
}
// Sin un teléfono o un correo no hay forma de contestar. Por WhatsApp se puede dejar vacío: contestan ahí
const sirve = (v) => /\S+@\S+\.\S+/.test(v) || v.replace(/\D/g, '').length >= 9;
campos.contacto.addEventListener('input', () => campos.contacto.setCustomValidity(''));
const ficha = $('#ficha'), enviada = $('#enviada'), aviso = $('#aviso'), enviar = $('#enviar');
ficha.addEventListener('submit', async (e) => {
  e.preventDefault(); if (enviar.disabled) return;
  const porWhatsapp = e.submitter?.value === 'whatsapp', contacto = campos.contacto.value.trim();
  campos.contacto.setCustomValidity(porWhatsapp || sirve(contacto) ? '' : t('Escribe un teléfono o un correo para poder contestarte.'));
  if (!ficha.reportValidity()) return;
  // Del coche solo se cuenta si es uno de los de la web; lo escrito a mano se queda en la ficha
  const suyo = deLaWeb(), cuenta = (via) => track('pedido', { ...elegido(), coche: suyo ? nombre(suyo) : 'otro', tamano: campos.tamano.value, matricula: campos.matricula.value.trim() ? 'sí' : 'no', regalo: campos.regalo.checked ? 'sí' : 'no', via });
  if (porWhatsapp) {
    guarda('whatsapp'); cuenta('whatsapp');
    open(`https://wa.me/34614700294?text=${encodeURIComponent(mensaje())}`, '_blank', 'noopener');
    aviso.textContent = t('Se abre WhatsApp con el pedido escrito. Envíalo y mándame ahí las fotos si tienes.');
    return;
  }
  enviar.disabled = true; aviso.textContent = t('Enviando…');
  const bien = await guarda('formulario');
  enviar.disabled = false; aviso.textContent = '';
  if (!bien) { aviso.textContent = t('No se ha podido enviar. Prueba otra vez o escríbeme por WhatsApp.'); return; }
  cuenta('formulario'); clave = '';
  $('#enviada-contacto').textContent = contacto;
  ficha.hidden = true; enviada.hidden = false; enviada.focus();
});
$('#otra').addEventListener('click', () => { enviada.hidden = true; ficha.hidden = false; campos.marca.focus(); });
pinta();
if (MODELO) rellena();
