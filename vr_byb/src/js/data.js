/* ===== CONFIGURACIÓN EDITABLE =====
   Completa estos campos con los datos oficiales de Plastiseal. Los campos vacíos se muestran como "Por confirmar". */
const CONFIG = {
  empresa: "Plastiseal Industrial S.A. de C.V.",
  telefono: "",        // ej. "55 1234 5678"
  correo: "",          // ej. "ventas@empresa.com"
  whatsapp: "",        // solo dígitos con lada país, ej. "5215512345678"
  direccion: "",       // dirección completa (activa el botón "Abrir en Google Maps")
  horario: "",         // ej. "Lunes a viernes 9:00–18:00"
  endpoint: "",        // URL de tu backend/servicio de formularios (POST multipart) para recibir cotizaciones
  heroImg: "",         // URL o ruta de la fotografía principal (opcional)
  nosotros: { fundacion: "", certificaciones: "", instalaciones: "", clientes: "" },
  // Galería: agrega {titulo, src, tipo:"img"|"video"} con tus fotografías y videos reales
  galeria: [
    { titulo: "Corte y maquinado", art: "plate", mat: "hdpe" },
    { titulo: "Placas y barras", art: "rod", mat: "uhmwpe" },
    { titulo: "Piezas terminadas", art: "oring", mat: "fkm" },
    { titulo: "Fabricación sobre diseño", art: "acut", mat: "acr" },
    { titulo: "Aplicaciones industriales", art: "roller", mat: "pu" },
    { titulo: "Video de proceso", art: "gasket", mat: "ptfe" }
  ]
};

