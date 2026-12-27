// w: ancho del dibujo en mm a escala 1:20, para que los coches guarden su tamaño real entre ellos.
// Coche nuevo: sus láminas en img/ (<clave>_1..6.svg y <clave>_lat.svg) y una línea aquí.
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
// Los cuadros de la pared: coche, formato, papel azul
const PARED = [['gt3', 0, 0], ['delta', 3, 1], ['850', 1, 0], ['127', 0, 1], ['golf', 5, 0], ['s60r', 4, 1], ['delta', 0, 0], ['gt3', 5, 1], ['127', 2, 0], ['golf', 1, 1]];

const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const nombre = (k) => (COCHES[k].marca + ' ' + COCHES[k].modelo).replace('-', '\u2011');
const lamina = (k, f) => `img/${k}_${f + 1}.svg`;
const sel = { coche: 'gt3', formato: 4, azul: true }; // lo que se ve al entrar: plano completo

// Pared
$('#sala').lastElementChild.insertAdjacentHTML('beforebegin', PARED.map(([k, f, a], i) => `<figure class="obra"><div class="marco ${VERTICAL.includes(f) ? 'v' : 'h'}${a ? ' az' : ''}" style="aspect-ratio: ${VERTICAL.includes(f) ? '297 / 420' : '420 / 297'}"><img src="${lamina(k, f)}" alt="Plano enmarcado de un ${nombre(k)}, formato ${FORMATOS[f][0].toLowerCase()}"${i > 1 ? ' loading="lazy"' : ''}></div><figcaption class="cart"><b>${nombre(k)}</b>${COCHES[k].anio}<br>${FORMATOS[f][0]}<br>Papel ${a ? 'azul' : 'blanco'}</figcaption></figure>`).join(''));

// Flechas de las tres tiras
$$('[data-mueve]').forEach((b) => b.addEventListener('click', () => {
  const p = document.getElementById(b.dataset.mueve);
  p.scrollBy({ left: b.dataset.d * p.clientWidth * .62, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}));

// Elegir coche, formato y papel
$('#coches').innerHTML = ORDEN.map((k) => `<button type="button" data-coche="${k}"><i><img src="img/${k}_lat.svg" alt="" style="width: ${(COCHES[k].w / 2.4).toFixed(1)}%"></i><span>${nombre(k)}</span></button>`).join('');
$('#vistas').innerHTML = FORMATOS.map((f, i) => `<button type="button" data-formato="${i}"><i class="${VERTICAL.includes(i) ? 'de-pie' : ''}"><img alt=""></i><span>${f[0]}</span></button>`).join('');
// Las flechas de los coches se apagan al llegar a cada extremo
const tiraCoches = $('#coches'), [antes, despues] = $$('[data-mueve=coches]');
const topes = () => { antes.disabled = tiraCoches.scrollLeft < 2; despues.disabled = tiraCoches.scrollLeft > tiraCoches.scrollWidth - tiraCoches.clientWidth - 2; };
tiraCoches.addEventListener('scroll', topes, { passive: true }); addEventListener('resize', topes); topes();
const campos = $('#ficha').elements;
function pinta() {
  const { coche: k, formato: f, azul } = sel, v = VERTICAL.includes(f), marca = (b, on) => b.setAttribute('aria-pressed', on);
  const pon = (img, src) => { if (img.getAttribute('src') !== src) img.src = src; };
  $$('[data-coche]').forEach((b) => marca(b, b.dataset.coche === k));
  $$('[data-formato]').forEach((b, i) => { marca(b, i === f); b.firstChild.classList.toggle('az', azul); pon(b.querySelector('img'), lamina(k, i)); });
  $$('[data-papel]').forEach((b) => marca(b, (b.dataset.papel === 'a') === azul));
  const c = $('#cuadro'), img = c.firstChild;
  c.classList.toggle('az', azul); c.style.width = v ? 'min(480px, 78%)' : '100%'; c.style.aspectRatio = v ? '297 / 420' : '420 / 297';
  pon(img, lamina(k, f)); img.alt = `Plano de un ${nombre(k)}, ${FORMATOS[f][0].toLowerCase()}`;
  $('#texto-formato').textContent = FORMATOS[f][1];
  campos.formato.value = f; campos.papel.value = azul ? 'a' : 'b';
  pintaHueco();
}
function pintaHueco() {
  const h = $('#hueco'), t = campos.tamano.value, m = campos.marco.value;
  h.className = 'marco hueco' + (VERTICAL.includes(sel.formato) ? ' vert' : '') + (sel.azul ? ' az' : '') + (m === 'sin' ? ' sin' : '') + (t === 'A4' ? ' a4' : '');
  $('#hueco-coche').textContent = `${campos.marca.value} ${campos.modelo.value}`.trim() || 'Tu coche';
  $('#hueco-anio').textContent = campos.anio.value || 'Su año';
  $('#resumen').textContent = `${t} ${m} marco`;
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-coche],[data-formato],[data-papel]'); if (!b) return;
  const d = b.dataset;
  if (d.coche) sel.coche = d.coche; else if (d.formato) sel.formato = +d.formato; else sel.azul = d.papel === 'a';
  pinta();
});
$('#pedir-este').addEventListener('click', () => {
  const c = COCHES[sel.coche]; campos.marca.value = c.marca; campos.modelo.value = c.modelo; campos.anio.value = c.anio; pintaHueco();
});

