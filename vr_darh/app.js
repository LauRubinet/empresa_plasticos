/* =====================================================================
   PLASTISEAL INDUSTRIAL — app.js
   Índice:
   0. CONFIG (contacto, WhatsApp, precios, chatbot)  ← EDITAR AQUÍ
   1. DATOS (materiales, trabajos, sectores, FAQ)
   2. Utilidades (SVG de respaldo, PDF simulado)
   3. Catálogo + filtros + buscador
   4. Carruseles y ficha técnica
   5. Cotizador + historial
   6. Visor 3D
   7. Chatbot, aviso de bienvenida y flotantes
   8. Arranque
   ===================================================================== */
"use strict";

/* ---------------------------------------------------------------
   0. CONFIGURACIÓN — EDITAR DATOS REALES
   --------------------------------------------------------------- */
const CONFIG = {
  empresa: "Plastiseal Industrial S.A. de C.V.",
  whatsapp: "525500000000",                 // EDITAR: número con lada país, sin + ni espacios
  telefono: "+525500000000",
  correo: "ventas@plastiseal.com.mx",
  direccion: "Calle y número, Col. Industrial, Tlalnepantla de Baz, Estado de México, C.P. 54000",
  mapsQuery: "Tlalnepantla de Baz, Estado de México", // EDITAR: dirección exacta para el mapa
  mensajeWA: "Hola Plastiseal, me gustaría cotizar un material.",
  welcomeMs: 3000,                          // duración del aviso de bienvenida
  storageKey: "plastiseal_historial_v1",
  maxFileMB: 10,
  ivaNota: "Precios en MXN antes de IVA."
};

/* PRECIOS REFERENCIALES (EDITAR): MXN por m² por cada mm de espesor */
const RATE_PER_M2_MM = { acrilico: 38, policarbonato: 55, nylamid: 95, hdpe: 30, uhmw: 60, pvc: 28, ptfe: 320, hule: 22 };
/* Factor por servicio (EDITAR) */
const SERVICE = {
  suministro:  { label: "Suministro de material",    factor: 1.0 },
  corte:       { label: "Corte a medida",            factor: 1.15 },
  fabricacion: { label: "Fabricación a la medida",   factor: 1.6 },
  maquinado:   { label: "Maquinado de precisión",    factor: 2.1 }
};
const MIN_CHARGE = 120;  // cobro mínimo referencial (MXN)

/* TEXTOS DEL CHATBOT (EDITAR) */
const CHAT = {
  saludo: "¡Hola! Soy el asistente de Plastiseal. ¿En qué te ayudo?",
  respuestas: [
    { k: "entrega",   q: "Tiempos de entrega", keys: ["entrega","tiempo","cuando","cuánto tarda","tarda"], a: "Material en existencia: 24–48 h. Cortes a medida: 2–4 días hábiles. Fabricación o maquinado: de 5 a 10 días según complejidad. Un asesor confirma la fecha exacta." },
    { k: "cortes",    q: "Cortes a medida",    keys: ["corte","cortar","medida","medidas","plano"], a: "Cortamos láminas y barras a tus medidas, con o sin plano. Puedes adjuntar PDF, DWG, PNG o JPG en el cotizador." },
    { k: "quimica",   q: "Compatibilidad química", keys: ["quimic","químic","solvente","ácido","acido","compatib"], a: "PTFE y HDPE tienen la mejor resistencia química. El acrílico y el policarbonato no toleran solventes como acetona. Dime el químico y la temperatura y te recomendamos el material." },
    { k: "factura",   q: "Facturación",        keys: ["factura","cfdi","fiscal","iva"], a: "Facturamos con CFDI 4.0. Solo necesitamos tu constancia de situación fiscal y uso de CFDI al confirmar tu pedido." },
    { k: "pago",      q: "Formas de pago",     keys: ["pago","pagar","transfer","tarjeta","spei","cheque"], a: "Aceptamos transferencia/SPEI, tarjetas Visa, Mastercard y AMEX, cheque, efectivo y depósito bancario." },
    { k: "cotizar",   q: "Quiero cotizar",     keys: ["cotiz","precio","costo","cuánto cuesta"], a: "Con gusto. Usa el cotizador en pantalla (te lleva un minuto) o te atendemos por WhatsApp.", action: "quote" }
  ],
  default: "No tengo esa respuesta a la mano, pero un asesor puede ayudarte por WhatsApp."
};

/* ---------------------------------------------------------------
   1. DATOS — EDITAR TEXTOS Y RUTAS DE IMAGEN
   Rutas esperadas: ./assets/img/<id>.jpg  (si no existe se usa un SVG técnico de respaldo)
   --------------------------------------------------------------- */
const CATEGORIES = [
  { id: "all", label: "Todos" },
  { id: "acrilico", label: "Exhibición / Acrílico" },
  { id: "policarbonato", label: "Seguridad / Policarbonato" },
  { id: "ingenieria", label: "Plásticos de Ingeniería" },
  { id: "empaques", label: "Empaques / Hule" }
];

