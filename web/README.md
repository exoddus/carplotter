# Web de coches de drawn by pen

Vive en https://drawnbypen.com/coches/: toda la web cuelga de `/coches/` (`base` en `vite.config.js`, `RAIZ` en `servidor.js`). El servidor que tenga delante debe pasar la ruta entera, sin quitar el prefijo.

Vite compila la página en `dist/` y un servidor Node pequeño (Express) la sirve. Necesita Node 22.12 o posterior (o 20.19).

| Orden | Qué hace |
|---|---|
| `npm install` | Instala las dependencias |
| `npm run dev` | Abre la web en `http://localhost:8123/coches/` y recarga al guardar |
| `npm run build` | Compila en `dist/` |
| `npm start` | Sirve `dist/` en `http://127.0.0.1:3000/coches/` |

`npm start` lee estas variables:

- `PORT` (3000) y `HOST` (127.0.0.1, solo accesible desde el propio servidor).
- `WEBSTATS_URL` (`http://127.0.0.1:3400`): adónde van los eventos de uso; `off` los apaga.
- `DOMINIO` (`drawnbypen.com`): dominio de la web. Los eventos que llegan desde otro cuentan como pruebas.

Los eventos de uso (`src/uso.js` → `POST /api/track`) dicen qué se elige, se amplía y se pide. No usan cookies ni
incluyen nada de lo que se escribe en la ficha.

- `index.html`: la página.
- `src/`: estilos y código.
- `public/img/`: láminas y fotos.
- `public/video/`: el vídeo del proceso, en apaisado y en vertical para el móvil, con su primer fotograma.
- `servidor.js`: el servidor.
- `herramientas/`: scripts que generan las láminas. No hacen falta en el servidor.

## Cómo está hecha

- **Marca:** es una sección de drawn by pen. La cabecera, el menú y el pie repiten los del estudio, que es otra aplicación: si cambian allí, hay que cambiarlos aquí. El logo de la cabecera y del pie son los trazos de `src/seo/logo.ts` del estudio. Letras en `public/fonts/` (Instrument Serif y Manrope).
- **Coches:** `COCHES` y `ORDEN` en `src/coches.js`. Cada coche necesita `public/img/<clave>_1.svg` a `_6.svg` (un archivo por diseño), `<clave>_lat.svg` para la balda y `og-<clave>.jpg` para compartir (`herramientas/og.mjs`). Las láminas las genera `herramientas/laminas.py` a partir de los planos (necesita las letras de Windows). En la balda van de seis en seis por fila, en el orden de `ORDEN`; en móvil, en una sola fila que se desliza. Al cambiar láminas, sube `V`. Los diseños son `FORMATOS`, en `src/web.js`.
- **Páginas por modelo:** `/coches/<ruta>/` se genera al compilar (`modelos.js`) con las partes de `index.html` marcadas con `<!--nombre-->`. Un coche nuevo en `COCHES` tiene su página y entra en `/coches/sitemap.xml` sin hacer nada más. No cambies la `ruta` de uno publicado: se perdería su posición en los buscadores.
- **Idiomas:** castellano en `/coches/`, catalán en `/coches/ca/` e inglés en `/coches/en/`, con las mismas rutas detrás. El castellano se escribe en `index.html` y en el código (dentro de `t('…')`) y es la clave de cada traducción, en `src/textos/ca.js` y `en.js`. Al cambiar o añadir un texto hay que cambiar también su clave: si falta alguna, `npm run build` se para y dice cuál. El idioma sale de la URL; `localStorage.og_lang`, compartida con el estudio, solo recuerda lo elegido en el selector. Los eventos de uso van siempre en castellano, con el idioma en `open`. Los rótulos de las láminas están en castellano en los tres.
- **Papel:** blanco, crema y azul (`PAPELES` en `src/web.js`; colores `--papel-crema` y `--papel-azul` en `src/estilo.css`). Las láminas son de tinta negra; sobre azul se invierten a blanco. Para añadir otro: `PAPELES`, `visteDe`, la muestra en `index.html`, la opción del formulario y su color.
- **Marco:** negro, madera oscura, madera clara o sin marco (`MARCOS`).
- **Configurador en móvil (hasta 820 px):** el cuadro, «Pedir», los diseños, el papel y el marco tienen que caber en una pantalla sin hacer scroll, también a 375 × 553. `--h` reserva el mismo alto para cuadros verticales y apaisados, para que nada salte.
- **Pedido:** junto a la ficha se ve el cuadro elegido; si la marca y el modelo no son de un coche de `COCHES`, sale el marco con lo escrito (`pintaHueco` en `src/web.js`).
- **Solicitudes:** «Enviar solicitud» guarda la ficha con `guarda` (`src/web.js`) en `POST /api/solicitudes`, que es del estudio (`drawnbypen-studio`): se consulta en su administración y avisa por Telegram. Sin el estudio delante sale el error y queda WhatsApp, que también deja copia.
- **Precios:** la web no los enseña; se dan al contestar el pedido.
- **Buscadores:** título, descripción, canonical y datos estructurados en `index.html`. El sitemap propio (`/coches/sitemap.xml`) se anuncia en el `robots.txt` del estudio.

## Desplegar en un VPS de OVH

Para Debian o Ubuntu con acceso `sudo`. Antes, apunta el dominio a la IP del servidor (registro A en la zona DNS) y comprueba que `node -v` da 22.12 o más.

**1. Descargar y compilar**

```bash
sudo apt install -y git nginx
sudo mkdir -p /var/www/carplotter
sudo chown $USER /var/www/carplotter
git clone https://github.com/exoddus/carplotter.git /var/www/carplotter
cd /var/www/carplotter/web
npm ci
npm run build
```

**2. Dejarla siempre en marcha**

```bash
sudo cp despliegue/carplotter.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now carplotter
curl -I http://127.0.0.1:3000/coches/
```

Tiene que responder `200 OK`. Si no, `sudo journalctl -u carplotter -n 50` dice por qué. Si el puerto 3000 ya está ocupado, cámbialo en el `.service` y en `nginx.conf`.

**3. Dominio y HTTPS**

Cambia `TU-DOMINIO` en la copia de nginx antes de activarla.

```bash
sudo cp despliegue/nginx.conf /etc/nginx/sites-available/carplotter
sudo nano /etc/nginx/sites-available/carplotter
sudo ln -s /etc/nginx/sites-available/carplotter /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx
```

**Actualizar**

```bash
cd /var/www/carplotter && git pull
cd web && npm ci && npm run build
sudo systemctl restart carplotter
```