// Fotos ampliadas (Escape cierra: lo hace <dialog>)
const visor = $('#visor'), fotos = $$('#fotos button'); let foto = 0;
const muestra = (i) => {
  foto = (i + fotos.length) % fotos.length; const o = fotos[foto].firstChild, d = visor.querySelector('img');
  d.src = o.src; d.alt = o.alt; visor.querySelector('span').textContent = fotos[foto].nextElementSibling.textContent;
};
fotos.forEach((b, i) => { b.setAttribute('aria-label', 'Ampliar: ' + b.nextElementSibling.textContent); b.addEventListener('click', () => { muestra(i); visor.showModal(); }); });
$$('[data-pasa]').forEach((b) => b.addEventListener('click', () => muestra(foto + +b.dataset.pasa)));
visor.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') muestra(foto - 1); if (e.key === 'ArrowRight') muestra(foto + 1); });
$('[data-cierra]').addEventListener('click', () => visor.close());
visor.addEventListener('close', () => fotos[foto].focus());

// Pedido: no hay servidor; abre WhatsApp o el correo con todo escrito y lo envía la persona
$('#ficha').addEventListener('input', (e) => {
  if (e.target.name === 'formato') { sel.formato = +e.target.value; pinta(); } else if (e.target.name === 'papel') { sel.azul = e.target.value === 'a'; pinta(); } else pintaHueco();
});
function mensaje() {
  const v = (n) => campos[n].value.trim();
  const l = [['Coche', [v('marca'), v('modelo'), v('version')].filter(Boolean).join(' ')], ['Año', v('anio')], ['Formato', FORMATOS[sel.formato][0]], ['Papel', sel.azul ? 'azul' : 'blanco'],
    ['Tamaño', `${v('tamano')}, ${v('marco')} marco`], ['Comentarios', v('notas')], ['Nombre', v('nombre')], ['Contacto', v('contacto')]];
  return 'Hola, quiero pedir un plano.\n\n' + l.filter((x) => x[1]).map((x) => x.join(': ')).join('\n');
}
$('#ficha').addEventListener('submit', (e) => {
  e.preventDefault(); const t = encodeURIComponent(mensaje());
  if (e.submitter?.value === 'correo') {
    location.href = `mailto:info@carplotter.com?subject=${encodeURIComponent('Quiero un plano')}&body=${t}`;
    $('#aviso').textContent = 'Se abre tu correo con el pedido escrito. Añade las fotos si tienes y envíalo.';
  } else {
    open(`https://wa.me/34614700294?text=${t}`, '_blank', 'noopener');
    $('#aviso').textContent = 'Se abre WhatsApp con el pedido escrito. Envíalo y mándame ahí las fotos si tienes.';
  }
});
pinta();