const MATERIALS = [
  { id: "acrilico", name: "Acrílico (PMMA)", cat: "acrilico", color: "#9ed8e8", shape: "sheet", transparent: true,
    short: "Lámina cristalina para mamparas, exhibidores y señalización.",
    tags: ["mampara","caja","despachador","porta menú","tómbola","folletero","buzón","portarretrato","reconocimiento","dulcera","señalización","porta cartel","pizarrón","exhibidor","lámina"],
    what: "Termoplástico transparente (polimetilmetacrilato) con excelente claridad óptica y fácil de cortar, termoformar y pulir.",
    uses: ["Mamparas y divisiones de protección","Exhibidores, cajas y despachadores","Señalización y reconocimientos","Pizarrones y porta cartel para comunicación interna"],
    tech: [["Densidad","1.18 g/cm³"],["Espesores disponibles","1.5 a 25 mm (cast y extruido)"],["Resistencia","Alta claridad; impacto moderado"],["Temperatura de trabajo","−40 a 80 °C"],["Notas de maquinado","Corte láser/CNC, pulido de canto a flama o diamante"]],
    gallery: [["Lámina cristal","Transparencia del 92% de transmisión de luz."],["Mampara de mostrador","Corte y pulido de canto a medida."],["Exhibidor y porta menú","Doblez en caliente y pegado por capilaridad."]] },
  { id: "policarbonato", name: "Policarbonato", cat: "policarbonato", color: "#c9e3ea", shape: "plate", transparent: true,
    short: "Alta resistencia al impacto para guardas y capelos de seguridad.",
    tags: ["guarda","capelo","seguridad","maquinaria","protección","cubierta","impacto"],
    what: "Termoplástico transparente de muy alta tenacidad, hasta 200 veces más resistente al impacto que el vidrio.",
    uses: ["Guardas y capelos para maquinaria","Protección contra proyección de partículas","Cubiertas de equipos y tableros","Barreras de seguridad en líneas de producción"],
    tech: [["Densidad","1.20 g/cm³"],["Espesores disponibles","1 a 12 mm"],["Resistencia","Muy alta al impacto"],["Temperatura de trabajo","−40 a 115 °C"],["Notas de maquinado","Taladrar sin sobrecalentar; evitar solventes agresivos"]],
    gallery: [["Guarda para torno","Visibilidad total con protección frontal."],["Capelo para prensa","Termoformado con barrenos de fijación."],["Cubierta de banda","Tapas removibles con bisagra de seguridad."]] },
  { id: "nylamid", name: "Nylamid (Nylon 6)", cat: "ingenieria", color: "#e8dcc2", shape: "bar", transparent: false,
    short: "Barras y placas para bujes, engranes y piezas de desgaste.",
    tags: ["buje","engrane","nylon","poliamida","desgaste","rodillo","guía","barra"],
    what: "Poliamida de ingeniería con gran resistencia mecánica, buena absorción de vibración y autolubricación.",
    uses: ["Bujes, engranes y rodillos","Guías y placas de desgaste","Sustituto de piezas metálicas ligeras","Aislante eléctrico en maquinaria"],
    tech: [["Densidad","1.14 g/cm³"],["Espesores disponibles","Placas 6–100 mm; barras Ø 10–300 mm"],["Resistencia","Alta a la tracción y a la abrasión"],["Temperatura de trabajo","−30 a 110 °C"],["Notas de maquinado","Excelente; absorbe humedad, dejar tolerancia"]],
    gallery: [["Barra redonda","Ø 10 a 300 mm en stock."],["Buje maquinado","Tolerancias ajustadas según plano."],["Engrane de nylon","Bajo ruido y sin lubricación externa."]] },
  { id: "hdpe", name: "Polietileno HDPE", cat: "ingenieria", color: "#f1f1ec", shape: "sheet", transparent: false,
    short: "Resistente a químicos y humedad; ideal para tablas y recubrimientos.",
    tags: ["polietileno","hdpe","química","tabla","alimentos","recubrimiento","tanque"],
    what: "Polietileno de alta densidad: ligero, resistente a químicos y a la humedad, apto para contacto con alimentos.",
    uses: ["Tablas de corte y superficies sanitarias","Recubrimiento de tolvas y tanques","Piezas para industria alimentaria","Guías y soportes ligeros"],
    tech: [["Densidad","0.95 g/cm³"],["Espesores disponibles","3 a 100 mm"],["Resistencia","Alta resistencia química e impacto"],["Temperatura de trabajo","−50 a 80 °C"],["Notas de maquinado","Fácil de cortar; se contrae al enfriar"]],
    gallery: [["Lámina blanca","Superficie sanitaria no porosa."],["Tabla industrial","Opciones de color por proceso."],["Piezas de HDPE","Guías y soportes ligeros."]] },
  { id: "uhmw", name: "UHMW (Polietileno ultra alto peso molecular)", cat: "ingenieria", color: "#dfe6d6", shape: "plate", transparent: false,
    short: "La mejor resistencia a la abrasión para tolvas y guías.",
    tags: ["uhmw","abrasión","tolva","guía","desgaste","polietileno","transportador"],
    what: "Polietileno de peso molecular ultra alto con coeficiente de fricción muy bajo y resistencia extrema al desgaste.",
    uses: ["Forros de tolvas y chutes","Guías y rieles de transportadores","Placas de desgaste","Piezas en industria alimentaria y minera"],
    tech: [["Densidad","0.93 g/cm³"],["Espesores disponibles","3 a 100 mm"],["Resistencia","Excelente a la abrasión y al impacto"],["Temperatura de trabajo","−200 a 80 °C"],["Notas de maquinado","Maquinable con herramienta afilada; sin pegado"]],
    gallery: [["Placa de desgaste","Reduce ruido y fricción."],["Riel guía","Para cadenas y bandas transportadoras."],["Forro de tolva","Evita adherencias del producto."]] },
  { id: "pvc", name: "PVC rígido", cat: "ingenieria", color: "#cfd6d9", shape: "sheet", transparent: false,
    short: "Láminas y barras para tanques, ductos y revestimientos.",
    tags: ["pvc","tanque","ducto","revestimiento","químico","lámina"],
    what: "Policloruro de vinilo rígido, económico, con buena resistencia química y autoextinguible.",
    uses: ["Tanques y recipientes de proceso","Ductos y campanas de extracción","Revestimientos y mamparas","Placas aislantes"],
    tech: [["Densidad","1.38 g/cm³"],["Espesores disponibles","1 a 50 mm"],["Resistencia","Buena química; rigidez alta"],["Temperatura de trabajo","−5 a 60 °C"],["Notas de maquinado","Soldable por aire caliente; evitar sobrecalentar"]],
    gallery: [["Lámina gris","Para tanques y ductos."],["Barra de PVC","Maquinable y soldable."],["Recubrimiento","Protección contra corrosión."]] },
  { id: "ptfe", name: "PTFE / Teflón", cat: "ingenieria", color: "#f7f7f5", shape: "bar", transparent: false,
    short: "Máxima resistencia química y baja fricción a alta temperatura.",
    tags: ["ptfe","teflón","teflon","química","sello","antiadherente","alta temperatura"],
    what: "Fluoropolímero con la mayor inercia química, coeficiente de fricción muy bajo y gran estabilidad térmica.",
    uses: ["Sellos, juntas y arandelas","Bujes y cojinetes sin lubricación","Revestimientos antiadherentes","Aislamiento eléctrico y químico"],
    tech: [["Densidad","2.15 g/cm³"],["Espesores disponibles","Placas 1–50 mm; barras Ø 6–200 mm"],["Resistencia","Inerte a casi todos los químicos"],["Temperatura de trabajo","−200 a 260 °C"],["Notas de maquinado","Maquinable; fluye bajo carga (creep), diseñar con soporte"]],
    gallery: [["Barra de teflón","Para maquinar sellos y bujes."],["Lámina PTFE","Antiadherente y aislante."],["Junta maquinada","Hasta 260 °C de operación."]] },
  { id: "hule", name: "Empaques y artículos de hule", cat: "empaques", color: "#3b4347", shape: "bar", transparent: false,
    short: "Empaques hidráulicos y neumáticos, o-rings y piezas de hule.",
    tags: ["empaque","hule","hidráulico","neumático","o-ring","sello","junta","neopreno","nitrilo","vitón"],
    what: "Sellos y piezas elastoméricas (nitrilo, neopreno, vitón, EPDM, poliuretano) para retener fluidos y absorber vibración.",
    uses: ["Empaques para cilindros hidráulicos y neumáticos","O-rings, juntas y sellos para bombas","Tapetes, bandas y amortiguadores de hule","Piezas especiales bajo muestra o plano"],
    tech: [["Densidad","1.1 a 1.8 g/cm³ según compuesto"],["Medidas disponibles","O-rings y perfiles estándar o a medida"],["Resistencia","Según elastómero: aceites, agua, calor"],["Temperatura de trabajo","−40 a 200 °C (según compuesto)"],["Notas de maquinado","Corte por troquel o cuchilla; solicitar asesoría"]],
    gallery: [["Empaques hidráulicos","Sellos para vástago y pistón."],["O-rings surtidos","Compuestos NBR, FKM y EPDM."],["Hule a medida","Troquelado y corte por plano."]] }
];

