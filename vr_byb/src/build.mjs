/*
  Plastiseal Industrial – compilador del sitio (AEO)
  Uso:   node build.mjs https://www.tu-dominio.com
  Salida: ../public  (carpeta lista para subir al hosting)

  Qué hace:
  1. Lee js/data.js (catálogo, materiales, servicios, CONFIG).
  2. Pre-renderiza en HTML estático todo el contenido que antes sólo existía vía JavaScript
     (catálogo, servicios, fichas técnicas, FAQ) para que buscadores y motores de respuesta lo lean sin ejecutar JS.
  3. Genera el JSON-LD (@graph) y las preguntas frecuentes a partir de la misma fuente, de modo que
     el marcado estructurado SIEMPRE coincide con el texto visible.
  4. Minifica HTML, CSS y JS y crea robots.txt, sitemap.xml, llms.txt y favicon.svg.
*/
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import CleanCSS from 'clean-css';
import { minify as terser } from 'terser';
import { minify as htmlMin } from 'html-minifier-terser';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(ROOT, '..', 'public');
const SITE = (process.argv[2] || process.env.SITE_URL || 'https://TU-DOMINIO.com').replace(/\/+$/, '');
const TODAY = new Date().toISOString().slice(0, 10);
const YEAR = new Date().getFullYear();

const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const write = (p, c) => { const f = path.join(OUT, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, c); };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- 1. Datos ---------- */
const D = vm.runInNewContext(read('js/data.js') +
  ';({CONFIG,MAT,MAT_KEYS,CATS,PRODUCTS,FEATURED,ADV,SERV,SERV_MATS})');
const { CONFIG, MAT, MAT_KEYS, CATS, PRODUCTS, FEATURED, ADV, SERV, SERV_MATS } = D;
const byId = id => PRODUCTS.find(p => p.id === id);
const PEND = '<span class="pend">Por confirmar</span>';
const ID = {
  org: `${SITE}/#organization`, web: `${SITE}/#website`, page: `${SITE}/#webpage`,
  faq: `${SITE}/#faq`, mats: `${SITE}/#materiales`
};

/* ---------- 2. HTML estático (espejo del que genera app.js) ---------- */
const icon = d => `<div class="ic"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg></div>`;
const advHTML = ADV.map((a, i) => `<div class="c reveal" style="--i:${i}">${icon(a[2])}<h3>${esc(a[0])}</h3><p>${esc(a[1])}</p></div>`).join('');
const srvHTML = SERV.map((s, i) => `<div class="s reveal" style="--i:${i}">${icon(s[2])}<h3>${esc(s[0])}</h3><p>${esc(s[1])}</p></div>`).join('');
const smatHTML = SERV_MATS.map(m => `<button data-mat="${m[1]}">${esc(m[0])}</button>`).join('');

const card = p => `<article class="card"><div class="art"><span class="tag">${esc(CATS[p.cat].n)}</span><div class="ov"><b>Aplicaciones</b>${esc(p.apps)}</div></div>` +
  `<div class="bd"><h3>${esc(p.name)}</h3><p>${esc(p.desc)}</p><div class="mats">${p.mats.map(k => `<span>${esc(MAT[k].s)}</span>`).join('')}</div></div>` +
  `<div class="ft"><a class="btn btn-y btn-s" href="#cotizador" data-go="cotizador">Cotizar</a></div></article>`;
const featHTML = FEATURED.map(byId).filter(Boolean).map(card).join('');
const gridHTML = PRODUCTS.map(card).join('');

const N = CONFIG.nosotros || {};
const factsHTML = [['Fundación', N.fundacion], ['Certificaciones', N.certificaciones], ['Instalaciones', N.instalaciones], ['Clientes', N.clientes]]
  .map(f => `<div class="fact"><small>${f[0]}</small><b>${f[1] ? esc(f[1]) : 'Por confirmar'}</b></div>`).join('');

const keyfacts = `<dl class="keyfacts reveal" aria-label="Datos clave de Plastiseal Industrial">` + [
  ['Razón social', 'Plastiseal Industrial S.A. de C.V.'],
  ['Actividad', 'Fabricación, comercialización y distribución de plásticos de ingeniería, hules, empaques industriales, acrílicos y policarbonatos'],
  ['Categorías de producto', `Plásticos; acrílico y policarbonato; hules y empaques (${PRODUCTS.length} productos en el catálogo)`],
  ['Modalidad de fabricación', 'Según muestra, croquis o dibujo que proporcione el cliente'],
  ['Uso principal', 'Piezas para mantenimiento preventivo y correctivo de equipos industriales'],
  ['Materiales', MAT_KEYS.map(k => MAT[k].s).join(', ')],
  ['Cotización', 'Sin compromiso. El sitio no publica precios: cada pieza se cotiza según material, medidas y cantidad']
].map(r => `<div><dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd></div>`).join('') + `</dl>`;