/* ===== MATERIALES (información cualitativa general; los valores numéricos deben confirmarse con Plastiseal) ===== */
const MAT = {
  hdpe:{n:"Polietileno de alta densidad (HDPE)",s:"HDPE",al:"polietileno pe hdpe alta densidad",
    que:"Termoplástico semicristalino de la familia de las poliolefinas, rígido y ligero.",
    sirve:"Fabricar placas, perfiles y piezas maquinadas donde se requiere resistencia a la humedad y a muchos químicos con bajo peso.",
    car:["Ligero","Buena resistencia química general","Baja absorción de humedad","Fácil de cortar y maquinar"],
    apps:["Tablas y placas de corte","Guarniciones y bases","Tolvas y revestimientos","Piezas maquinadas"],
    res:"Buena resistencia a ácidos y álcalis diluidos. Su temperatura de trabajo es limitada frente a otros plásticos técnicos.",
    pres:"Placa, barra y perfil. Consultar espesores y medidas disponibles.",
    col:"Natural / varios (consultar)"},
  uhmwpe:{n:"Polietileno de ultra alto peso molecular (UHMWPE)",s:"UHMWPE",al:"uhmw uhmwpe polietileno ultra alto peso molecular sufridera desgaste",
    que:"Polietileno de cadena muy larga, conocido por su resistencia al desgaste y al impacto.",
    sirve:"Proteger superficies y facilitar el deslizamiento en zonas de fricción, golpeo y abrasión.",
    car:["Muy alta resistencia a la abrasión","Bajo coeficiente de fricción","Buena resistencia al impacto","Superficie poco adherente"],
    apps:["Sufrideras y guías","Perfiles para transportadores","Revestimiento de tolvas","Piezas de desgaste"],
    res:"Buena resistencia química general. Para temperatura de operación y medios específicos, consultar con el fabricante.",
    pres:"Placa, barra y perfiles. Consultar medidas.",
    col:"Natural / varios (consultar)"},
  pp:{n:"Polipropileno (PP)",s:"PP",al:"polipropileno pp",
    que:"Termoplástico rígido de la familia de las poliolefinas con buen balance de rigidez y resistencia química.",
    sirve:"Fabricar piezas, cubiertas y componentes en procesos que involucran químicos y humedad.",
    car:["Buena resistencia química","Rigidez superior a la del polietileno","Ligero","Soldable y maquinable"],
    apps:["Tanques y cubiertas","Separadores y guarniciones","Piezas para proceso químico","Piezas maquinadas"],
    res:"Buena resistencia a muchos ácidos, álcalis y sales. Consultar compatibilidad con solventes y oxidantes fuertes.",
    pres:"Placa y perfiles. Consultar medidas.",
    col:"Natural / varios (consultar)"},
  pvc:{n:"Policloruro de vinilo (PVC)",s:"PVC",al:"pvc policloruro vinilo",
    que:"Termoplástico rígido de uso industrial, ampliamente empleado en piezas y recubrimientos.",
    sirve:"Fabricar placas, perfiles y piezas para ambientes húmedos o químicos moderados.",
    car:["Rígido","Buena resistencia a muchos químicos","Retardante a la flama en ciertos grados","Fácil de termoformar y pegar"],
    apps:["Placas y paneles","Perfiles","Cubiertas y protecciones","Piezas maquinadas"],
    res:"Buena resistencia a ácidos y álcalis; sensible a ciertos solventes. Límite de temperatura moderado: consultar.",
    pres:"Placa y perfiles. Consultar medidas.",
    col:"Gris / varios (consultar)"},
  ptfe:{n:"Politetrafluoroetileno (PTFE)",s:"PTFE",al:"ptfe teflon politetrafluoroetileno antiadherente resina fluoropolimero",
    que:"Fluoropolímero conocido por su inercia química, baja fricción y carácter antiadherente.",
    sirve:"Sellar, deslizar y recubrir en medios agresivos o donde se requiere que el material no se adhiera.",
    car:["Muy amplia compatibilidad química","Bajo coeficiente de fricción","Superficie antiadherente","Amplio rango de temperatura de trabajo"],
    apps:["Empaques para bridas","Sellos y asientos","Recubrimientos antiadherentes","Piezas deslizantes"],
    res:"Resiste la mayoría de los químicos industriales. Los límites térmicos y de presión dependen del grado: consultar.",
    pres:"Resina, placa, barra y empaques. Consultar medidas.",
    col:"Blanco"},
  acr:{n:"Acrílico (PMMA)",s:"Acrílico",al:"acrilico pmma plexiglas metacrilato",
    que:"Plástico transparente rígido de excelente claridad óptica, fácil de cortar, pulir y termoformar.",
    sirve:"Fabricar exhibidores, mamparas, señalización y piezas decorativas o funcionales.",
    car:["Alta transparencia","Fácil de cortar, grabar y pulir","Disponible en varios colores","Buena resistencia a la intemperie"],
    apps:["Exhibidores y mamparas","Señalización y letras","Cajas, buzones y porta objetos","Reconocimientos"],
    res:"Sensible a ciertos solventes y a la rayadura superficial. Para espesores y colores, consultar.",
    pres:"Placa en distintos espesores y colores. Consultar disponibilidad.",
    col:"Transparente / colores (consultar)"},
  pc:{n:"Policarbonato (PC)",s:"Policarbonato",al:"policarbonato pc lexan",
    que:"Termoplástico transparente de muy alta resistencia al impacto.",
    sirve:"Fabricar guardas y protecciones donde el golpe es un riesgo.",
    car:["Muy alta resistencia al impacto","Transparente","Ligero","Se puede cortar, perforar y doblar"],
    apps:["Guardas para maquinaria","Guardas para transportadores","Protecciones y mamparas","Cubiertas"],
    res:"Sensible a ciertos solventes y químicos. Consultar protección UV y espesores.",
    pres:"Placa en distintos espesores. Consultar disponibilidad.",
    col:"Transparente / varios (consultar)"},
  nbr:{n:"Hule nitrilo (NBR)",s:"Nitrilo",al:"nitrilo nbr buna hule",
    que:"Elastómero sintético de uso muy extendido en sellos para sistemas con aceites y combustibles.",
    sirve:"Sellar sistemas hidráulicos, neumáticos y de lubricación con aceites derivados del petróleo.",
    car:["Buena resistencia a aceites y combustibles","Buena resistencia a la abrasión","Económico frente a otros elastómeros","Disponible en distintas durezas"],
    apps:["O-rings y empaques","Retenes y sellos","Juntas y láminas","Mangueras y fuelles"],
    res:"Menor resistencia a ozono, intemperie y ciertos solventes polares. Consultar rango de temperatura.",
    pres:"Piezas sobre medida, cordones, láminas y sellos. Consultar.",
    col:"Negro (otros: consultar)"},
  fkm:{n:"Vitón (FKM)",s:"Vitón",al:"viton fkm fluoroelastomero fluorocarbono hule alta temperatura",
    que:"Fluoroelastómero de alto desempeño para ambientes con temperatura y químicos exigentes.",
    sirve:"Sellar donde el nitrilo u otros hules no soportan la temperatura o el medio.",
    car:["Alta resistencia térmica","Excelente resistencia a aceites y muchos químicos","Buena resistencia al ozono","Mayor costo que otros elastómeros"],
    apps:["O-rings para alta temperatura","Empaques y sellos especiales","Láminas y juntas","Equipo químico y automotriz"],
    res:"Excelente en hidrocarburos y muchos ácidos. Puede ser incompatible con ciertos medios (p. ej. algunos fluidos polares): consultar.",
    pres:"Piezas sobre medida, o-rings y láminas. Consultar.",
    col:"Negro / verde / café (consultar)"},
  vmq:{n:"Silicón (VMQ)",s:"Silicón",al:"silicon silicón vmq hule alta temperatura grado alimenticio",
    que:"Elastómero con muy amplio rango de temperatura y buena flexibilidad a bajas temperaturas.",
    sirve:"Sellar y amortiguar en aplicaciones térmicas, alimentarias y de autoclave.",
    car:["Muy amplio rango de temperatura","Flexible a baja temperatura","Disponibles grados para alimentos y farmacia (consultar)","Baja resistencia mecánica"],
    apps:["Sellos de autoclave","Ventosas","Juntas de alta temperatura","Aplicaciones alimentarias (según grado)"],
    res:"No es recomendable con aceites y combustibles, ni en abrasión intensa. Consultar grado.",
    pres:"Láminas, piezas y sellos sobre medida. Consultar.",
    col:"Rojo / translúcido / otros (consultar)"},
  cr:{n:"Neopreno (CR)",s:"Neopreno",al:"neopreno cr cloropreno hule",
    que:"Elastómero de uso general con buena resistencia a intemperie, ozono y flama.",
    sirve:"Sellar, proteger y amortiguar en ambientes exteriores o con exposición moderada a aceites.",
    car:["Buena resistencia a intemperie y ozono","Resistencia moderada a aceites","Buena elasticidad y durabilidad","Retardante a la flama"],
    apps:["Juntas y empaques","Láminas","Fuelles y cubiertas","Apoyos y amortiguadores"],
    res:"Resistencia a aceites inferior a la del nitrilo. Consultar rango de temperatura.",
    pres:"Láminas, piezas y perfiles. Consultar.",
    col:"Negro (otros: consultar)"},
  pu:{n:"Poliuretano (PU)",s:"Poliuretano",al:"poliuretano pu uretano",
    que:"Elastómero de alta resistencia mecánica, usado en sellos dinámicos y recubrimientos.",
    sirve:"Sellar a alta presión y resistir desgaste en cilindros hidráulicos y neumáticos, y recubrir rodillos.",
    car:["Alta resistencia a la abrasión y al desgarre","Muy buena resistencia a la extrusión","Buen desempeño en sellos dinámicos","Amplia gama de durezas"],
    apps:["Sellos de pistón y vástago","Limpiadores y copas","Recubrimiento de rodillos","Piezas de desgaste"],
    res:"Sensible a la hidrólisis en agua caliente y a ciertos químicos. Consultar temperatura y medio.",
    pres:"Sellos, piezas y recubrimientos sobre medida. Consultar.",
    col:"Ámbar / varios (consultar)"}
};
const MAT_KEYS = Object.keys(MAT);

