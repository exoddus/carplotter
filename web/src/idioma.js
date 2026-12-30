// Idiomas. El castellano se escribe directamente en index.html y en el código, y es la clave de cada traducción:
// src/textos/ca.js y en.js llevan { 'texto en castellano': 'traducción' }. Al compilar, modelos.js falla si falta alguna.
export const IDIOMAS = ['es', 'ca', 'en'];
/** Traductor de un idioma: t('Plano de un {coche}', { coche }). Sin diccionario, castellano. */
export const traductor = (textos, falta = (s) => s) => (s, v = {}) => (!textos ? s : Object.hasOwn(textos, s) ? textos[s] : falta(s)).replace(/\{(\w+)\}/g, (m, n) => v[n] ?? m);