const li = a => a.map(x => `<li>${esc(x)}</li>`).join('');
const fichaHTML = k => {
  const m = MAT[k];
  const rows = ['Densidad', 'Dureza', 'Resistencia a la tracción', 'Resistencia al impacto / desgaste', 'Temperatura de trabajo', 'Tolerancias de fabricación']
    .map(r => `<tr><td>${r}</td><td>Consultar con Plastiseal</td></tr>`).join('') + `<tr><td>Color</td><td>${esc(m.col)}</td></tr>`;
  return `<article class="ficha" id="ficha-${k}"><h3>${esc(m.s)}</h3><p class="sub">${esc(m.n)}</p>` +
    `<div class="fg"><div class="fb"><h4>¿Qué es?</h4><p>${esc(m.que)}</p></div><div class="fb"><h4>¿Para qué sirve?</h4><p>${esc(m.sirve)}</p></div>` +
    `<div class="fb"><h4>Características principales</h4><ul>${li(m.car)}</ul></div><div class="fb"><h4>Aplicaciones industriales</h4><ul>${li(m.apps)}</ul></div>` +
    `<div class="fb w"><h4>Resistencia química y térmica</h4><p>${esc(m.res)}</p></div>` +
    `<div class="fb w"><h4>Propiedades físicas, mecánicas y datos técnicos</h4><p style="margin-bottom:10px">Los valores dependen del grado y del proveedor. Para evitar datos incorrectos, no se publican cifras sin confirmación: solicita la ficha técnica oficial.</p><table><tbody>${rows}</tbody></table></div>` +
    `<div class="fb w"><h4>Presentaciones disponibles</h4><p>${esc(m.pres)}</p></div></div></article>`;
};
const fichasHTML = MAT_KEYS.map(fichaHTML).join('');

const v = x => x ? esc(x) : PEND;
const cinfoHTML = `<div><small>Ubicación</small><span>${v(CONFIG.direccion)}</span></div><div><small>Teléfono</small><span>${v(CONFIG.telefono)}</span></div>` +
  `<div><small>Correo</small><span>${v(CONFIG.correo)}</span></div><div><small>Horarios</small><span>${v(CONFIG.horario)}</span></div>` +
  `<div style="grid-column:1/-1"><small>WhatsApp</small><span>${CONFIG.whatsapp ? esc(CONFIG.whatsapp) : PEND}</span></div>`;

