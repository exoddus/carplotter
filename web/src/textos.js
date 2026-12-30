// El idioma de la página y su traductor, en el navegador. Los textos que usa el código vienen en la propia página
// (<script id="textos">, lo pone modelos.js). El idioma sale de la URL, como en el estudio: og_lang solo recuerda lo
// elegido en el selector, y a quien eligió otro y entra en una dirección en castellano se le lleva a la suya.
import { IDIOMAS, traductor } from './idioma.js';

export const LANG = document.documentElement.lang;
const caja = document.getElementById('textos');
export const t = traductor(caja && JSON.parse(caja.textContent));

let guardado = null;
try { guardado = localStorage.getItem('og_lang'); } catch {}
export const seVa = LANG === 'es' && guardado !== 'es' && IDIOMAS.includes(guardado);
if (seVa) location.replace(document.querySelector(`.idiomas a[lang="${guardado}"]`).pathname + location.search + location.hash);

document.querySelectorAll('.idiomas a').forEach((a) => a.addEventListener('click', () => { try { localStorage.setItem('og_lang', a.lang); } catch {} }));