const WORKS = [
  ["Diseños industriales","Piezas especiales según plano","M4 4h16v16H4zM4 12h16M12 4v16"],
  ["Cortes a medida","Láser y CNC con canto pulido","M3 12h6M15 12h6M9 6l6 12"],
  ["Mamparas","Mostrador, oficina y planta","M5 3h14v18H5zM9 7h6"],
  ["Cajas","Exhibición y guarda","M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8"],
  ["Despachadores","Granel, snacks y dulces","M7 3h10l-2 8h-6zM9 11v8h6v-8"],
  ["Porta menú","Mesa, pared y mostrador","M6 3h12v18H6zM9 8h6M9 12h6M9 16h4"],
  ["Tómbolas","Sorteos y promociones","M12 3a8 8 0 100 16 8 8 0 000-16zM8 21h8"],
  ["Folleteros","Piso, muro y mostrador","M5 4h14v16H5zM5 10h14M5 15h14"],
  ["Buzones","Sugerencias y urnas","M5 6h14v14H5zM8 6V3h8v3M9 11h6"],
  ["Portarretratos","Marcos a medida","M4 5h16v14H4zM8 9h8v6H8z"],
  ["Reconocimientos","Placas y trofeos grabados","M12 3l2.500 5 5.500.800-4 3.900.900 5.500L12 15.500 7 18.200l.900-5.500-4-3.900 5.500-.800z"],
  ["Dulceras","Mostrador con tapa","M4 10h16l-1.500 9h-13zM6 10a6 6 0 0112 0"],
  ["Señalizaciones","Interior y exterior","M12 3v18M5 5h12l3 3-3 3H5z"],
  ["Porta cartel","Muro, piso y techo","M4 4h16v12H4zM12 16v5M8 21h8"],
  ["Pizarrón de comunicación","Avisos internos","M3 4h18v13H3zM8 21l2-4M16 21l-2-4"]
];

const SECTORS = [
  ["Manufactura","Guardas de seguridad, bujes, engranes y placas de desgaste."],
  ["Alimentos y bebidas","HDPE y UHMW sanitarios, guías y tablas de proceso."],
  ["Automotriz","Piezas de ingeniería, empaques y protecciones de línea."],
  ["Retail y comercio","Exhibidores, mamparas, porta cartel y señalización."],
  ["Gastronomía","Porta menú, despachadores, dulceras y barreras de mostrador."],
  ["Salud y laboratorios","Mamparas, cubiertas de equipo y barreras transparentes."],
  ["Construcción","PVC, policarbonato y acrílico para cubiertas y revestimientos."],
  ["Eventos y publicidad","Reconocimientos, tómbolas, folleteros y buzones."]
];

const FAQS = [
  ["¿Hacen cortes a la medida?","Sí. Cortamos láminas y barras con láser o CNC. Envía tus medidas o un plano (PDF, DWG, PNG, JPG) desde el cotizador."],
  ["¿Cuál es el pedido mínimo?","No manejamos pedido mínimo en material en existencia. Para fabricaciones especiales, un asesor te confirma condiciones."],
  ["¿Cuánto tardan en entregar?","Material en existencia: 24 a 48 h. Cortes: 2 a 4 días hábiles. Fabricación y maquinado: 5 a 10 días, según complejidad."],
  ["¿Cómo elijo entre acrílico y policarbonato?","El acrílico ofrece mayor claridad y acabado; el policarbonato resiste mucho más el impacto, ideal para guardas de maquinaria."],
  ["¿Emiten factura?","Sí, facturamos con CFDI 4.0. Necesitamos tu constancia de situación fiscal."],
  ["¿Hacen envíos?","Enviamos a CDMX, Estado de México y toda la república por paquetería o flete. También puedes recoger en Tlalnepantla."],
  ["¿Me asesoran con la compatibilidad química?","Claro. Dinos el químico, la concentración y la temperatura, y te recomendamos el material adecuado."]
];

const COMPARE_COLS = [["Material","name"],["Densidad","d"],["Impacto","imp"],["Resist. química","chem"],["Temp. máx.","t"],["Uso típico","use"]];
const COMPARE = {
  acrilico: ["1.18 g/cm³","Media","Media","80 °C","Exhibición, mamparas"],
  policarbonato: ["1.20 g/cm³","Muy alta","Media","115 °C","Guardas de seguridad"],
  nylamid: ["1.14 g/cm³","Alta","Buena","110 °C","Engranes, bujes"],
  hdpe: ["0.95 g/cm³","Alta","Muy buena","80 °C","Tablas, tanques"],
  uhmw: ["0.93 g/cm³","Muy alta","Muy buena","80 °C","Tolvas, guías"],
  pvc: ["1.38 g/cm³","Media","Buena","60 °C","Tanques, ductos"],
  ptfe: ["2.15 g/cm³","Media","Excelente","260 °C","Sellos, antiadherente"],
  hule: ["1.1–1.8 g/cm³","Elástico","Según compuesto","Hasta 200 °C","Empaques, sellos"]
};

/* ---------------------------------------------------------------
   2. UTILIDADES
   --------------------------------------------------------------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const money = n => n.toLocaleString("es-MX", { style: "currency", currency: "MXN" });
const getMat = id => MATERIALS.find(m => m.id === id);
const norm = s => (s || "").toString().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const waLink = txt => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(txt)}`;

/* SVG técnico de respaldo (evita imágenes rotas). Devuelve data URI. */
function placeholderSVG(m, variant = 0) {
  const c = m.color || "#9fb3a5";
  const shapes = [
    `<rect x="70" y="95" width="260" height="22" rx="3" fill="${c}" stroke="#14532d" stroke-width="3"/><path d="M70 95l40-28h260l-40 28" fill="${c}" opacity=".7" stroke="#14532d" stroke-width="3"/><path d="M330 95l40-28v22l-40 28z" fill="${c}" opacity=".5" stroke="#14532d" stroke-width="3"/>`,
    `<ellipse cx="200" cy="80" rx="62" ry="22" fill="${c}" stroke="#14532d" stroke-width="3"/><path d="M138 80v80c0 12 28 22 62 22s62-10 62-22V80" fill="${c}" stroke="#14532d" stroke-width="3"/><ellipse cx="200" cy="80" rx="26" ry="9" fill="#e9efeb" stroke="#14532d" stroke-width="3"/>`,
    `<rect x="95" y="55" width="210" height="130" rx="10" fill="${c}" stroke="#14532d" stroke-width="3"/><circle cx="125" cy="85" r="8" fill="#e9efeb" stroke="#14532d" stroke-width="2"/><circle cx="275" cy="85" r="8" fill="#e9efeb" stroke="#14532d" stroke-width="2"/><circle cx="125" cy="155" r="8" fill="#e9efeb" stroke="#14532d" stroke-width="2"/><circle cx="275" cy="155" r="8" fill="#e9efeb" stroke="#14532d" stroke-width="2"/><circle cx="200" cy="120" r="24" fill="#e9efeb" stroke="#14532d" stroke-width="3"/>`
  ];
  const idx = m.shape === "bar" ? 1 : m.shape === "plate" ? 2 : 0;
  const pick = shapes[(idx + variant) % 3];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 250"><defs><pattern id="g" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0v20" fill="none" stroke="#14532d" stroke-opacity=".08"/></pattern></defs><rect width="400" height="250" fill="#e4f1e8"/><rect width="400" height="250" fill="url(#g)"/>${pick}<text x="14" y="236" font-family="monospace" font-size="12" fill="#14532d">${m.name.replace(/&/g,"&amp;").slice(0,38)}</text></svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}