/* ---------- 3. Preguntas frecuentes (fuente única: HTML visible + FAQPage) ---------- */
const cat = k => CATS[k].n;
const FAQ = [
  ['¿Qué es Plastiseal Industrial?',
    'Plastiseal Industrial S.A. de C.V. es una empresa que fabrica, comercializa y distribuye plásticos de ingeniería, hules, empaques industriales, acrílicos y policarbonatos. Entrega los pedidos según muestra o dibujo y ofrece cotización sin compromiso.'],
  ['¿Qué productos fabrica y distribuye Plastiseal Industrial?',
    `El catálogo tiene ${PRODUCTS.length} productos en tres categorías: ${cat('plasticos')} (placas, perfiles, sufrideras, resina y empaques de PTFE), ${cat('acrilico')} (mamparas, exhibidores, guardas, cajas, señalización y letras) y ${cat('hules')} (o-rings, retenes, empaques hidráulicos y neumáticos, fuelles, láminas y recubrimiento de rodillos).`],
  ['¿Fabrican piezas según muestra o dibujo?',
    'Sí. Se fabrica según la muestra, el croquis o el plano que envíe el cliente. En el cotizador se pueden adjuntar fotografías, dibujos o planos, y describir la aplicación, el medio de trabajo y la temperatura.'],
  ['¿Cómo solicito una cotización?',
    'En la sección Cotizador se elige el producto o se describe el proyecto, se indican medidas, cantidad y datos de contacto, y se genera una solicitud organizada para enviarla a Plastiseal. El cotizador no calcula precios: el equipo comercial responde con su propuesta, sin compromiso.'],
  ['¿Qué archivos puedo adjuntar al pedir una cotización?',
    'Se aceptan imágenes, PDF y archivos de dibujo DWG, DXF y STEP/STP: hasta 8 archivos de máximo 10 MB cada uno.'],
  ['¿El sitio muestra precios?',
    'No. El precio de cada pieza depende del material, las medidas y la cantidad, por lo que se cotiza de forma individual. Genera una solicitud y el equipo de Plastiseal enviará una cotización formal sin compromiso.'],
  ['¿Qué materiales manejan?',
    `Se trabaja con ${MAT_KEYS.map(k => MAT[k].s).join(', ')}. Cada uno tiene una ficha técnica con características, aplicaciones, resistencia química y térmica, y presentaciones disponibles.`],
  ['¿Qué es el PTFE y para qué sirve?',
    `${MAT.ptfe.que} ${MAT.ptfe.sirve} Se usa en ${MAT.ptfe.apps.map(a => a.toLowerCase()).join(', ')}.`],
  ['¿Qué es el UHMWPE y dónde se utiliza?',
    `${MAT.uhmwpe.que} ${MAT.uhmwpe.sirve} Se usa en ${MAT.uhmwpe.apps.map(a => a.toLowerCase()).join(', ')}.`],
  ['¿Cuál es la diferencia entre hule nitrilo (NBR) y vitón (FKM)?',
    'El nitrilo tiene buena resistencia a aceites y combustibles, buena resistencia a la abrasión y es más económico, pero resiste menos el ozono y la intemperie. El vitón ofrece alta resistencia térmica, excelente resistencia a aceites y a muchos químicos y buena resistencia al ozono, con un costo mayor. Se elige vitón cuando el nitrilo no soporta la temperatura o el medio.'],
  ['¿Qué material conviene para empaques y sellos hidráulicos?',
    'El poliuretano se usa en sellos de pistón y vástago por su alta resistencia a la abrasión, al desgarre y a la extrusión; el nitrilo se usa para sellar sistemas con aceites derivados del petróleo. La elección final depende del medio, la temperatura y la presión: conviene confirmarla con Plastiseal.'],
  ['¿Qué elastómero se recomienda para alta temperatura?',
    'El vitón (FKM) destaca por su alta resistencia térmica y el silicón (VMQ) por su muy amplio rango de temperatura, incluso en frío. El silicón no es recomendable con aceites y combustibles ni en abrasión intensa. Consulta el grado y el rango de temperatura con Plastiseal.'],
  ['¿Cuál es la diferencia entre acrílico y policarbonato?',
    'El acrílico (PMMA) ofrece alta transparencia y es fácil de cortar, grabar y pulir; se usa en exhibidores, mamparas y señalización. El policarbonato (PC) tiene muy alta resistencia al impacto, es ligero y se puede cortar, perforar y doblar; se usa en guardas y protecciones para maquinaria.'],
  ['¿Fabrican piezas para mantenimiento preventivo y correctivo?',
    'Sí. Se fabrican empaques hidráulicos y neumáticos, piezas especiales de hule sobre medida, guardas para maquinaria y transportadores, y placas y perfiles de plásticos de ingeniería para desgaste, deslizamiento y maquinado.'],
  ['¿Dónde consulto densidad, dureza y otros datos técnicos?',
    'En la sección Fichas técnicas se describe cada material de forma cualitativa. Los valores numéricos (densidad, dureza, resistencia a la tracción, temperatura de trabajo y tolerancias) dependen del grado y del proveedor, por lo que se confirman con Plastiseal y se puede solicitar la ficha técnica oficial.']
];
const faqHTML = FAQ.map(f => `<div class="faq-i reveal"><h3>${esc(f[0])}</h3><p class="faq-a">${esc(f[1])}</p></div>`).join('');

/* ---------- 4. JSON-LD ---------- */
const TITLE = 'Plastiseal Industrial | Plásticos, hules y empaques industriales';
const DESC = 'Plastiseal Industrial S.A. de C.V.: fabricación y distribución de plásticos de ingeniería, hules, empaques industriales, acrílicos y policarbonatos sobre muestra o dibujo. Catálogo, fichas técnicas y cotización sin compromiso.';
const prodId = p => `${SITE}/#producto-${p.id}`;

