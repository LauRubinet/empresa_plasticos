# Plastiseal Industrial – sitio web optimizado para AEO

## Estructura
```
public/                      ← lo que se sube al hosting
  index.html                 HTML5 semántico + JSON-LD (@graph) + contenido estático
  favicon.svg  robots.txt  sitemap.xml  llms.txt
  assets/css/styles.min.css
  assets/js/data.min.js  art.min.js  app.min.js  viewer3d.min.js
src/                         ← código fuente editable
  index.template.html  build.mjs  package.json
  css/styles.css   js/data.js  art.js  app.js  viewer3d.js
```

## Antes de publicar (importante)
1. **Dominio**: los archivos de `public/` usan el marcador `https://TU-DOMINIO.com`. Reemplázalo ejecutando:
   ```
   cd src && npm install && node build.mjs https://www.tu-dominio.com
   ```
   (o busca y reemplaza `https://TU-DOMINIO.com` en `index.html`, `sitemap.xml`, `robots.txt` y `llms.txt`).
2. **Datos reales**: captura teléfono, correo, WhatsApp, dirección y datos de "nosotros" en `src/js/data.js` (objeto `CONFIG`) y vuelve a compilar. El JSON-LD agrega solos `telephone`, `email`, `contactPoint` y `address` (y el tipo `LocalBusiness`) cuando existan.
3. **Imagen**: agrega una fotografía real (`CONFIG.heroImg`) y, cuando la tengas, una etiqueta `og:image` en `src/index.template.html`.

## Qué se optimizó para AEO
- **Contenido visible sin JavaScript**: catálogo (60 productos), servicios, 12 fichas técnicas y FAQ van en el HTML; antes todo se generaba con JS.
- **JSON-LD**: Organization, WebSite, WebPage (speakable), FAQPage (15 preguntas), DefinedTermSet (12 materiales), Service (6) y Product (60, sin precios).
- **Fuente única**: la FAQ visible y el FAQPage se generan del mismo texto, siempre coinciden.
- **Respuestas directas**: preguntas en `h3`, respuesta en las primeras líneas, y un bloque de "datos clave".
- **Señales técnicas**: canonical, hreflang es-MX, meta robots con `max-snippet`, Open Graph, `robots.txt` (permite rastreadores de IA), `sitemap.xml`, `llms.txt`.
- **Rendimiento**: CSS/JS/HTML minificados, scripts con `defer`, Three.js sólo se carga al llegar a la sección 3D.
- **Sin precios ni cifras inventadas**: todo el texto proviene del contenido original del sitio.