function genericPlaceholder(label) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#dfeae3"/><path d="M0 220l90-70 70 50 80-90 160 120v70H0z" fill="#9fb3a5"/><circle cx="310" cy="70" r="26" fill="#14532d" opacity=".5"/><text x="14" y="288" font-family="monospace" font-size="13" fill="#14532d">${label}</text></svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}
function attachFallback(img, m, variant) {
  const swap = () => { img.src = m ? placeholderSVG(m, variant) : genericPlaceholder(img.dataset.fallback || "Plastiseal"); };
  img.addEventListener("error", swap, { once: true });
  if (img.complete && img.getAttribute("src") && img.naturalWidth === 0) swap();   // la imagen ya falló antes de enlazar el listener
}

/* PDF simulado: genera un PDF sencillo de 1 página sin librerías */
function makePDFBlob(title, lines) {
  const esc = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[()\\]/g, "\\$&").replace(/[^\x20-\x7e]/g, "");
  const wrapped = [];
  lines.forEach(l => { const t = esc(l); if (t.length <= 88) wrapped.push(t); else t.match(/.{1,88}(\s|$)/g).forEach(p => wrapped.push(p.trim())); });
  let content = "BT /F1 16 Tf 50 800 Td 20 TL (" + esc(title) + ") Tj /F1 10 Tf 16 TL T* ";
  wrapped.slice(0, 44).forEach(l => { content += "(" + l + ") Tj T* "; });
  content += "ET";
  const objs = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"
  ];
  let pdf = "%PDF-1.4\n"; const offs = [];
  objs.forEach((o, i) => { offs.push(pdf.length); pdf += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const xref = pdf.length;
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offs.map(o => String(o).padStart(10, "0") + " 00000 n \n").join("");
  pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new Blob([pdf], { type: "application/pdf" });
}
function downloadBlob(blob, name) {
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/* ---------------------------------------------------------------
   3. CATÁLOGO + FILTROS + BUSCADOR
   --------------------------------------------------------------- */
const state = { cat: "all", q: "" };

function renderChips() {
  const wrap = $("#categoryChips");
  wrap.innerHTML = CATEGORIES.map(c => `<button class="chip" data-cat="${c.id}" aria-pressed="${state.cat === c.id}">${c.label}</button>`).join("");
  $$(".chip", wrap).forEach(b => b.addEventListener("click", () => setCategory(b.dataset.cat)));
}
function setCategory(cat) {
  state.cat = cat;
  $("#headerCategory").value = cat;
  renderChips(); renderCatalog(); renderSearchResults();
}
function matches(m) {
  const okCat = state.cat === "all" || m.cat === state.cat;
  if (!okCat) return false;
  if (!state.q) return true;
  const hay = norm([m.name, m.short, m.cat, ...m.tags].join(" "));
  return state.q.split(/\s+/).every(w => hay.includes(w));
}
function renderCatalog() {
  const list = MATERIALS.filter(matches);
  const grid = $("#catalogGrid");
  grid.innerHTML = list.map(m => `
    <article class="card reveal in" data-id="${m.id}">
      <div class="card-media"><img src="./assets/img/${m.id}.jpg" alt="Muestra de ${m.name} en lámina, barra o pieza maquinada" loading="lazy"><span class="card-tag">${CATEGORIES.find(c => c.id === m.cat).label}</span></div>
      <div class="card-body">
        <h3>${m.name}</h3><p>${m.short}</p>
        <span class="card-meta">${m.tech[0][1]} · ${m.tech[1][1]}</span>
        <div class="card-actions">
          <button class="btn btn-primary btn-sm" data-quote="${m.id}">Cotizar ${m.id === "hule" ? "empaques" : m.name.split(" ")[0].toLowerCase()}</button>
          <button class="btn btn-outline btn-sm" data-ficha="${m.id}">Ver ficha técnica</button>
        </div>
      </div>
    </article>`).join("");
  $$(".card-media img", grid).forEach((img, i) => attachFallback(img, list[i], 0));
  $("#catalogEmpty").hidden = list.length > 0;
  $("#resultCount").textContent = `${list.length} ${list.length === 1 ? "material" : "materiales"} ${state.q ? `para “${$("#searchInput").value.trim()}”` : ""}`;
}

/* Buscador en tiempo real */
function renderSearchResults() {
  const box = $("#searchResults"), input = $("#searchInput");
  $("#searchClear").hidden = !input.value;
  if (!input.value.trim()) { box.hidden = true; return; }
  const list = MATERIALS.filter(matches).slice(0, 6);
  box.innerHTML = list.length
    ? list.map(m => `<button class="search-item" role="option" data-ficha="${m.id}"><img class="thumb" src="${placeholderSVG(m)}" alt=""><span><strong>${m.name}</strong><small>${m.short}</small></span></button>`).join("")
    : `<p class="search-none">Sin resultados. <button class="link-btn" data-quote>Pide una cotización personalizada</button></p>`;
  box.hidden = false;
}
function initSearch() {
  const input = $("#searchInput");
  input.addEventListener("input", () => { state.q = norm(input.value.trim()); renderCatalog(); renderSearchResults(); });
  input.addEventListener("keydown", e => { if (e.key === "Escape") clearSearch(); if (e.key === "Enter") { e.preventDefault(); $("#catalogo").scrollIntoView(); $("#searchResults").hidden = true; } });
  $("#searchClear").addEventListener("click", clearSearch);
  $("#headerCategory").addEventListener("change", e => setCategory(e.target.value));
  document.addEventListener("click", e => { if (!e.target.closest(".search-box")) $("#searchResults").hidden = true; });
  $("#searchResults").addEventListener("click", () => { $("#searchResults").hidden = true; });
}
function clearSearch() { const i = $("#searchInput"); i.value = ""; state.q = ""; renderCatalog(); renderSearchResults(); i.focus(); }

/* Secciones estáticas generadas */
function renderStatic() {
  $("#worksGrid").innerHTML = WORKS.map(w => `
    <article class="work reveal"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="${w[2]}"/></svg>
    <h3>${w[0]}</h3><p>${w[1]}</p><button class="link-btn" data-quote="acrilico" data-note="${w[0]}">Cotizar acrílico →</button></article>`).join("");
  $("#sectorsGrid").innerHTML = SECTORS.map(s => `<article class="sector reveal"><h3>${s[0]}</h3><p>${s[1]}</p></article>`).join("");
  $("#faqList").innerHTML = FAQS.map(f => `<details><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join("");
  $("#cmpTable").innerHTML = `<thead><tr>${COMPARE_COLS.map(c => `<th scope="col">${c[0]}</th>`).join("")}</tr></thead><tbody>${
    MATERIALS.map(m => `<tr><td>${m.name.split(" (")[0]}</td>${COMPARE[m.id].map(v => `<td>${v}</td>`).join("")}</tr>`).join("")}</tbody>`;
}

/* ---------------------------------------------------------------
   4. CARRUSEL Y FICHA TÉCNICA
   --------------------------------------------------------------- */
function buildCarousel(el, slides, label) {
  el.setAttribute("aria-label", label);
  el.innerHTML = `<div class="slides">${slides.map((s, i) => `<figure class="slide" aria-label="${i + 1} de ${slides.length}"><img alt="${s.alt}" loading="lazy"><div class="slide-cap"><strong>${s.title}</strong><span>${s.text}</span></div></figure>`).join("")}</div>
    <button class="car-btn car-prev" aria-label="Anterior">‹</button><button class="car-btn car-next" aria-label="Siguiente">›</button>
    <div class="dots">${slides.map((_, i) => `<button aria-label="Ir a la imagen ${i + 1}"></button>`).join("")}</div>`;
  const imgs = $$("img", el);
  imgs.forEach((img, i) => { attachFallback(img, slides[i].m, slides[i].v); img.src = slides[i].src; });
  let idx = 0, timer;
  const go = n => {
    idx = (n + slides.length) % slides.length;
    $(".slides", el).style.transform = `translateX(-${idx * 100}%)`;
    $$(".dots button", el).forEach((d, i) => d.setAttribute("aria-current", i === idx));
  };
  $(".car-prev", el).onclick = () => { go(idx - 1); restart(); };
  $(".car-next", el).onclick = () => { go(idx + 1); restart(); };
  $$(".dots button", el).forEach((d, i) => d.onclick = () => { go(i); restart(); });
  const restart = () => { clearInterval(timer); if (el.dataset.auto) timer = setInterval(() => go(idx + 1), 5000); };
  el.tabIndex = 0;
  el.addEventListener("keydown", e => { if (e.key === "ArrowRight") go(idx + 1); if (e.key === "ArrowLeft") go(idx - 1); });
  go(0); restart();
}
function renderMainCarousel() {
  const slides = MATERIALS.map(m => ({ m, v: 0, src: `./assets/img/${m.id}.jpg`, alt: `Muestras de ${m.name}`, title: m.name, text: m.short }));
  const el = $("#mainCarousel"); el.dataset.auto = "1"; buildCarousel(el, slides, "Galería de muestras por material");
}

let currentFicha = null;
function openFicha(id) {
  const m = getMat(id); if (!m) return; currentFicha = m;
  $("#fichaCat").textContent = CATEGORIES.find(c => c.id === m.cat).label;
  $("#fichaTitle").textContent = m.name;
  $("#fichaWhat").textContent = m.what;
  $("#fichaUses").innerHTML = m.uses.map(u => `<li>${u}</li>`).join("");
  $("#fichaTech").innerHTML = m.tech.map(t => `<div><dt>${t[0]}</dt><dd>${t[1]}</dd></div>`).join("");
  buildCarousel($("#fichaCarousel"), m.gallery.map((g, i) => ({ m, v: i, src: `./assets/img/${m.id}-${i + 1}.jpg`, alt: `${g[0]} de ${m.name}`, title: g[0], text: g[1] })), `Muestras de ${m.name}`);
  $("#fichaModal").showModal();
}
function downloadFicha() {
  const m = currentFicha; if (!m) return;
  const lines = [CONFIG.empresa, "Ficha tecnica referencial", "",
    "QUE ES?", m.what, "", "PARA QUE SIRVE?", ...m.uses.map(u => "- " + u), "", "DATOS TECNICOS", ...m.tech.map(t => `${t[0]}: ${t[1]}`), "",
    `Contacto: ${CONFIG.correo} | Tel. ${CONFIG.telefono}`, "Valores tipicos de referencia; confirmar con un asesor."];
  downloadBlob(makePDFBlob("Ficha tecnica - " + m.name, lines), `Ficha-tecnica-${m.id}.pdf`);
}

/* ---------------------------------------------------------------
   5. COTIZADOR + HISTORIAL
   --------------------------------------------------------------- */
let lastEstimate = null;
const loadHistory = () => { try { return JSON.parse(localStorage.getItem(CONFIG.storageKey)) || []; } catch { return []; } };
const saveHistory = h => { try { localStorage.setItem(CONFIG.storageKey, JSON.stringify(h)); } catch { /* sin almacenamiento */ } };

function calcEstimate() {
  const id = $("#qMaterial").value, svc = $("#qService").value;
  const w = parseFloat($("#qW").value), h = parseFloat($("#qH").value), t = parseFloat($("#qT").value), q = parseInt($("#qQty").value, 10);
  if (![w, h, t, q].every(v => v > 0)) return null;
  const area = (w / 100) * (h / 100);
  const unit = RATE_PER_M2_MM[id] * area * t * SERVICE[svc].factor;
  const total = Math.max(unit * q, MIN_CHARGE);
  return { id, svc, w, h, t, q, area, unit: Math.max(unit, MIN_CHARGE / q), total, min: total * .85, max: total * 1.15 };
}
function updateEstimate() {
  const e = calcEstimate(); lastEstimate = e;
  const p = $("#qPrice");
  if (!e) { p.textContent = "$0.00"; $("#qRange").textContent = "Completa las medidas para ver el estimado."; $("#qBreakdown").innerHTML = ""; return; }
  p.textContent = money(e.total); p.classList.add("bump"); setTimeout(() => p.classList.remove("bump"), 220);
  $("#qRange").textContent = `Rango referencial: ${money(e.min)} – ${money(e.max)}`;
  $("#qBreakdown").innerHTML = [
    ["Material", getMat(e.id).name.split(" (")[0]], ["Servicio", SERVICE[e.svc].label],
    ["Medidas", `${e.w} × ${e.h} cm · ${e.t} mm`], ["Área por pieza", `${e.area.toFixed(2)} m²`],
    ["Precio por pieza", money(e.unit)], ["Cantidad", e.q]
  ].map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join("");
}
function openQuote(materialId, note) {
  if (materialId && getMat(materialId)) $("#qMaterial").value = materialId;
  if (note) $("#qNotes").value = `Producto de interés: ${note}`;
  $$("dialog[open]").forEach(d => d.close());
  $("#qConfirm").hidden = true;
  updateEstimate();
  $("#cotizar").scrollIntoView({ behavior: "smooth" });
  setTimeout(() => $("#qW").focus({ preventScroll: true }), 600);
}
function persistQuote(sent) {
  const e = calcEstimate(); const err = $("#qError");
  err.hidden = true;
  if (!e) { err.textContent = "Ingresa ancho, alto, espesor y cantidad mayores a cero."; err.hidden = false; return null; }
  if (sent) {
    const name = $("#qName").value.trim(), contact = $("#qContact").value.trim();
    if (!name || !contact) { err.textContent = "Para enviar la solicitud indica tu nombre/empresa y un correo o teléfono."; err.hidden = false; (!name ? $("#qName") : $("#qContact")).focus(); return null; }
  }
  const f = $("#qFile").files[0];
  const entry = { id: Date.now(), date: new Date().toISOString(), sent: !!sent, ...e, name: $("#qName").value.trim(), contact: $("#qContact").value.trim(), notes: $("#qNotes").value.trim(), file: f ? f.name : "" };
  const h = loadHistory(); h.unshift(entry); saveHistory(h.slice(0, 50)); renderHistoryCount();
  return entry;
}
function quoteMessage(en) {
  const m = getMat(en.id);
  return `Hola Plastiseal, solicito cotización:\n• Material: ${m.name}\n• Servicio: ${SERVICE[en.svc].label}\n• Medidas: ${en.w} × ${en.h} cm, espesor ${en.t} mm\n• Cantidad: ${en.q}\n• Estimado referencial: ${money(en.total)}${en.file ? `\n• Archivo adjunto: ${en.file}` : ""}${en.notes ? `\n• Notas: ${en.notes}` : ""}\n• Contacto: ${en.name} ${en.contact}`;
}
function initQuote() {
  $("#qMaterial").innerHTML = MATERIALS.map(m => `<option value="${m.id}">${m.name}</option>`).join("");
  $$("#quoteForm input, #quoteForm select").forEach(el => el.addEventListener("input", updateEstimate));
  $("#qFile").addEventListener("change", e => {
    const f = e.target.files[0], msg = $("#qFileMsg"); if (!f) { msg.textContent = ""; return; }
    const ext = f.name.split(".").pop().toLowerCase();
    if (!["pdf","dwg","png","jpg","jpeg"].includes(ext)) { msg.textContent = "Formato no válido. Usa PDF, DWG, PNG o JPG."; e.target.value = ""; return; }
    if (f.size > CONFIG.maxFileMB * 1048576) { msg.textContent = `El archivo supera ${CONFIG.maxFileMB} MB.`; e.target.value = ""; return; }
    msg.textContent = `✔ ${f.name} (${(f.size / 1024).toFixed(0)} KB)`;
  });
  $("#quoteForm").addEventListener("submit", e => {
    e.preventDefault();
    const en = persistQuote(true); if (!en) return;
    $("#qConfirmText").textContent = `Folio PS-${String(en.id).slice(-6)} guardado en tu historial. Un asesor te contactará pronto.`;
    $("#qConfirmWa").href = waLink(quoteMessage(en));
    $("#qConfirm").hidden = false; $("#qConfirm").scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
  $("#qSaveOnly").addEventListener("click", () => {
    const en = persistQuote(false); if (!en) return;
    $("#qConfirmText").textContent = "Cálculo guardado en el historial superior.";
    $("#qConfirmWa").href = waLink(quoteMessage(en)); $("#qConfirm").hidden = false;
  });
  updateEstimate();
}
function renderHistoryCount() { $("#historyCount").textContent = loadHistory().length; }
function renderHistory() {
  const h = loadHistory(), box = $("#historyList");
  box.innerHTML = h.length ? h.map(en => {
    const m = getMat(en.id);
    return `<article class="hist-item"><div><h4>${m.name.split(" (")[0]} · ${SERVICE[en.svc].label}</h4>
      <p>${en.w} × ${en.h} cm · ${en.t} mm · ${en.q} pza · ${new Date(en.date).toLocaleString("es-MX")}</p>
      <p>${en.sent ? "✔ Solicitud enviada" : "Cálculo guardado"}${en.file ? " · 📎 " + en.file : ""}</p></div>
      <div><p class="amount">${money(en.total)}</p><div class="hist-actions">
        <button class="btn btn-outline btn-sm" data-hist-reuse="${en.id}">Repetir</button>
        <a class="btn btn-wa btn-sm" target="_blank" rel="noopener" href="${waLink(quoteMessage(en))}">WhatsApp</a>
        <button class="btn btn-outline btn-sm" data-hist-del="${en.id}" aria-label="Eliminar cotización">Eliminar</button></div></div></article>`;
  }).join("") : `<p class="empty">Aún no tienes cotizaciones guardadas.</p>`;
}
function openHistory() { renderHistory(); $("#historyModal").showModal(); }

/* ---------------------------------------------------------------
   6. VISOR 3D (Three.js con fallback)
   --------------------------------------------------------------- */
const SHAPES = [
  { id: "sheet", label: "Lámina", caption: "Lámina 120 × 80 cm · espesor referencial" },
  { id: "bar", label: "Barra / buje", caption: "Buje Ø 60 mm con barreno central" },
  { id: "plate", label: "Placa / guarda", caption: "Placa con barrenos de fijación (guarda)" }
];
const viewer = { shape: "sheet", mat: "acrilico", spin: true, ready: false };
function webglOK() { try { const c = document.createElement("canvas"); return !!(window.WebGLRenderingContext && (c.getContext("webgl") || c.getContext("experimental-webgl"))); } catch { return false; } }

function initViewer() {
  $("#shapeChips").innerHTML = SHAPES.map(s => `<button class="chip" data-shape="${s.id}" aria-pressed="${s.id === viewer.shape}">${s.label}</button>`).join("");
  $("#matChips").innerHTML = MATERIALS.map(m => `<button class="chip" data-vmat="${m.id}" aria-pressed="${m.id === viewer.mat}">${m.name.split(" (")[0].split(" /")[0]}</button>`).join("");
  $("#shapeChips").addEventListener("click", e => { const b = e.target.closest("[data-shape]"); if (b) { viewer.shape = b.dataset.shape; refreshViewer(); } });
  $("#matChips").addEventListener("click", e => { const b = e.target.closest("[data-vmat]"); if (b) { viewer.mat = b.dataset.vmat; refreshViewer(); } });
  $("#viewerQuote").addEventListener("click", () => openQuote(viewer.mat));
  const box = $("#viewerCanvas");

  if (!window.THREE || !webglOK()) { showViewerFallback(); return; }
  const T = THREE;
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(42, 4 / 3, .1, 100); camera.position.set(0, 1.2, 6);
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); box.appendChild(renderer.domElement);
  scene.add(new T.AmbientLight(0xffffff, .65));
  const d1 = new T.DirectionalLight(0xffffff, .9); d1.position.set(4, 6, 5); scene.add(d1);
  const d2 = new T.DirectionalLight(0x9fe6b8, .35); d2.position.set(-5, -2, -4); scene.add(d2);
  const group = new T.Group(); scene.add(group);
  Object.assign(viewer, { T, scene, camera, renderer, group, ready: true, zoom: 6 });

  const resize = () => { const w = box.clientWidth, h = box.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  new ResizeObserver(resize).observe(box); resize();

  let drag = false, lx = 0, ly = 0;
  box.addEventListener("pointerdown", e => { drag = true; lx = e.clientX; ly = e.clientY; box.setPointerCapture(e.pointerId); viewer.spin = false; $("#vSpin").setAttribute("aria-pressed", "false"); });
  box.addEventListener("pointermove", e => { if (!drag) return; group.rotation.y += (e.clientX - lx) * .01; group.rotation.x += (e.clientY - ly) * .01; group.rotation.x = Math.max(-1.4, Math.min(1.4, group.rotation.x)); lx = e.clientX; ly = e.clientY; });
  box.addEventListener("pointerup", () => drag = false);
  box.addEventListener("wheel", e => { e.preventDefault(); zoomBy(e.deltaY * .005); }, { passive: false });
  const zoomBy = d => { viewer.zoom = Math.max(2.5, Math.min(11, viewer.zoom + d)); camera.position.z = viewer.zoom; };
  $("#vZoomIn").onclick = () => zoomBy(-.8); $("#vZoomOut").onclick = () => zoomBy(.8);
  $("#vSpin").onclick = e => { viewer.spin = !viewer.spin; e.currentTarget.setAttribute("aria-pressed", viewer.spin); };
  $("#vReset").onclick = () => { group.rotation.set(.25, -.5, 0); viewer.zoom = 6; camera.position.z = 6; viewer.spin = true; $("#vSpin").setAttribute("aria-pressed", "true"); };
  group.rotation.set(.25, -.5, 0);

  // Solo renderiza cuando la sección es visible (ahorra batería)
  let visible = false;
  new IntersectionObserver(en => { visible = en[0].isIntersecting; }, { threshold: .05 }).observe(box);
  (function loop() { requestAnimationFrame(loop); if (!visible) return; if (viewer.spin) group.rotation.y += .006; renderer.render(scene, camera); })();
  refreshViewer();
}
function buildGeometry(shape) {
  const T = viewer.T;
  if (shape === "bar") {
    const pts = [[.3,-1],[.75,-1],[.75,1],[.3,1],[.3,-1]].map(p => new T.Vector2(p[0], p[1]));
    return new T.LatheGeometry(pts, 48);
  }
  if (shape === "plate") {
    const w = 3, h = 2, r = .2, s = new T.Shape();
    s.moveTo(-w/2 + r, -h/2); s.lineTo(w/2 - r, -h/2); s.quadraticCurveTo(w/2, -h/2, w/2, -h/2 + r); s.lineTo(w/2, h/2 - r);
    s.quadraticCurveTo(w/2, h/2, w/2 - r, h/2); s.lineTo(-w/2 + r, h/2); s.quadraticCurveTo(-w/2, h/2, -w/2, h/2 - r); s.lineTo(-w/2, -h/2 + r); s.quadraticCurveTo(-w/2, -h/2, -w/2 + r, -h/2);
    [[-1.2,.7],[1.2,.7],[-1.2,-.7],[1.2,-.7]].forEach(p => { const hole = new T.Path(); hole.absarc(p[0], p[1], .11, 0, Math.PI * 2, true); s.holes.push(hole); });
    const c = new T.Path(); c.absarc(0, 0, .35, 0, Math.PI * 2, true); s.holes.push(c);
    const g = new T.ExtrudeGeometry(s, { depth: .14, bevelEnabled: false, curveSegments: 24 }); g.translate(0, 0, -.07); return g;
  }
  return new T.BoxGeometry(3.2, .12, 2.2);
}
function refreshViewer() {
  $$("#shapeChips .chip").forEach(b => b.setAttribute("aria-pressed", b.dataset.shape === viewer.shape));
  $$("#matChips .chip").forEach(b => b.setAttribute("aria-pressed", b.dataset.vmat === viewer.mat));
  const m = getMat(viewer.mat), sh = SHAPES.find(s => s.id === viewer.shape);
  $("#viewerCaption").textContent = `${m.name} · ${sh.caption}`;
  if (!viewer.ready) { showViewerFallback(); return; }
  const { T, group } = viewer;
  while (group.children.length) { const c = group.children.pop(); c.geometry && c.geometry.dispose(); c.material && c.material.dispose(); }
  const geo = buildGeometry(viewer.shape);
  const mat = new T.MeshStandardMaterial({ color: new T.Color(m.color), metalness: .1, roughness: m.transparent ? .15 : .55, transparent: m.transparent, opacity: m.transparent ? .62 : 1, side: T.DoubleSide });
  const mesh = new T.Mesh(geo, mat);
  if (viewer.shape === "plate") mesh.rotation.x = -.15;
  group.add(mesh);
  group.add(new T.LineSegments(new T.EdgesGeometry(geo, 30), new T.LineBasicMaterial({ color: 0x14532d })));
  if (viewer.shape === "plate") group.children[1].rotation.x = -.15;
}
function showViewerFallback() {
  const m = getMat(viewer.mat);
  $("#viewerFallback").hidden = false;
  $("#viewerFallbackArt").innerHTML = `<img src="${placeholderSVG(m, SHAPES.findIndex(s => s.id === viewer.shape))}" alt="Ilustración técnica de ${m.name}" width="260" height="162" style="border-radius:12px">`;
}

/* ---------------------------------------------------------------
   7. CHATBOT + AVISO DE BIENVENIDA + FLOTANTES
   --------------------------------------------------------------- */
function addMsg(text, who) {
  const log = $("#chatLog"), d = document.createElement("div");
  d.className = "msg " + who; d.textContent = text; log.appendChild(d); log.scrollTop = log.scrollHeight; return d;
}
function botReply(q) {
  const n = norm(q);
  const hit = CHAT.respuestas.find(r => r.keys.some(k => n.includes(norm(k))));
  const mat = MATERIALS.find(m => n.includes(norm(m.name.split(" ")[0])) || m.tags.some(t => n.includes(norm(t))));
  setTimeout(() => {
    if (hit) { addMsg(hit.a, "bot"); if (hit.action === "quote") setTimeout(() => openQuote(), 700); }
    else if (mat) { addMsg(`${mat.name}: ${mat.short} ¿Quieres ver la ficha técnica o cotizarlo?`, "bot"); }
    else addMsg(CHAT.default, "bot");
  }, 350);
}
function initChat() {
  const panel = $("#chatPanel"), toggle = $("#chatToggle");
  const setOpen = open => { panel.hidden = !open; toggle.setAttribute("aria-expanded", open); if (open) { if (!$("#chatLog").children.length) addMsg(CHAT.saludo, "bot"); $("#chatInput").focus(); } };
  toggle.addEventListener("click", () => setOpen(panel.hidden));
  $("#chatClose").addEventListener("click", () => setOpen(false));
  $("#chatQuick").innerHTML = CHAT.respuestas.map(r => `<button type="button" data-q="${r.q}">${r.q}</button>`).join("");
  $("#chatQuick").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { addMsg(b.dataset.q, "user"); botReply(b.dataset.q); } });
  $("#chatForm").addEventListener("submit", e => { e.preventDefault(); const i = $("#chatInput"), v = i.value.trim(); if (!v) return; addMsg(v, "user"); i.value = ""; botReply(v); });
  $("[data-wa-chat]").addEventListener("click", e => { e.currentTarget.href = waLink(CONFIG.mensajeWA); });
  window.openChat = () => setOpen(true);
}
function initWelcome() {
  const w = $("#welcome"), fab = $("#fabGroup");
  let done = false;
  const minimize = () => { if (done) return; done = true; w.classList.remove("show"); w.classList.add("hide"); document.body.classList.remove("welcome-up"); fab.hidden = false; };
  setTimeout(() => { w.classList.add("show"); document.body.classList.add("welcome-up"); setTimeout(minimize, CONFIG.welcomeMs); }, 600);
  $("#welcomeClose").addEventListener("click", minimize);
  w.addEventListener("click", e => { if (e.target.closest("[data-quote]")) minimize(); });
}

/* ---------------------------------------------------------------
   8. ARRANQUE
   --------------------------------------------------------------- */
function initGlobalClicks() {
  document.addEventListener("click", e => {
    const q = e.target.closest("[data-quote]"); if (q) { e.preventDefault(); openQuote(q.dataset.quote || null, q.dataset.note); return; }
    const f = e.target.closest("[data-ficha]"); if (f) { $$("dialog[open]").forEach(d => d.close()); openFicha(f.dataset.ficha); return; }
    if (e.target.closest("[data-chat-open]")) { window.openChat(); return; }
    const reuse = e.target.closest("[data-hist-reuse]");
    if (reuse) { const en = loadHistory().find(x => x.id == reuse.dataset.histReuse); if (en) { $("#qService").value = en.svc; $("#qW").value = en.w; $("#qH").value = en.h; $("#qT").value = en.t; $("#qQty").value = en.q; openQuote(en.id); } return; }
    const del = e.target.closest("[data-hist-del]");
    if (del) { saveHistory(loadHistory().filter(x => x.id != del.dataset.histDel)); renderHistory(); renderHistoryCount(); return; }
    const sh = e.target.closest("[data-share]"); if (sh) share(sh.dataset.share);
    const close = e.target.closest("[data-close]"); if (close) close.closest("dialog").close();
    if (e.target.matches("dialog.modal")) e.target.close();   // clic en el fondo
  });
}
function share(kind) {
  const url = location.href.split("#")[0], text = "Plastiseal Industrial: acrílico, policarbonato y plásticos de ingeniería";
  const msg = $("#shareMsg");
  if (kind === "copy") { (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(() => msg.textContent = "Enlace copiado.", () => msg.textContent = "No se pudo copiar. Copia la dirección del navegador."); return; }
  const links = { wa: `https://wa.me/?text=${encodeURIComponent(text + " " + url)}`, fb: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, in: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}` };
  window.open(links[kind], "_blank", "noopener");
}
function initContact() {
  $$("[data-wa]").forEach(a => a.href = waLink(CONFIG.mensajeWA));
  $("#addrText").textContent = CONFIG.direccion;
  $("#phoneLink").href = "tel:" + CONFIG.telefono; $("#mailLink").href = "mailto:" + CONFIG.correo; $("#mailLink").textContent = CONFIG.correo;
  $("#mapsLink").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(CONFIG.mapsQuery);
  $("#mapFrame").src = "https://www.google.com/maps?q=" + encodeURIComponent(CONFIG.mapsQuery) + "&output=embed";
  $("#copyAddr").addEventListener("click", () => {
    (navigator.clipboard ? navigator.clipboard.writeText(CONFIG.direccion) : Promise.reject()).then(() => $("#copyMsg").textContent = "Dirección copiada.", () => $("#copyMsg").textContent = "No se pudo copiar automáticamente.");
  });
  $("#year").textContent = new Date().getFullYear();
}
function initUI() {
  // Menú móvil
  const nav = $("#mainNav"), tg = $("#menuToggle");
  tg.addEventListener("click", () => { const o = nav.classList.toggle("open"); tg.setAttribute("aria-expanded", o); });
  nav.addEventListener("click", e => { if (e.target.closest("a")) { nav.classList.remove("open"); tg.setAttribute("aria-expanded", "false"); } });
  $("#historyBtn").addEventListener("click", openHistory);
  $("#historyClear").addEventListener("click", () => { saveHistory([]); renderHistory(); renderHistoryCount(); });
  $("#fichaQuote").addEventListener("click", () => openQuote(currentFicha && currentFicha.id));
  $("#fichaPdf").addEventListener("click", downloadFicha);

  // Animaciones de entrada
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { threshold: .12 });
  $$(".reveal:not(.in)").forEach(el => io.observe(el));

  // Video de fondo: se desvanece al hacer scroll hacia el catálogo (fade a color sólido)
  const hero = $("#inicio"), vid = $("#heroVideo");
  const fade = () => { const p = Math.min(1, scrollY / (hero.offsetHeight * .8)); vid.style.opacity = String(1 - p * .9); };
  addEventListener("scroll", fade, { passive: true }); fade();
  vid.addEventListener("error", () => vid.remove(), true);
  vid.querySelectorAll("source").forEach(s => s.addEventListener("error", () => { if (!vid.querySelector("source:not([data-bad])")) vid.style.display = "none"; s.dataset.bad = "1"; }));

  // Enlace activo en el menú
  const links = $$(".main-nav a"), map = new Map(links.map(a => [a.getAttribute("href").slice(1), a]));
  const so = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting && map.has(en.target.id)) { links.forEach(l => l.classList.remove("active")); map.get(en.target.id).classList.add("active"); } }), { rootMargin: "-40% 0px -55% 0px" });
  map.forEach((_, id) => { const s = document.getElementById(id); if (s) so.observe(s); });

  // Cerrar modales con Escape ya lo hace <dialog>; imágenes estáticas con fallback
  $$("img[data-fallback]").forEach(img => attachFallback(img, null));
}

document.addEventListener("DOMContentLoaded", () => {
  renderChips(); renderCatalog(); renderStatic(); renderMainCarousel();
  initSearch(); initQuote(); initChat(); initContact(); initGlobalClicks(); renderHistoryCount();
  initUI(); initViewer(); initWelcome();
});
