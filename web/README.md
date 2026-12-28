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
