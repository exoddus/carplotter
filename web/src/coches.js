// Los coches y sus diseños. Lo usan la web (web.js) y las páginas por modelo que se generan al compilar (modelos.js).
// Coche nuevo: una entrada aquí y, en public/img/, sus láminas (<clave>_1..6.svg y <clave>_lat.svg) y su imagen para
// compartir (og-<clave>.jpg, con herramientas/og.mjs).
// w: ancho del dibujo en mm a escala 1:20, para que guarden su tamaño real entre ellos. ruta: /coches/<ruta>/, no la cambies.
// Los textos están en castellano; sus traducciones, en src/textos/. t es el traductor (idioma.js).
// texto y datos: salen de la ficha técnica del propio plano. fotos: fotos reales de ese cuadro, si las hay.
// Título y texto junto a la ficha del pedido: con un coche de los de la web y con otro. El segundo es el que trae index.html.
export const PIDE = (t, k) => k ? [t('Pide tu {coche}', { coche: nombre(k) }), t('Si el tuyo es de otra versión o de otro año, dímelo y lo dibujo.')] : [t('¿No está el que buscas?'), t('Dime qué coche es y lo dibujo. Si no sabes la versión exacta, mándame una foto y lo vemos.')];
export const COCHES = {
  gt3: { marca: 'Porsche', modelo: '911 GT3 RS', anio: '2022', w: 231.1, ruta: 'porsche-911-gt3-rs',
    texto: 'Plano técnico del 911 GT3 RS de 2022, generación 992, dibujado a pluma por encargo.',
    datos: [['Motor', 'Bóxer de 6 cilindros, atmosférico'], ['Cilindrada', '3996 cm³'], ['Potencia', '525 CV a 8500 r/min'], ['Longitud', '4572 mm'], ['Batalla', '2457 mm'], ['Peso', '1450 kg']] },
  delta: { marca: 'Lancia', modelo: 'Delta HF Integrale', anio: '1992', w: 197.1, ruta: 'lancia-delta-hf-integrale',
    texto: 'Plano técnico del Delta HF Integrale Evoluzione Grupo A del Tour de Corse de 1992, dibujado a pluma por encargo.',
    datos: [['Motor', '4 cilindros en línea, turbo'], ['Cilindrada', '1995 cm³'], ['Potencia', '330 CV a 7000 r/min'], ['Longitud', '3900 mm'], ['Batalla', '2480 mm'], ['Peso', '1100 kg']] },
  850: { marca: 'Volvo', modelo: '850 T-5R', anio: '1995', w: 237.7, ruta: 'volvo-850-t-5r',
    texto: 'Plano técnico del 850 T-5R familiar de 1995, dibujado a pluma por encargo.',
    datos: [['Motor', '5 cilindros en línea, turbo'], ['Cilindrada', '2319 cm³'], ['Potencia', '240 CV a 5600 r/min'], ['Longitud', '4709 mm'], ['Batalla', '2664 mm'], ['Peso', '1468 kg']],
    fotos: [['estante-850', 'Plano completo de un Volvo 850 T-5R con marco negro, apoyado en un estante negro'], ['marco-850', 'Plano completo de un Volvo 850 T-5R enmarcado en negro, visto de frente sobre una mesa de madera'], ['detalle-parrilla', 'Neumático, faros y parrilla de un Volvo 850 T-5R dibujados con tinta negra, vistos muy de cerca']] },
  golf: { marca: 'Volkswagen', modelo: 'Golf R32', anio: '2002', w: 211.5, ruta: 'volkswagen-golf-r32',
    texto: 'Plano técnico del Golf R32 Mk4 de tres puertas, de 2002, dibujado a pluma por encargo.',
    datos: [['Motor', 'VR6 de 24 válvulas'], ['Cilindrada', '3189 cm³'], ['Potencia', '241 CV a 6250 r/min'], ['Longitud', '4149 mm'], ['Batalla', '2511 mm'], ['Peso', '1512 kg']] },
  127: { marca: 'Seat', modelo: '127', anio: '1972', w: 181.8, ruta: 'seat-127',
    texto: 'Plano técnico del 127 de dos puertas, primera serie, de 1972, dibujado a pluma por encargo.',
    datos: [['Motor', '4 cilindros, transversal'], ['Cilindrada', '903 cm³'], ['Potencia', '47 CV a 6200 r/min'], ['Longitud', '3595 mm'], ['Batalla', '2225 mm'], ['Peso', '705 kg']],
    fotos: [['estante-127', 'Plano azul de un Seat 127, delante y detrás, con marco de madera oscura en un estante, junto a una orquídea'], ['detalle-127', 'Seat 127 dibujado con tinta blanca sobre papel azul, con los tres bolígrafos usados encima']] },
  s60r: { marca: 'Volvo', modelo: 'S60 R', anio: '2004', w: 232.8, ruta: 'volvo-s60-r',
    texto: 'Plano técnico del S60 R de 2004, dibujado a pluma por encargo.',
    datos: [['Motor', '5 cilindros en línea, turbo'], ['Cilindrada', '2521 cm³'], ['Potencia', '300 CV a 5500 r/min'], ['Longitud', '4606 mm'], ['Batalla', '2715 mm'], ['Peso', '1637 kg']] },
  m3: { marca: 'BMW', modelo: 'M3 E30', anio: '1990', w: 219.5, ruta: 'bmw-m3-e30',
    texto: 'Plano técnico del M3 E30 Sport Evolution de 1990, la serie de 600 unidades, dibujado a pluma por encargo.',
    datos: [['Motor', 'S14, 4 cilindros en línea, 16 válvulas'], ['Cilindrada', '2467 cm³'], ['Potencia', '238 CV a 7000 r/min'], ['Longitud', '4345 mm'], ['Batalla', '2562 mm'], ['Peso', '1200 kg']] },
  f40: { marca: 'Ferrari', modelo: 'F40', anio: '1987', w: 220, ruta: 'ferrari-f40',
    texto: 'Plano técnico del F40 de 1987, primera serie, dibujado a pluma por encargo.',
    datos: [['Motor', 'V8 a 90°, central, dos turbos'], ['Cilindrada', '2936 cm³'], ['Potencia', '478 CV a 7000 r/min'], ['Longitud', '4358 mm'], ['Batalla', '2450 mm'], ['Velocidad máxima', '324 km/h']] },
  countach: { marca: 'Lamborghini', modelo: 'Countach LP400', anio: '1974', w: 208.1, ruta: 'lamborghini-countach-lp400',
    texto: 'Plano técnico del Countach LP400 «Periscopio» de 1974, con carrocería de Bertone, dibujado a pluma por encargo.',
    datos: [['Motor', 'V12 a 60°, central'], ['Cilindrada', '3929 cm³'], ['Potencia', '375 CV a 8000 r/min'], ['Longitud', '4140 mm'], ['Batalla', '2450 mm'], ['Peso', '1300 kg']] },
  r4: { marca: 'Renault', modelo: '4 GTL', anio: '1984', w: 185.5, ruta: 'renault-4-gtl',
    texto: 'Plano técnico del Renault 4 GTL de cinco puertas, de 1984, dibujado a pluma por encargo.',
    datos: [['Motor', '4 cilindros, longitudinal'], ['Cilindrada', '1108 cm³'], ['Potencia', '34 CV a 4000 r/min'], ['Longitud', '3668 mm'], ['Batalla', '2401 mm a la izquierda, 2449 a la derecha'], ['Peso', '720 kg']] },
  supra: { marca: 'Toyota', modelo: 'Supra RZ', anio: '1993', w: 229, ruta: 'toyota-supra-rz',
    texto: 'Plano técnico del Supra RZ de 1993, cuarta generación (JZA80), dibujado a pluma por encargo.',
    datos: [['Motor', '2JZ-GTE, 6 cilindros en línea, dos turbos'], ['Cilindrada', '2997 cm³'], ['Potencia', '280 CV a 5600 r/min'], ['Longitud', '4520 mm'], ['Batalla', '2550 mm'], ['Peso', '1490 kg']] },
  gti: { marca: 'Volkswagen', modelo: 'Golf GTI Mk1', anio: '1976', w: 185.5, ruta: 'volkswagen-golf-gti-mk1',
    texto: 'Plano técnico del primer Golf GTI, de 1976 y tres puertas, dibujado a pluma por encargo.',
    datos: [['Motor', '4 cilindros, transversal, inyección'], ['Cilindrada', '1588 cm³'], ['Potencia', '110 CV a 6100 r/min'], ['Longitud', '3725 mm'], ['Batalla', '2400 mm'], ['Cambio', 'Manual de 4 velocidades']] },
  s1: { marca: 'Audi', modelo: 'Sport Quattro S1 E2', anio: '1985', w: 215.8, ruta: 'audi-sport-quattro-s1-e2',
    texto: 'Plano técnico del Sport Quattro S1 E2 que ganó el Rally de Sanremo de 1985, con Röhrl y Geistdörfer, dibujado a pluma por encargo.',
    datos: [['Motor', '5 cilindros en línea, 20 válvulas, turbo'], ['Cilindrada', '2110 cm³'], ['Potencia', '476 CV a 7500 r/min'], ['Longitud', '4240 mm'], ['Batalla', '2224 mm'], ['Peso', '1090 kg']] },
  '787b': { marca: 'Mazda', modelo: '787B', anio: '1991', w: 238.1, ruta: 'mazda-787b',
    texto: 'Plano técnico del 787B número 55, ganador de las 24 Horas de Le Mans de 1991, dibujado a pluma por encargo.',
    datos: [['Motor', 'R26B, rotativo de 4 rotores'], ['Cilindrada', '4 × 654 cm³'], ['Potencia', '700 CV a 9000 r/min'], ['Longitud', '4782 mm'], ['Batalla', '2662 mm'], ['Peso', '830 kg']] },
  mini: { marca: 'Morris', modelo: 'Mini Cooper S', anio: '1965', w: 155, ruta: 'morris-mini-cooper-s',
    texto: 'Plano técnico del Mini Cooper S 1275 de 1965, primera serie y volante a la derecha, dibujado a pluma por encargo.',
    datos: [['Motor', '4 cilindros, transversal'], ['Cilindrada', '1275 cm³'], ['Potencia', '79 CV a 5800 r/min'], ['Longitud', '3055 mm'], ['Batalla', '2035 mm'], ['Peso', '620 kg']] },
  r5: { marca: 'Renault', modelo: '5 Turbo', anio: '1981', w: 189.6, ruta: 'renault-5-turbo',
    texto: 'Plano técnico del Renault 5 Turbo de Ragnotti y Andrié, ganador del Rally de Montecarlo de 1981, dibujado a pluma por encargo.',
    datos: [['Motor', '4 cilindros, central trasero, turbo'], ['Cilindrada', '1397 cm³'], ['Categoría', 'Grupo 4'], ['Longitud', '3664 mm'], ['Batalla', '2430 mm'], ['Peso', '900 kg']] }
};
// Orden de la fila de /coches/ y de la balda de «Otros coches»
export const ORDEN = ['gt3', 's1', 'f40', 'delta', '787b', 'm3', 'countach', 'mini', 'supra', 'r5', 'gti', '127', 'r4', '850', 'golf', 's60r'];
export const V = '?v=2'; // súbelo al cambiar las láminas: el navegador las guarda una hora
export const nombre = (k) => `${COCHES[k].marca} ${COCHES[k].modelo}`;
/** La tira de coches sobre la balda. En /coches/ el clic elige (web.js); en las páginas de modelo, los enlaces llevan a los otros.
 * raiz: donde están las imágenes; casa: la portada en el idioma de la página. */