const org = {
  '@type': 'Organization', '@id': ID.org,
  name: 'Plastiseal Industrial', legalName: CONFIG.empresa || 'Plastiseal Industrial S.A. de C.V.',
  url: `${SITE}/`,
  logo: { '@type': 'ImageObject', url: `${SITE}/favicon.svg` },
  description: 'Fabricación, comercialización y distribución de plásticos de ingeniería, hules, empaques industriales, acrílicos y policarbonatos.',
  slogan: 'Soluciones industriales en plásticos, hules y empaques',
  knowsAbout: [...MAT_KEYS.map(k => MAT[k].n), 'Empaques industriales', 'Sellos hidráulicos y neumáticos', 'Fabricación sobre muestra o dibujo', 'Mantenimiento industrial preventivo y correctivo'],
  hasOfferCatalog: {
    '@type': 'OfferCatalog', name: 'Catálogo de productos de Plastiseal Industrial',
    itemListElement: Object.keys(CATS).map(c => ({
      '@type': 'OfferCatalog', name: CATS[c].n, description: CATS[c].s,
      itemListElement: PRODUCTS.filter(p => p.cat === c).map(p => ({ '@type': 'Offer', itemOffered: { '@id': prodId(p) } }))
    }))
  }
};
// Datos de contacto: se incluyen automáticamente cuando se capturan en CONFIG (js/data.js)
const contactPoints = [];
if (CONFIG.telefono) { org.telephone = CONFIG.telefono; contactPoints.push({ '@type': 'ContactPoint', contactType: 'sales', telephone: CONFIG.telefono, availableLanguage: 'es' }); }
if (CONFIG.whatsapp) contactPoints.push({ '@type': 'ContactPoint', contactType: 'customer service', telephone: '+' + CONFIG.whatsapp.replace(/\D/g, ''), availableLanguage: 'es' });
if (CONFIG.correo) { org.email = CONFIG.correo; contactPoints.push({ '@type': 'ContactPoint', contactType: 'sales', email: CONFIG.correo, availableLanguage: 'es' }); }
if (contactPoints.length) org.contactPoint = contactPoints;
if (CONFIG.direccion) { org['@type'] = ['Organization', 'LocalBusiness']; org.address = { '@type': 'PostalAddress', streetAddress: CONFIG.direccion, addressCountry: 'MX' }; }

const products = PRODUCTS.map(p => ({
  '@type': 'Product', '@id': prodId(p), name: p.name,
  description: `${p.desc} Aplicaciones: ${p.apps}`,
  category: cat(p.cat), material: p.mats.map(k => MAT[k].n).join(', '),
  brand: { '@id': ID.org }, manufacturer: { '@id': ID.org }, url: `${SITE}/#productos`
}));
const services = SERV.map((s, i) => ({
  '@type': 'Service', '@id': `${SITE}/#servicio-${i + 1}`, name: s[0], serviceType: s[0], description: s[1], provider: { '@id': ID.org }
}));
const terms = {
  '@type': 'DefinedTermSet', '@id': ID.mats, name: 'Materiales industriales: plásticos, hules y elastómeros', url: `${SITE}/#fichas`,
  hasDefinedTerm: MAT_KEYS.map(k => ({
    '@type': 'DefinedTerm', name: MAT[k].n, alternateName: MAT[k].s, termCode: MAT[k].s,
    description: `${MAT[k].que} ${MAT[k].sirve}`, inDefinedTermSet: { '@id': ID.mats }
  }))
};
const graph = {
  '@context': 'https://schema.org',
  '@graph': [
    org,
    { '@type': 'WebSite', '@id': ID.web, url: `${SITE}/`, name: 'Plastiseal Industrial', inLanguage: 'es-MX', publisher: { '@id': ID.org } },
    {
      '@type': 'WebPage', '@id': ID.page, url: `${SITE}/`, name: TITLE, description: DESC, inLanguage: 'es-MX', dateModified: TODAY,
      isPartOf: { '@id': ID.web }, about: { '@id': ID.org }, publisher: { '@id': ID.org },
      speakable: { '@type': 'SpeakableSpecification', cssSelector: ['h1', '.lead', '.faq-a'] }
    },
    {
      '@type': 'FAQPage', '@id': ID.faq, url: `${SITE}/#faq`, name: 'Preguntas frecuentes sobre Plastiseal Industrial', inLanguage: 'es-MX', isPartOf: { '@id': ID.page },
      mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f[0], acceptedAnswer: { '@type': 'Answer', text: f[1] } }))
    },
    terms, ...services, ...products
  ]
};
const jsonld = JSON.stringify(graph).replace(/</g, '\\u003c');

/* ---------- 5. Ensamblado del HTML ---------- */
let html = read('index.template.html');
const fill = {
  SITE, JSONLD: jsonld, ADV: advHTML, FEAT: featHTML, GRID: gridHTML, SRV: srvHTML, SMAT: smatHTML,
  KEYFACTS: keyfacts, FACTS: factsHTML, FICHAS: fichasHTML, CINFO: cinfoHTML, FAQ: faqHTML, YEAR: String(YEAR)
};
html = html.replace(/\{\{(\w+)\}\}/g, (_, k) => { if (!(k in fill)) throw new Error('Marcador sin valor: ' + k); return fill[k]; });
html = await htmlMin(html, { collapseWhitespace: true, conservativeCollapse: true, removeComments: true, removeRedundantAttributes: true });

