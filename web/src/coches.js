// Los coches y sus diseños. Lo usan la web (web.js) y las páginas por modelo que se generan al compilar (modelos.js).
// Coche nuevo: una entrada aquí y, en public/img/, sus láminas (<clave>_1..6.svg y <clave>_lat.svg) y su imagen para
// compartir (og-<clave>.jpg, con herramientas/og.mjs).
// w: ancho del dibujo en mm a escala 1:20, para que guarden su tamaño real entre ellos. ruta: /coches/<ruta>/, no la cambies.
// texto y datos: salen de la ficha técnica del propio plano. fotos: fotos reales de ese cuadro, si las hay.
// Título y texto junto a la ficha del pedido: con un coche de los de la web y con otro. El segundo es el que trae index.html.
export const PIDE = (k) => k ? [`Pide tu ${nombre(k)}`, 'Si el tuyo es de otra versión o de otro año, dímelo y lo dibujo.'] : ['¿No está el que buscas?', 'Dime qué coche es y lo dibujo. Si no sabes la versión exacta, mándame una foto y lo vemos.'];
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
    datos: [['Motor', '5 cilindros en línea, turbo'], ['Cilindrada', '2521 cm³'], ['Potencia', '300 CV a 5500 r/min'], ['Longitud', '4606 mm'], ['Batalla', '2715 mm'], ['Peso', '1637 kg']] }
};
export const ORDEN = ['gt3', 'delta', '850', 'golf', '127', 's60r'];
export const V = '?v=2'; // súbelo al cambiar las láminas: el navegador las guarda una hora
export const nombre = (k) => `${COCHES[k].marca} ${COCHES[k].modelo}`;
/** La tira de coches sobre la balda. En /coches/ el clic elige (web.js); en las páginas de modelo, los enlaces llevan a los otros. */
export const balda = (raiz, claves = ORDEN) => claves.map((k) => `<a href="${raiz}${COCHES[k].ruta}/" data-coche="${k}"><i style="--w: ${(COCHES[k].w / 2.5).toFixed(1)}%"><img src="${raiz}img/${k}_lat.svg${V}" alt="" loading="lazy"></i><span>${nombre(k)}</span></a>`).join('');
export const FORMATOS = [
  ['Perfil', 'El coche de lado y nada más.'], ['Perfil con medidas', 'De lado, con cotas y cuatro datos del motor.'], ['Desde arriba', 'La planta, en vertical.'],
  ['Delante y detrás', 'Las dos caras, una sobre otra.'], ['Plano completo', 'Cuatro vistas, cotas y ficha técnica.'], ['La rueda', 'La llanta en grande y el coche en pequeño.']
];
// Los cuadros de la pared: coche, formato, papel azul. El hueco es fijo: uno grande, uno apaisado y dos verticales.
// Se ven como imagen (public/img/pared-<clave>_<n>.webp, trazo negro sobre transparente) porque el vector tarda en pintarse; al ampliar se abre el vector.
export const PARED = [['delta', 4, 1], ['gt3', 0, 0], ['850', 2, 0], ['golf', 5, 1]];
export const pared = (raiz) => PARED.map(([k, f, a], i) => `<button type="button" data-obra class="marco${a ? ' az' : ''}"><img src="${raiz}img/pared-${k}_${f + 1}.webp" alt="Plano de un ${nombre(k)}, ${FORMATOS[f][0].toLowerCase()}"${i ? '' : ' fetchpriority="high"'}></button>`).join('');