export const balda = (raiz, claves = ORDEN, casa = raiz) => claves.map((k) => `<a href="${casa}${COCHES[k].ruta}/" data-coche="${k}"><i style="--w: ${(COCHES[k].w / 2.5).toFixed(1)}%"><img src="${raiz}img/${k}_lat.svg${V}" alt="" loading="lazy"></i><span>${nombre(k)}</span></a>`).join('');
export const EPOCA = (anio) => anio < 1980 ? 'cla' : anio < 2000 ? 'ochenta' : 'mod';
const ancho = (k) => `${(COCHES[k].w / 2.4).toFixed(1)}%`; // la silueta a escala: 240 mm llenan la ficha
export const silueta = (raiz, k) => `<img src="${raiz}img/${k}_lat.svg${V}" alt="" loading="lazy" style="width: ${ancho(k)}">`;
/** La fila de fichas de /coches/: el clic elige (web.js), con época y marca para los filtros. */
export const fichas = (raiz, claves = ORDEN, casa = raiz) => claves.map((k) => { const c = COCHES[k]; return `<a href="${casa}${c.ruta}/" data-coche="${k}" data-epoca="${EPOCA(c.anio)}" data-marca="${c.marca}"><i>${silueta(raiz, k)}</i><span>${c.marca} · ${c.anio}</span><b>${c.modelo}</b></a>`; }).join('');
export const FORMATOS = [
  ['Perfil', 'El coche de lado y nada más.'], ['Perfil con medidas', 'De lado, con cotas y cuatro datos del motor.'], ['Desde arriba', 'La planta, en vertical.'],
  ['Delante y detrás', 'Las dos caras, una sobre otra.'], ['Plano completo', 'Todas las vistas, cotas y ficha técnica.'], ['La rueda', 'La llanta en grande y el coche en pequeño.']
];
// Los cuadros de la pared: coche, formato, papel azul. El hueco es fijo: uno grande, uno apaisado y dos verticales.
// Se ven como imagen (public/img/pared-<clave>_<n>.webp, trazo negro sobre transparente) porque el vector tarda en pintarse; al ampliar se abre el vector.
// Dónde escribe la matrícula herramientas/laminas.py en cada formato: x, y (línea base), tamaño en mm, alineación y si es el campo del cajetín
export const MATRICULA = [[375, 217, 6, 'end'], [30, 273, 5.2, 'start'], [148.5, 397, 6, 'middle'], [252, 385, 7, 'end'], [301.5, 265.6, 2.7, 'start', true], [260.5, 385, 5.5, 'end']];
export const PARED = [['delta', 4, 1], ['gt3', 0, 0], ['850', 2, 0], ['golf', 5, 1]];
/** Nombre de una lámina, para el texto alternativo. */
export const titulo = (t, k, f) => t('Plano de un {coche}, {formato}', { coche: nombre(k), formato: t(FORMATOS[f][0]).toLowerCase() });
export const pared = (raiz, t) => PARED.map(([k, f, a], i) => `<button type="button" data-obra class="marco${a ? ' az' : ''}"><img src="${raiz}img/pared-${k}_${f + 1}.webp" alt="${titulo(t, k, f)}"${i ? '' : ' fetchpriority="high"'}></button>`).join('');
/** Un dato de la ficha técnica: las medidas valen igual en todos los idiomas. */
export const dato = (t, v) => {
  const p = v.match(/^(\d+) CV a (\d+) r\/min$/);
  return p ? t('{cv} CV a {rpm} r/min', { cv: p[1], rpm: p[2] }) : /^\d+ (mm|kg|cm³|km\/h)$/.test(v) ? v : t(v);
};