/* ---------- 6. CSS y JS minificados ---------- */
fs.rmSync(OUT, { recursive: true, force: true });
const css = new CleanCSS({ level: 2 }).minify(read('css/styles.css'));
if (css.errors.length) throw new Error(css.errors.join('\n'));
write('assets/css/styles.min.css', css.styles);
const sizes = { 'index.html': html.length, 'styles.min.css': css.styles.length };
for (const f of ['data', 'art', 'app', 'viewer3d']) {
  const r = await terser(read(`js/${f}.js`), { compress: true, mangle: true, format: { comments: false } });
  write(`assets/js/${f}.min.js`, r.code);
  sizes[`${f}.min.js`] = r.code.length;
}
write('index.html', html);

/* ---------- 7. Archivos para rastreadores y motores de respuesta ---------- */
const bots = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Bingbot', 'Googlebot'];
write('robots.txt',
  `# Plastiseal Industrial – robots.txt\nUser-agent: *\nAllow: /\n\n` +
  `# Rastreadores de buscadores y motores de respuesta con IA (permitidos).\n# Para excluir uno, cambia "Allow: /" por "Disallow: /" en su bloque.\n` +
  bots.map(b => `User-agent: ${b}\nAllow: /\n`).join('\n') +
  `\nSitemap: ${SITE}/sitemap.xml\n`);

write('sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
  `  <url>\n    <loc>${SITE}/</loc>\n    <lastmod>${TODAY}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>1.0</priority>\n` +
  `    <xhtml:link rel="alternate" hreflang="es-MX" href="${SITE}/"/>\n  </url>\n</urlset>\n`);

const byCat = c => PRODUCTS.filter(p => p.cat === c).map(p => `- ${p.name}: ${p.desc}`).join('\n');
write('llms.txt',
`# Plastiseal Industrial

> Plastiseal Industrial S.A. de C.V. fabrica, comercializa y distribuye plásticos de ingeniería, hules, empaques industriales, acrílicos y policarbonatos. Fabrica según muestra, croquis o dibujo y ofrece cotización sin compromiso. El sitio no publica precios ni valores técnicos numéricos: se confirman con la empresa.

## Páginas
- [Inicio y catálogo](${SITE}/): sitio de una sola página con catálogo, servicios, fichas técnicas, visor 3D, preguntas frecuentes y cotizador.
- [Catálogo de productos](${SITE}/#productos)
- [Servicios](${SITE}/#servicios)
- [Fichas técnicas de materiales](${SITE}/#fichas)
- [Preguntas frecuentes](${SITE}/#faq)
- [Cotizador](${SITE}/#cotizador)

## Materiales
${MAT_KEYS.map(k => `- ${MAT[k].n}: ${MAT[k].que} ${MAT[k].sirve}`).join('\n')}

## Servicios
${SERV.map(s => `- ${s[0]}: ${s[1]}`).join('\n')}

## Catálogo: ${cat('plasticos')}
${byCat('plasticos')}

## Catálogo: ${cat('acrilico')}
${byCat('acrilico')}

## Catálogo: ${cat('hules')}
${byCat('hules')}

## Preguntas frecuentes
${FAQ.map(f => `- ${f[0]} ${f[1]}`).join('\n')}

## Notas
- Datos de contacto (dirección, teléfono, correo, horarios): por confirmar en el sitio.
- Las ilustraciones del catálogo son demostrativas.
`);

write('favicon.svg',
`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#34d062"/><stop offset="1" stop-color="#0e6b34"/></linearGradient></defs><path d="M32 4l24 14v28L32 60 8 46V18z" fill="url(#g)"/><circle cx="32" cy="32" r="13" fill="none" stroke="#ffc928" stroke-width="6"/><circle cx="32" cy="32" r="4" fill="#06120c"/></svg>\n`);

console.log(`Sitio generado en ${OUT}  (URL base: ${SITE})`);
console.log(Object.entries(sizes).map(([k, n]) => `  ${k.padEnd(16)} ${(n / 1024).toFixed(1)} KB`).join('\n'));
console.log(`  JSON-LD          ${(jsonld.length / 1024).toFixed(1)} KB · ${graph['@graph'].length} nodos · ${FAQ.length} preguntas`);