/* ===== PRODUCTOS ===== */
const CATS = {
  plasticos: { n: "Plásticos", s: "Placas, perfiles y resinas" },
  acrilico: { n: "Acrílico y policarbonato", s: "Fabricaciones y exhibición" },
  hules: { n: "Hules y empaques", s: "Sellos y piezas de hule" }
};
const RAW = [
  // cat, nombre, arte, [materiales], descripción, aplicaciones
  ["plasticos","Polietileno de alta densidad en placa","plate",["hdpe"],"Placa rígida y ligera con buena resistencia a la humedad y a muchos químicos. Fácil de cortar y maquinar.","Tablas de corte, guarniciones, tolvas, bases y piezas maquinadas."],
  ["plasticos","Polietileno UHMWPE en placa","plate",["uhmwpe"],"Polietileno de ultra alto peso molecular para zonas de desgaste, deslizamiento e impacto.","Guías, revestimiento de tolvas y chutes, piezas de desgaste."],
  ["plasticos","Polipropileno en placa","plate",["pp"],"Placa de polipropileno con buena resistencia química que se trabaja con herramientas convencionales.","Tanques, cubiertas, separadores y piezas para procesos químicos."],
  ["plasticos","Resina antiadherente PTFE","resin",["ptfe"],"Fluoropolímero de baja fricción y carácter antiadherente, en forma de resina.","Recubrimientos antiadherentes, fabricación de sellos y piezas."],
  ["plasticos","Empaques de PTFE","gasket",["ptfe"],"Empaques para sellar en medios agresivos con muy amplia compatibilidad química.","Bridas, tuberías, reactores y equipo de proceso."],
  ["plasticos","Perfiles de polietileno","profile",["hdpe"],"Perfiles en polietileno para guiado, protección y soporte en maquinaria.","Guías laterales, soportes y protecciones en maquinaria de empaque."],
  ["plasticos","Sufrideras de plástico","wear",["uhmwpe"],"Tiras de desgaste que protegen estructuras y facilitan el deslizamiento de cadenas y producto.","Transportadores, guías de deslizamiento, protección de estructuras."],
  ["plasticos","Perfiles para transportadores","conv",["uhmwpe"],"Perfiles de guiado y desgaste diseñados para líneas de transporte.","Líneas de envasado, transportadores de cadena y de banda."],
  ["plasticos","Perfiles de plástico","profile",["pp","pvc"],"Perfiles a medida o estándar en distintos plásticos para uso industrial.","Cubiertas, separadores, marcos y guarniciones."],
  ["plasticos","Plásticos de ingeniería","rod",["uhmwpe","ptfe","pp"],"Barras, placas y piezas en plásticos técnicos como alternativa a metales en desgaste y fricción.","Bujes, rodillos, piezas maquinadas sobre muestra o dibujo."],

  ["acrilico","Fabricaciones especiales","acut",["acr","pc"],"Piezas en acrílico y policarbonato fabricadas a la medida de tu proyecto.","Proyectos industriales, comerciales y de exhibición."],
  ["acrilico","Exhibidores","adisplay",["acr"],"Exhibidores transparentes que resaltan el producto en mostrador o escaparate.","Retail, ferias, mostradores y puntos de venta."],
  ["acrilico","Guardas para maquinaria","aguard",["pc","acr"],"Guardas transparentes que protegen al operador sin perder visibilidad del proceso.","Maquinaria, transportadores y líneas de producción."],
  ["acrilico","Capelos","adome",["acr"],"Cubiertas tipo campana para proteger y mostrar objetos o producto.","Pastelería, museografía, exhibición y protección."],
  ["acrilico","Desplaye","adisplay",["acr"],"Estructuras de desplaye (exhibición escalonada) para presentar producto de forma ordenada.","Anaqueles, mostradores y puntos de venta."],
  ["acrilico","Cortes","acut",["acr","pc"],"Cortes de placa de acrílico y policarbonato a la medida o según dibujo.","Piezas para maquinaria, cubiertas y proyectos especiales."],
  ["acrilico","Mamparas","ascreen",["acr","pc"],"Mamparas separadoras transparentes de fácil limpieza.","Oficinas, mostradores, ventanillas y áreas de atención."],
  ["acrilico","Cajas","abox",["acr"],"Cajas de acrílico con acabado limpio, a la medida.","Exhibición, almacenaje, empaque de presentación."],
  ["acrilico","Despachadores","adisp",["acr"],"Despachadores de acrílico para productos a granel o dosificables.","Alimentos secos, dulces, insumos y papelería."],
  ["acrilico","Porta menú","amenu",["acr"],"Soportes de acrílico para presentar menús o listas.","Restaurantes, cafeterías y mostradores."],
  ["acrilico","Tómbolas","atomb",["acr"],"Tómbolas transparentes para sorteos y rifas.","Eventos, promociones y sorteos."],
  ["acrilico","Folleteros","abro",["acr"],"Folleteros para exhibir folletos, catálogos y volantes.","Recepciones, ferias y mostradores."],
  ["acrilico","Trabajos en acrílico sobre diseño","acut",["acr"],"Fabricamos según tu muestra, dibujo o idea, con el acabado requerido.","Piezas únicas, prototipos y series."],
  ["acrilico","Buzones","amail",["acr"],"Buzones de acrílico para sugerencias, urnas y recepción de documentos.","Oficinas, escuelas, eventos y comercios."],
  ["acrilico","Portarretratos","aframe",["acr"],"Portarretratos de acrílico transparentes y resistentes.","Decoración, oficinas y obsequios."],
  ["acrilico","Reconocimientos","aaward",["acr"],"Reconocimientos y trofeos en acrílico, personalizables.","Eventos corporativos, premiaciones y aniversarios."],
  ["acrilico","Dulceras","acandy",["acr"],"Dulceras de acrílico con tapa para presentar golosinas o pequeños artículos.","Mostradores, eventos y decoración."],
  ["acrilico","Señalizaciones","asign",["acr"],"Señalética en acrílico para interiores y exteriores protegidos.","Oficinas, comercios, plantas y áreas de seguridad."],
  ["acrilico","Porta cartel","amenu",["acr"],"Soportes de acrílico para exhibir carteles y avisos.","Comercios, ferias y recepciones."],
  ["acrilico","Pizarrón para comunicación interna","aboard",["acr"],"Pizarrones de acrílico para avisos y comunicación dentro de la empresa.","Oficinas, plantas y áreas de producción."],
  ["acrilico","Letras de acrílico","aletters",["acr"],"Letras y logotipos recortados en acrílico, en varios acabados.","Fachadas, interiores, rotulación y eventos."],

  ["hules","Empaques de hule","gasket",["nbr","cr"],"Empaques de hule cortados o moldeados para sellar uniones y tapas.","Tapas, bridas, equipo de proceso y mantenimiento."],
  ["hules","Empaques hidráulicos","cup",["pu","nbr"],"Sellos para cilindros hidráulicos que soportan presión y movimiento.","Cilindros, prensas y maquinaria hidráulica."],
  ["hules","Empaques neumáticos","lip",["nbr","pu"],"Sellos para cilindros y actuadores neumáticos.","Actuadores, válvulas y maquinaria con aire comprimido."],
  ["hules","Empaques de vitón, silicón, neopreno y nitrilo","oring",["fkm","vmq","cr","nbr"],"Empaques en los elastómeros más usados, elegidos según el medio y la temperatura.","Sellado general en procesos industriales."],
  ["hules","Lámina de vitón, silicón, neopreno y nitrilo","sheet",["fkm","vmq","cr","nbr"],"Lámina de hule para cortar juntas, empaques y protecciones.","Juntas, cubiertas, amortiguación y protección."],
  ["hules","Empaques de poliuretano","cup",["pu"],"Sellos de poliuretano de alta resistencia al desgaste y a la presión.","Cilindros hidráulicos y neumáticos de trabajo pesado."],
  ["hules","Empaques para alta temperatura","gasket",["fkm","vmq"],"Empaques en elastómeros para temperatura exigente.","Hornos, autoclaves, calderas y equipo térmico."],
  ["hules","Empaques para pistón","piston",["pu","nbr"],"Sellos para pistón que evitan fugas entre cámaras.","Cilindros hidráulicos y neumáticos."],
  ["hules","Retenes","lip",["nbr","fkm"],"Retenes para sellar flechas rotatorias y retener lubricante.","Reductores, motores, bombas y ejes."],
  ["hules","Arosellos","oring",["nbr","fkm"],"Aros sellantes de sección circular en distintos materiales.","Sellado estático y dinámico en maquinaria."],
  ["hules","Fuelles","bellow",["nbr","cr","pu"],"Fuelles de hule que protegen vástagos y mecanismos del polvo y la humedad.","Cilindros, guías lineales y mecanismos expuestos."],
  ["hules","O-rings","oring",["nbr","fkm","vmq"],"O-rings en distintas medidas y materiales según la aplicación.","Hidráulica, neumática, válvulas y bombas."],
  ["hules","Chevrones","chevron",["pu","nbr"],"Juegos de sellos en V para vástagos y pistones.","Prensas, cilindros y equipo hidráulico."],
  ["hules","V-rings","vring",["nbr","fkm"],"Sellos en V para flechas giratorias, protegen contra polvo y humedad.","Rodamientos, flechas y motores."],
  ["hules","Limpiadores","wiper",["pu","nbr"],"Limpiadores que retiran suciedad del vástago al retraerse.","Cilindros hidráulicos y neumáticos."],
  ["hules","Copas","cup",["pu","nbr"],"Sellos tipo copa para sistemas hidráulicos y neumáticos.","Pistones, vástagos y bombas."],
  ["hules","Polipacks","polipack",["pu"],"Sellos de poliuretano para pistón y vástago. Consultar medidas y perfiles disponibles.","Cilindros hidráulicos y neumáticos."],
  ["hules","Respaldos","backup",["pu","nbr"],"Anillos de respaldo que evitan la extrusión del sello bajo presión.","Cilindros y válvulas de alta presión."],
  ["hules","Gromets","grommet",["nbr","cr","vmq"],"Pasacables y protectores de borde que evitan cortes por fricción.","Tableros, lámina, gabinetes y maquinaria."],
  ["hules","Cuadrings","quad",["nbr","fkm"],"Anillos de sección cuadrada que ofrecen sellado estable.","Sellado dinámico y estático."],
  ["hules","Coples","coupling",["nbr","pu"],"Coples flexibles de hule o poliuretano para transmisión y unión.","Transmisión, bombas y acoplamientos."],
  ["hules","Apoyos","mount",["nbr","cr"],"Apoyos amortiguadores de hule para absorber vibración.","Maquinaria, motores y bases."],
  ["hules","Juntas","joint",["nbr","cr","fkm"],"Juntas cortadas sobre muestra o dibujo para sellar uniones.","Tapas, bridas y equipo de proceso."],
  ["hules","Soportes","support",["nbr","pu"],"Soportes de hule o poliuretano sobre medida.","Maquinaria, tuberías y estructuras."],
  ["hules","Perfiles extruidos","extruded",["nbr","cr","vmq"],"Perfiles de hule extruido para sellado continuo en puertas, tapas y marcos.","Puertas, tapas, gabinetes y maquinaria."],
  ["hules","Sellos de autoclave","autoclave",["vmq"],"Sellos de silicón para autoclaves y equipo con vapor.","Esterilización y equipo de proceso."],
  ["hules","Ventosas","suction",["vmq","nbr"],"Ventosas de hule para sujeción y manipulación por vacío.","Automatización, empaque y manejo de piezas."],
  ["hules","Recubrimientos de rodillos","roller",["pu","nbr"],"Recubrimiento de rodillos con hule o poliuretano para tracción y protección.","Impresión, empaque, alimentación de material y transportadores."],
  ["hules","Kit de sellos para llenador","kit",["nbr","fkm","vmq"],"Kits de sellos para máquinas llenadoras, adaptados al equipo.","Envasado y llenado de líquidos y pastas."]
];
const slug = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const norm = s => (s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const PRODUCTS = RAW.map((r,i)=>{
  const mats = r[3];
  const matTxt = mats.map(k=>MAT[k].n+" "+MAT[k].al).join(" ");
  return { id: slug(r[1]), i, cat: r[0], name: r[1], art: r[2], mats, desc: r[4], apps: r[5],
    blob: norm([r[1], r[4], r[5], CATS[r[0]].n, matTxt].join(" ")) };
});

const FEATURED = ["empaques-de-ptfe","polietileno-uhmwpe-en-placa","o-rings","empaques-hidraulicos","mamparas","recubrimientos-de-rodillos"];

const ADV = [
  ["Fabricación sobre medida","Piezas según muestra o dibujo, entregadas como las solicita.","M3 17 L17 3 L21 7 L7 21 Z M8 12 l2 2 M11 9 l2 2 M14 6 l2 2"],
  ["Calidad y durabilidad","Artículos fabricados con altos estándares de calidad y gran durabilidad.","M12 3 L20 6 V12 C20 17 16 20 12 21 C8 20 4 17 4 12 V6 Z M8.5 12 l2.5 2.5 L16 9.5"],
  ["Soluciones personalizadas","Adaptamos materiales, medidas y acabados a cada necesidad.","M4 6h10 M18 6h2 M4 12h4 M12 12h8 M4 18h12 M14 4v4 M8 10v4 M16 16v4"],
  ["Experiencia industrial","Gracias a la experiencia, innovamos generando nuevas técnicas.","M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8z M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M5 19l2-2 M17 7l2-2"],
  ["Atención a clientes","Estamos disponibles para darle solución a nuestros clientes.","M4 14v-2a8 8 0 0 1 16 0v2 M4 14h3v5H4z M17 14h3v5h-3z M20 19c0 2-3 2-6 2"],
  ["Precios competitivos","Buscamos ofrecer precios accesibles para la zona. Cotización sin compromiso.","M3 12V4h8l10 10-8 8z M7.5 8.5h.01"]
];
const SERV = [
  ["Fabricación de empaques hidráulicos y neumáticos","Sellos para cilindros, pistones y vástagos para mantenimiento preventivo y correctivo.","M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8z M12 2v3 M12 19v3 M2 12h3 M19 12h3"],
  ["Piezas especiales de hule sobre medida","Piezas únicas o en serie fabricadas según muestra o dibujo.","M3 17 L17 3 L21 7 L7 21 Z M8 12 l2 2 M11 9 l2 2 M14 6 l2 2"],
  ["Guardas para maquinaria","Protecciones en acrílico y policarbonato para resguardar a los operadores.","M12 3 L20 6 V12 C20 17 16 20 12 21 C8 20 4 17 4 12 V6 Z"],
  ["Guardas para transportadores","Guardas a la medida de la línea, con visibilidad del proceso.","M3 8h18v8H3z M7 8v8 M12 8v8 M17 8v8"],
  ["Placas y perfiles de plásticos de ingeniería","Venta de placas, barras y perfiles para desgaste, deslizamiento y maquinado.","M3 9l9-4 9 4-9 4z M3 9v6l9 4 9-4V9"],
  ["Piezas personalizadas según muestra o dibujo","Envíanos tu muestra, croquis o plano y fabricamos la pieza.","M4 4h10l6 6v10H4z M14 4v6h6 M8 14h8 M8 17h5"]
];
const SERV_MATS = [["Polietileno de alta densidad","hdpe"],["Polietileno de ultra alto peso molecular","uhmwpe"],["Polipropileno","pp"],["PVC","pvc"],["Acrílico","acr"],["Policarbonato","pc"],["Placas de corte de alimentos","hdpe"],["Resina antiadherente PTFE","ptfe"]];

/* ===== MODELOS 3D (demostrativos) ===== */
const MODELS3D = [
  {id:"placa",n:"Placa de polietileno",mat:"hdpe",prod:"polietileno-de-alta-densidad-en-placa",d:"Placa plana con bordes marcados. Representa el formato de placa; no corresponde a dimensiones comerciales."},
  {id:"uhmw",n:"Placa UHMWPE con barrenos",mat:"uhmwpe",prod:"polietileno-uhmwpe-en-placa",d:"Pieza demostrativa de desgaste maquinada con barrenos."},
  {id:"barra",n:"Barra redonda",mat:"ptfe",prod:"plasticos-de-ingenieria",d:"Barra cilíndrica para maquinado de bujes, rodillos y piezas."},
  {id:"perfilu",n:"Perfil en U",mat:"pp",prod:"perfiles-de-plastico",d:"Perfil extruido en U. Sección demostrativa."},
  {id:"perfilt",n:"Perfil para transportador",mat:"uhmwpe",prod:"perfiles-para-transportadores",d:"Perfil de guiado con ranura en T. Sección demostrativa."},
  {id:"empaque",n:"Empaque de PTFE",mat:"ptfe",prod:"empaques-de-ptfe",d:"Empaque plano con barrenos para brida. Patrón demostrativo."},
  {id:"oring",n:"O-ring",mat:"fkm",prod:"o-rings",d:"Anillo de sección circular. Proporciones demostrativas."},
  {id:"vring",n:"V-ring",mat:"nbr",prod:"v-rings",d:"Sello en V para flechas. Perfil demostrativo."},
  {id:"copa",n:"Copa / sello de pistón",mat:"pu",prod:"copas",d:"Sello tipo copa con labios. Perfil demostrativo."},
  {id:"fuelle",n:"Fuelle de hule",mat:"cr",prod:"fuelles",d:"Fuelle tipo acordeón. Proporciones demostrativas."},
  {id:"rodillo",n:"Rodillo con recubrimiento",mat:"pu",prod:"recubrimientos-de-rodillos",d:"Eje con recubrimiento de poliuretano o hule."},
  {id:"caja",n:"Caja de acrílico",mat:"acr",prod:"cajas",d:"Caja transparente. Se muestran las aristas."},
  {id:"guarda",n:"Guarda de policarbonato",mat:"pc",prod:"guardas-para-maquinaria",d:"Panel con perforaciones de fijación. Pieza demostrativa."}
];
