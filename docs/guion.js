/* Guion de la recreación: fuentes, lugares, rutas y escenas.
   Las horas son las de las fuentes; las posiciones entre dos puntos documentados están interpoladas. */
"use strict";
const T = (d, hm = "00:00", s = 0, mes = 3, a = 1939) => { const [h, m] = hm.split(":").map(Number); return Date.UTC(a, mes - 1, d, h, m, s) / 1000; };

const FUENTES = {
  PA: { corto: "Pérez Adán 2006" }, GV: { corto: "Gómez Vizcaíno 2009" }, EB: { corto: "Egea Bruno 2016" },
  GA: { corto: "Gutiérrez Aroca 2023" }, ED: { corto: "elDiario.es 2025" }, BC: { corto: "Baterías de Cartagena 2016" },
  WS: { corto: "Wikipedia, «Sublevación»" }, FA: { corto: "Ayto. de Fuente Álamo" }, FO: { corto: "Foro Marinos Mercantes" }, IGN: { corto: "IGN, MTN50 h. 977" }
};

/* Lugares: lon, lat, desplazamiento de la etiqueta en px */
const LUGARES = {
  castellon: { n: "Castellón", p: [0.02, 39.97], d: [-10, -8], a: "right" },
  valencia: { n: "Valencia", p: [-0.376, 39.47], d: [-10, 0], a: "right" },
  bunol: { n: "Buñol", p: [-0.79, 39.418], d: [-10, 12], a: "right" },
  madrid: { n: "Madrid", p: [-3.703, 40.417], d: [10, 0] },
  burgos: { n: "Burgos, cuartel general de Franco", p: [-3.70, 42.34], d: [10, 0] },
  malaga: { n: "Málaga", p: [-4.42, 36.72], d: [-10, -8], a: "right" },
  cartagena: { n: "Cartagena", p: [-0.986, 37.600], d: [-12, -10], a: "right", t: 1 },
  bizerta: { n: "Bizerta", p: [9.87, 37.28], d: [-10, 14], a: "right" },
  argel: { n: "Argel", p: [3.06, 36.77], d: [8, 14] },
  oran: { n: "Orán", p: [-0.64, 35.70], d: [10, 12] },
  ibiza: { n: "Ibiza", p: [1.43, 38.91], d: [10, 12] },
  palma: { n: "Palma", p: [2.65, 39.57], d: [10, -8] },
  murcia: { n: "Murcia", p: [-1.13, 37.99], d: [-10, 0], a: "right" },
  dolores: { n: "Los Dolores", p: [-1.0016, 37.6384], d: [12, 0] },
  fuentealamo: { n: "Fuente Álamo", p: [-1.170, 37.7238], d: [12, 0] },
  capitania: { n: "Jefatura de la Base", p: [-0.9871, 37.5988], d: [14, 16], b: "jefatura" },
  parque: { n: "Parque de Artillería", p: [-0.9863, 37.6052], d: [14, -12], b: "parque" },
  arsenal: { n: "Arsenal", p: [-0.9925, 37.6005], d: [-14, -8], a: "right", b: "arsenal" },
  galeras: { n: "Galeras", p: [-0.9950, 37.5899], d: [-14, 0], a: "right", b: "castillos" },
  sanjulian: { n: "San Julián", p: [-0.9660, 37.5816], d: [14, -8], b: "castillos" },
  parajola: { n: "Batería de La Parajola", p: [-1.0186, 37.5811], d: [0, -18], a: "center", b: "parajola" },
  aguilones: { n: "Batería de Aguilones", p: [-0.9536, 37.5604], d: [16, 14], b: "aguilones" },
  jorel: { n: "Batería de Jorel", p: [-1.1150, 37.5372], d: [0, 20], a: "center", b: "jorel" },
  chapa: { n: "La Chapa y Cenizas", p: [-0.8401, 37.5784], d: [0, 20], a: "center", b: "portman" },
  sanleandro: { n: "San Leandro (cañón de 57 mm)", p: [-0.9752, 37.5877], d: [14, 0], b: "sanleandro" },
  islote: { n: "Islote de Escombreras", p: [-0.9688, 37.5597], d: [-14, 14], a: "right" },
  escombreras: { n: "Pueblo de Escombreras", p: [-0.9560, 37.5667], d: [14, -10] }
};

const K1 = T(5, "07:00"), FIN = T(29, "20:00");
/* Quién controla cada punto: [desde, bando]. r = republicano, s = sublevado/franquista, x = fuera de juego */
const CONTROL = {
  jefatura: [[0, "r"], [K1, "s"], [T(6, "20:00"), "r"], [FIN, "s"]],
  parque: [[0, "r"], [T(4, "22:00"), "s"], [T(7, "08:30"), "r"], [FIN, "s"]],
  arsenal: [[0, "r"], [K1, "s"], [T(6, "19:00"), "r"], [FIN, "s"]],
  castillos: [[0, "r"], [FIN, "s"]],
  parajola: [[0, "r"], [K1, "s"], [T(6, "17:30"), "r"], [FIN, "s"]],
  aguilones: [[0, "r"], [K1, "s"], [T(7, "12:00"), "r"], [FIN, "s"]],
  jorel: [[0, "r"], [K1, "s"], [T(7, "12:00"), "r"], [FIN, "s"]],
  portman: [[0, "r"], [K1, "s"], [T(6, "18:00"), "r"], [FIN, "s"]],
  sanleandro: [[0, "r"], [K1, "s"], [T(6, "20:00"), "r"], [FIN, "s"]]
};
const TABLERO = [
  ["Flota", [[0, "r", "en puerto"], [T(5, "12:10"), "r", "en alta mar"], [T(7, "13:00"), "x", "en Bizerta, bajo control francés"], [T(31, "00:00"), "s", "entregada a Franco"]]],
  ["Arsenal", "arsenal"], ["Parque de Artillería", "parque"], ["Batería de La Parajola", "parajola"], ["Batería de Aguilones", "aguilones"]
];

/* Rutas: [tiempo, lon, lat] */
const mar = (h0, h1, fin, vuelta) => { // Castellón -> frente a Cartagena, por fuera, a unas 25 millas
  const r = [[0, 0.02, 39.965], [.10, .32, 39.62], [.26, .74, 39.10], [.45, .86, 38.50], [.62, .42, 38.02], [.80, -.18, 37.55]].map(([f, x, y]) => [h0 + f * (h1 - h0), x, y]);
  r.push([h1, ...fin]);
  if (vuelta) { const [v0, v1] = vuelta; r.push([v0, fin[0] - .04, fin[1] - .02]); [[.25, -.05, 37.62], [.5, .80, 38.35], [.75, .70, 39.15], [1, .05, 39.93]].forEach(([f, x, y]) => r.push([v0 + f * (v1 - v0), x, y])); }
  return r;
};
const V = [T(7, "13:00"), T(8, "14:00")];
const PECIO = [-0.9647, 37.5592];
const BARCOS = {
  flota: { n: "Flota republicana", b: "r", tam: 13, grupo: 5, desde: T(1), hasta: T(40),
    r: [[T(1), -.9875, 37.5945], [T(5, "12:00"), -.9875, 37.5945], [T(5, "12:12"), -.9855, 37.5895], [T(5, "12:22"), -.9815, 37.5855], [T(5, "12:36"), -.9825, 37.572], [T(5, "13:20"), -.97, 37.50], [T(5, "20:00"), -.2, 37.10], [T(6, "09:00"), 2.6, 37.25], [T(6, "18:00"), 6.0, 37.55], [T(7, "02:00"), 9.7, 37.62], [T(7, "13:00"), 9.93, 37.36]] },
  lazaro: { n: "Antonio Lázaro", b: "s", desde: T(5, "21:00"), hasta: V[1], r: mar(T(6), T(6, "17:00"), [-.62, 37.42], V) },
  sister: { n: "J. J. Sister", b: "s", desde: T(5, "21:00"), hasta: V[1], r: mar(T(6, "01:00"), T(6, "18:00"), [-.70, 37.38], V) },
  marte: { n: "Marte", b: "s", desde: T(5, "21:00"), hasta: V[1], r: mar(T(6, "01:00"), T(6, "17:30"), [-.80, 37.43], V) },
  jupiter: { n: "Júpiter", b: "s", desde: T(5, "21:00"), hasta: V[1], r: mar(T(6, "04:50"), T(6, "20:30"), [-1.10, 37.38], V) },
  vulcano: { n: "Vulcano", b: "s", desde: T(5, "21:00"), hasta: V[1], r: mar(T(6, "04:50"), T(6, "20:00"), [-.95, 37.37], V) },
  sebastian: { n: "Sebastián", b: "s", desde: T(5, "21:00"), hasta: V[1], r: mar(T(6, "05:30"), T(7, "03:00"), [-.55, 37.36], V) },
  olite: { n: "Castillo Olite", b: "s", tam: 17, prota: 1, desde: T(5, "21:00"), hasta: T(7, "11:01"),
    r: [[T(5), .035, 39.95], [T(6, "10:00"), .035, 39.95], [T(6, "12:30"), .42, 39.60], [T(6, "17:00"), .86, 38.95], [T(6, "21:30"), .84, 38.30], [T(7, "02:00"), .20, 37.72], [T(7, "05:30"), -.42, 37.42], [T(7, "08:00"), -.78, 37.43], [T(7, "09:00"), -.865, 37.500], [T(7, "10:10"), -.938, 37.545], [T(7, "10:30"), -.968, 37.5525], [T(7, "10:42"), -.9815, 37.5650], [T(7, "10:50"), -.9812, 37.5772], [T(7, "10:52"), -.9824, 37.5792], [T(7, "10:54"), -.9845, 37.5785], [T(7, "10:56"), -.9845, 37.5745], [T(7, "10:58"), -.9790, 37.5690], [T(7, "11:00"), -.9705, 37.5638], [T(7, "11:01"), ...PECIO]] },
  penafiel: { n: "Castillo Peñafiel", b: "s", desde: T(5, "21:00"), hasta: T(8, "18:00"),
    r: [[T(5), .05, 39.94], [T(6, "16:00"), .05, 39.94], [T(6, "22:00"), .80, 39.10], [T(7, "04:00"), .82, 38.25], [T(7, "10:00"), -.10, 37.60], [T(7, "14:00"), -.72, 37.46], [T(7, "16:00"), -.62, 37.40], [T(8, "04:00"), .55, 38.20], [T(8, "16:00"), 1.42, 38.86]] },
  gibralfaro: { n: "Castillo Gibralfaro", b: "s", desde: T(5, "21:00"), hasta: T(8, "14:00"), r: [[T(5), .02, 39.93], [T(6, "17:00"), .02, 39.93], [T(6, "23:00"), .74, 39.05], [T(7, "06:00"), .75, 38.20], [T(7, "13:00"), .05, 37.72], [T(8, "02:00"), .80, 38.80], [T(8, "12:00"), .05, 39.90]] },
  monforte: { n: "Castillo Monforte", b: "s", desde: T(5, "21:00"), hasta: T(8, "14:00"), r: [[T(5), .06, 39.97], [T(6, "22:00"), .06, 39.97], [T(7, "05:00"), .80, 39.0], [T(7, "12:00"), .55, 38.1], [T(7, "23:00"), .85, 38.9], [T(8, "09:00"), .05, 39.92]] },
  malaga: { n: "Transportes desde Málaga", b: "s", grupo: 3, desde: T(5, "21:00"), hasta: T(8, "16:00"), r: [[T(5), -4.40, 36.69], [T(6, "09:00"), -4.40, 36.69], [T(6, "17:00"), -2.9, 36.40], [T(7, "00:00"), -1.75, 36.75], [T(7, "08:00"), -1.25, 37.22], [T(7, "13:00"), -1.28, 37.18], [T(8, "02:00"), -2.8, 36.42], [T(8, "12:00"), -4.38, 36.66]] },
  cantabrico: { n: "Mar Cantábrico (Moreno)", b: "s", desde: T(5, "20:00"), hasta: T(8, "10:00"), r: [[T(5, "20:00"), -.6, 37.2], [T(6, "04:00"), -.90, 37.46], [T(6, "06:30"), -.985, 37.545], [T(6, "07:10"), -.99, 37.548], [T(6, "09:30"), -.98, 37.43], [T(6, "20:00"), -.90, 37.40], [T(7, "06:00"), -.94, 37.37], [T(7, "12:00"), -1.05, 37.34], [T(8, "10:00"), -.2, 37.0]] },
  marnegro: { n: "Mar Negro", b: "s", desde: T(5, "20:00"), hasta: T(8, "10:00"), r: [[T(5, "20:00"), -.5, 37.15], [T(6, "04:30"), -.88, 37.43], [T(6, "07:00"), -.965, 37.525], [T(6, "09:30"), -1.03, 37.42], [T(6, "20:00"), -1.05, 37.38], [T(7, "12:00"), -1.12, 37.34], [T(8, "10:00"), -.3, 37.0]] },
  destructores: { n: "Destructores Melilla, Huesca y Teruel", b: "s", grupo: 3, desde: T(5, "22:00"), hasta: T(8, "10:00"), r: [[T(5, "22:00"), -.2, 37.3], [T(6, "06:00"), -.82, 37.50], [T(6, "12:00"), -.78, 37.44], [T(7, "12:00"), -.85, 37.33], [T(8, "10:00"), -.1, 37.1]] },
  canarias: { n: "Cruceros Canarias y Navarra", b: "s", grupo: 2, tam: 15, desde: T(9), hasta: T(16), r: [[T(9), -.9, 37.2], [T(9, "14:00"), .7, 38.1], [T(10, "02:00"), .7, 39.5], [T(10, "16:00"), .8, 38.2], [T(11, "08:00"), -.7, 37.1], [T(12, "06:00"), .7, 38.2], [T(13, "10:00"), .9, 39.5], [T(14, "10:00"), .7, 38.0], [T(16), -.7, 37.1]] },
  campilo: { n: "Campilo", b: "r", tam: 16, desde: T(28), hasta: T(30, "12:00"), r: [[T(28), -.9808, 37.5965], [T(29, "15:15"), -.9808, 37.5965], [T(29, "15:35"), -.985, 37.5905], [T(29, "15:50"), -.9815, 37.5855], [T(29, "16:15"), -.985, 37.565], [T(29, "17:15"), -.98, 37.45], [T(30, "06:00"), -.68, 35.78]] },
  entrada: { n: "Canarias, Vulcano, Mar Cantábrico…", b: "s", grupo: 5, tam: 13, desde: T(31, "06:00"), hasta: T(60), r: [[T(31, "06:00"), -.95, 37.45], [T(31, "09:30"), -.985, 37.56], [T(31, "10:10"), -.9815, 37.5855], [T(31, "10:25"), -.9855, 37.5900], [T(31, "10:40"), -.985, 37.5950], [T(60), -.985, 37.5950]] }
};
/* Fuerzas de tierra */
const TIERRA = {
  brigada: { n: "Brigada Mixta 206", b: "r", desde: T(3, "06:00"), hasta: T(7, "20:00"), r: [[T(3, "06:00"), -.79, 39.418], [T(3, "20:00"), -.95, 38.85], [T(4, "12:00"), -1.13, 38.05], [T(4, "20:00"), -1.0016, 37.6384], [T(5, "15:30"), -1.0016, 37.6384], [T(5, "18:30"), -.990, 37.6090], [T(6, "10:00"), -.9895, 37.6070], [T(6, "19:00"), -.9905, 37.6030], [T(7, "20:00"), -.9885, 37.6025]] },
  guirao: { n: "Compañía de Guirao", b: "r", desde: T(6, "15:30"), hasta: T(6, "17:40"), r: [[T(6, "15:30"), -1.004, 37.6040], [T(6, "16:20"), -1.0125, 37.5975], [T(6, "17:00"), -1.0125, 37.5885], [T(6, "17:30"), -1.0175, 37.5822]] },
  naufragos: { n: "Supervivientes del Olite", b: "s", desde: T(8), hasta: T(29, "23:00"), r: [[T(8), -1.17, 37.7238], [T(29, "17:00"), -1.17, 37.7238], [T(29, "18:30"), -1.06, 37.665], [T(29, "19:40"), -.995, 37.612], [T(29, "20:00"), -.9875, 37.6005]] }
};
const AVIONES = [
  { n: "Aviación franquista", desde: T(5, "10:20"), hasta: T(5, "11:10"), grupo: 3, r: [[T(5, "10:20"), -.945, 37.612], [T(5, "10:40"), -.985, 37.5965], [T(5, "11:10"), -1.045, 37.575]] },
  { n: "Hidroavión Heinkel 60", desde: T(7, "08:52"), hasta: T(7, "09:32"), r: [[T(7, "08:52"), -.99, 37.575], [T(7, "09:00"), -.90, 37.515], [T(7, "09:06"), -.845, 37.490], [T(7, "09:12"), -.86, 37.470], [T(7, "09:19"), -.905, 37.503], [T(7, "09:32"), -1.00, 37.47]] }
];
/* Señales puntuales sobre el mapa */
const EVENTOS = [
  { k: "bomba", h: T(5, "10:36"), p: [-.9845, 37.5975] }, { k: "bomba", h: T(5, "10:40"), p: [-.9905, 37.5992] }, { k: "bomba", h: T(5, "10:44"), p: [-.9935, 37.5985] }, { k: "bomba", h: T(5, "10:49"), p: [-.9890, 37.6015] },
  { k: "radio", h0: T(5, "14:20"), h1: T(5, "17:20"), p: [-.986, 37.6], q: [-3.70, 42.34], b: "s" },
  { k: "combate", h0: T(5, "18:30"), h1: T(6, "19:00"), p: [-.9915, 37.6012] }, { k: "combate", h0: T(5, "19:00"), h1: T(7, "08:30"), p: [-.9863, 37.6052] }, { k: "combate", h0: T(4, "21:30"), h1: T(5, "06:30"), p: [-.9871, 37.5988] },
  { k: "tiro", h0: T(6, "06:35"), h1: T(6, "08:00"), de: "parajola", a: [-.985, 37.538], cada: 1.7 },
  { k: "tiro", h0: T(6, "21:00"), h1: T(7, "00:30"), de: "aguilones", a: [-1.0180, 37.5815], cada: .95 }, { k: "tiro", h0: T(6, "21:20"), h1: T(6, "23:00"), de: "parajola", a: [-.9545, 37.5608], cada: 3.1 },
  { k: "radio", h0: T(7, "05:30"), h1: T(7, "08:10"), p: [-.95, 37.37], b: "s" },
  { k: "disparo", id: "aviso", h: T(7, "10:51"), de: "sanleandro", a: [-.9800, 37.5802], tv: .7 },
  { k: "disparo", id: "primero", h: T(7, "10:59", 20), de: "parajola", a: [-.9690, 37.5640], tv: 1.7 },
  { k: "disparo", id: "impacto", h: T(7, "11:00", 45), de: "parajola", a: PECIO, tv: 1.5, da: 1 },
  { k: "radio", h0: T(7, "12:30"), h1: T(7, "15:00"), p: [-.95, 37.35], b: "s" },
  { k: "radio", h0: T(29, "20:30"), h1: T(29, "23:30"), p: [-.9871, 37.5988], b: "s" }
];

/* Encuadres: [lon0, lat0, lon1, lat1] */
const CAM = {
  espana: [-6.4, 35.4, 4.4, 42.9], medit: [-3.6, 35.3, 10.6, 41.2], levante: [-2.4, 36.95, 1.9, 40.35], radio: [-5.2, 36.0, 1.6, 43.0], oran: [-3.2, 35.3, 1.8, 38.6],
  grao: [-.75, 39.2, 1.25, 40.25], costa: [-1.32, 37.24, -.48, 37.69], brigada: [-2.2, 37.3, .9, 39.75], olite: [-1.3, 37.1, 1.5, 39.2],
  bahia: [-1.034, 37.549, -.932, 37.614], ciudad: [-1.004, 37.5915, -.968, 37.6125], salida: [-1.016, 37.555, -.945, 37.609], entrada: [-1.03, 37.485, -.835, 37.60],
  parajola: [-1.034, 37.569, -.985, 37.607], duelo: [-1.034, 37.548, -.935, 37.598], boca: [-1.000, 37.5605, -.955, 37.5925], tiro: [-1.028, 37.549, -.947, 37.594], choque: [-.9775, 37.5525, -.9515, 37.5668], impacto: [-.981, 37.5505, -.944, 37.572], alamo: [-1.196, 37.575, -.93, 37.735]
};

const ESCENAS = [
  { acto: "La sublevación", fecha: "Finales de febrero de 1939", t: "La última gran base", h: [[0, T(1, "09:00")], [1, T(1, "13:00")]], luz: 1,
    cam: [[0, "espana", 0], [.24, "bahia", 4.5]], et: ["cartagena", "burgos", "madrid", "arsenal", "galeras", "sanjulian", "parajola", "aguilones"], ships: ["flota"],
    x: "Perdida Cataluña, la República resiste en el centro y el sureste. Cartagena es su gran base naval: allí están la flota, el Arsenal y las baterías de costa que cierran el puerto. La ciudad vive bajo las bombas: solo en febrero, al menos seis días de ataques aéreos.",
    f: [["GV", "73-75"], ["PA", "1-2"]] },
  { fecha: "Viernes 3 y sábado 4 de marzo", t: "Un relevo que lo precipita todo", h: [[0, T(3, "06:00")], [1, T(4, "20:30")]], luz: 1,
    cam: [[0, "brigada", 3]], et: ["bunol", "valencia", "murcia", "cartagena"],
    x: "El presidente Negrín nombra jefe de la base a Francisco Galán, comunista y de su confianza. Desde Buñol envía en su apoyo a la Brigada Mixta 206, que manda Artemio Precioso. En Cartagena, muchos mandos dan ya la guerra por perdida y rechazan el nombramiento.",
    f: [["PA", "5"], ["GV", "76-79"]] },
  { fecha: "Noche del sábado 4 de marzo", t: "Estalla la sublevación", h: [[0, T(4, "21:00")], [1, T(5, "07:30")]],
    cam: [[0, "ciudad", 4]], et: ["capitania", "parque", "arsenal"], ships: ["flota"],
    x: "Galán llega a tomar el mando y es detenido. En la base conviven dos conspiraciones: la de quienes quieren negociar la paz con el coronel Casado y la de la quinta columna, que quiere entregar Cartagena a Franco. Al amanecer se impone la segunda, con el general Barrionuevo al frente.",
    f: [["PA", "4-5"], ["GV", "77-78"]] },
  { fecha: "Domingo 5 de marzo, por la mañana", t: "Bombas y un ultimátum", reloj: 1, h: [[0, T(5, "10:20")], [.55, T(5, "11:00")], [1, T(5, "11:55")]],
    cam: [[0, "ciudad", 0]], et: ["parque", "arsenal", "capitania"], ships: ["flota"],
    x: "La aviación franquista bombardea el puerto y alcanza a varios destructores. Los sublevados controlan las baterías de costa y dan un plazo a la escuadra: o sale o abrirán fuego. El almirante Buiza, que ya no cree en la resistencia, decide hacerse a la mar.",
    n: "Las fuentes sitúan el bombardeo a las 10:30 o a las 11:30. El plazo fue de un cuarto de hora según el informe del comandante Lombardero; otras versiones lo alargan hasta las 12:30.",
    f: [["GV", "78"], ["PA", "5"], ["WS", ""]] },
  { fecha: "Domingo 5 de marzo, mediodía", t: "La flota se marcha", h: [[0, T(5, "12:00")], [.5, T(5, "13:00")], [.62, T(5, "16:00")], [1, T(7, "04:00")]], luz: 1,
    cam: [[0, "salida", 2.5], [.5, "medit", 5]], et: ["cartagena", "argel", "bizerta", "parajola", "aguilones"], ships: ["flota"], nombres: ["flota"],
    x: "Tres cruceros y ocho destructores salen con más de seiscientos civiles y con Galán a bordo. No volverán: acabarán en Bizerta, en el Túnez francés. La República pierde el único medio con el que podía evacuar a miles de personas.",
    f: [["GV", "78-79"], ["WS", ""]] },
  { acto: "La expedición", fecha: "Domingo 5 de marzo, 14:20", t: "Franco ordena el desembarco", h: [[0, T(5, "14:20")], [1, T(5, "17:15")]], reloj: 1, luz: 1,
    cam: [[0, "radio", 4]], et: ["burgos", "castellon", "malaga", "cartagena"],
    x: "Los sublevados comunican por radio a Burgos que dominan la plaza y piden ayuda. Franco ya ha puesto en marcha una expedición: cerca de treinta barcos y unos veinte mil hombres, que deben estar listos en menos de 48 horas. La rapidez se antepone a la seguridad.",
    f: [["PA", "2 y 16-17"], ["GV", "79-81"]] },
  { fecha: "Domingo 5 de marzo, por la tarde", t: "La Brigada 206 entra en la ciudad", h: [[0, T(5, "15:00")], [1, T(6, "00:00")]],
    cam: [[0, [-1.03, 37.585, -.95, 37.645], 4], [.55, "ciudad", 3]], et: ["dolores", "parque", "arsenal", "capitania"], tropas: ["brigada"],
    x: "La brigada de Precioso, acampada a las afueras, entra en Cartagena con tanques de la base de Archena. Va cercando a los sublevados en el Arsenal y en el Parque de Artillería. Barrionuevo sigue asegurando por radio que la base es suya, y en Burgos le creen.",
    n: "Pérez Adán sitúa la entrada en la tarde del día 5. Gómez Vizcaíno recoge las primeras noticias en el Arsenal en la mañana del 6.",
    f: [["PA", "5, 17 y 27"], ["GV", "79"]] },
  { fecha: "Noche del 5 al 6 de marzo", t: "Cada barco por su cuenta", reloj: 1, h: [[0, T(5, "22:30")], [1, T(6, "09:55")]],
    cam: [[0, "grao", 4.5]], et: ["castellon", "valencia"], ships: ["lazaro", "sister", "marte", "jupiter", "vulcano", "sebastian", "olite", "penafiel", "gibralfaro", "monforte"], nombres: ["lazaro", "marte", "vulcano", "sebastian", "olite"],
    x: "La 83 División embarca en el Grao de Castellón. No hay convoy: cada barco zarpa en cuanto está lleno. El primero sale a medianoche; los minadores, de madrugada. Los mercantes más lentos quedan para el final y navegarán solos junto a más de 150 millas de costa enemiga.",
    f: [["GV", "80-81"], ["PA", "14-17"]] },
  { fecha: "Lunes 6 de marzo, 10:00", t: "El Castillo Olite", reloj: 1, h: [[0, T(6, "10:00")], [1, T(6, "15:30")]],
    cam: [[0, "grao", 0]], et: ["castellon", "valencia"], ships: ["olite", "penafiel", "gibralfaro", "monforte"], nombres: ["olite"],
    img: ["img/zaandijk.webp", "El barco en los años veinte, con su primer nombre, Zaandijk. Autor desconocido, dominio público (Wikimedia Commons)."],
    x: "Carguero holandés de 1921 y después soviético, fue capturado en el Estrecho en 1938. Lleva a dos batallones del regimiento Zamora, artilleros, personal jurídico y tripulación; la mayoría son gallegos. Su radio no funciona: no podrá recibir ninguna orden.",
    n: "Embarcados: 2.112 según Pérez Adán y 1.923 según Gómez Vizcaíno. El primero habla de una radio averiada; el segundo, de un barco sin estación de radio.",
    f: [["PA", "6-8, 15 y 19"], ["GV", "81-82"]] },
  { fecha: "Lunes 6 de marzo", t: "Barcos sin puerto", reloj: 1, h: [[0, T(6, "05:30")], [.45, T(6, "09:00")], [1, T(6, "20:30")]],
    cam: [[0, [-1.10, 37.43, -.78, 37.615], 4], [.5, "costa", 4]], et: ["cartagena", "parajola", "aguilones", "jorel", "chapa"], ships: ["cantabrico", "marnegro", "destructores", "lazaro", "sister", "marte", "vulcano", "jupiter"], nombres: ["cantabrico", "marnegro", "destructores"],
    x: "El almirante Moreno espera ante la bocana, pero el fuego de las baterías lo obliga a retirarse. Franco asume el mando directo. Los barcos van llegando sin saber dónde desembarcar: ¿en el puerto, en Portmán, en Cabo de Palos? Nadie ha previsto lanchas para hacerlo en una playa.",
    f: [["GV", "83"], ["PA", "16-17 y 26-27"], ["WS", ""]] },
  { fecha: "Lunes 6 de marzo, 17:30", t: "La Parajola cambia de manos", reloj: 1, h: [[0, T(6, "15:35")], [.7, T(6, "17:30")], [1, T(6, "18:20")]],
    cam: [[0, "parajola", 4]], et: ["parajola", "arsenal", "galeras"], tropas: ["guirao"],
    x: "Una compañía de la 206, al mando del capitán Cristóbal Guirao, ocupa la batería sin resistencia. Su jefe, el capitán Antonio Martínez Pallarés, se había sumado a la sublevación y esperaba barcos amigos. Desde ahora tiene a Guirao al lado.",
    f: [["PA", "11-12"], ["BC", ""], ["GV", "80"]] },
  { fecha: "Noche del 6 al 7 de marzo", t: "Duelo entre baterías", reloj: 1, h: [[0, T(6, "20:50")], [1, T(7, "00:40")]],
    cam: [[0, "duelo", 3]], et: ["parajola", "aguilones", "islote"],
    x: "Aguilones, todavía en manos sublevadas, bombardea La Parajola hasta pasada la medianoche. Quiere inutilizarla antes de que llegue la expedición, y casi lo logra: de sus tres cañones solo queda útil uno, sin dirección de tiro.",
    f: [["PA", "11"], ["GV", "80 y 83"], ["BC", ""]] },
  { acto: "El Castillo Olite", fecha: "Noche del 6 al 7 de marzo", t: "Una noche a ciegas", reloj: 1, h: [[0, T(6, "17:00")], [1, T(7, "05:30")]],
    cam: [[0, "olite", 4.5]], et: ["cartagena", "ibiza", "valencia"], ships: ["olite", "penafiel", "sebastian", "lazaro", "vulcano", "cantabrico"], nombres: ["olite"],
    x: "El Olite navega lejos de la costa, como se le ha ordenado. A bordo hay canciones y vino: todos creen que la guerra se acaba. Durante la noche, el puente intenta comunicarse con algún otro barco de la expedición. No lo consigue.",
    f: [["PA", "19"]] },
  { fecha: "Martes 7 de marzo, al amanecer", t: "La orden que no llega", reloj: 1, h: [[0, T(7, "05:30")], [1, T(7, "08:15")]],
    cam: [[0, "costa", 4.5]], et: ["cartagena", "aguilones", "chapa", "parajola"], ships: ["olite", "sebastian", "lazaro", "sister", "marte", "vulcano", "jupiter", "cantabrico", "marnegro", "destructores", "malaga"], nombres: ["olite", "vulcano"],
    x: "Las baterías de levante están cayendo y el desembarco ya no es posible. Los barcos reciben la orden de mantenerse a unas trece millas de la costa. El Olite, sin radio y envuelto en la bruma, no se entera. No se envía a nadie a avisarlo.",
    f: [["PA", "18 y 20"], ["GV", "83"]] },
  { fecha: "Martes 7 de marzo, por la mañana", t: "Cae el Parque de Artillería", h: [[0, T(7, "06:30")], [1, T(7, "08:50")]], bruma: .5,
    cam: [[0, "ciudad", 4.5]], et: ["parque", "arsenal", "capitania"], tropas: ["brigada"],
    x: "La 206 asalta con tanquetas el último gran reducto de la sublevación. Muere el coronel Armentia y el general Barrionuevo cae prisionero. En los edificios de la ciudad ondea otra vez la bandera republicana.",
    f: [["GV", "80-81"], ["PA", "13 y 21"]] },
  { fecha: "Martes 7 de marzo, hacia las 9:00", t: "Un saludo mal entendido", reloj: 1, h: [[0, T(7, "08:45")], [.5, T(7, "09:32")], [1, T(7, "10:28")]],
    cam: [[0, "entrada", 4.5]], et: ["parajola", "aguilones", "islote"], ships: ["olite"], nombres: ["olite"],
    x: "Un hidroavión franquista sobrevuela el Olite y mueve las alas para avisarle de que se aleje. En el puente lo toman por la señal de que pueden entrar. Los artilleros de Aguilones, aún sublevados, saludan al barco con pañuelos y banderas. Todo parece en orden.",
    f: [["PA", "19-21"], ["GA", "204"]] },
  { fecha: "Martes 7 de marzo, antes de las 11:00", t: "En la boca del puerto", h: [[0, T(7, "10:36")], [.55, T(7, "10:50")], [1, T(7, "10:57", 30)]],
    cam: [[0, "boca", 4]], et: ["sanleandro", "islote", "galeras"], ships: ["olite"], nombres: ["olite"],
    x: "Con los prismáticos, un capitán que conocía bien Cartagena distingue banderas republicanas. En el puerto no desembarca nadie. Un cañón pequeño dispara desde la bocana y el alférez de navío Lazaga ordena virar hacia mar abierto. El barco entra en el campo de tiro de La Parajola.",
    n: "El primer cañonazo salió de San Leandro (Gómez Vizcaíno), del faro de Navidad (Pérez Adán) o de La Curra (Ayuntamiento de Fuente Álamo). Los tres puntos están en la bocana.",
    f: [["PA", "21-22"], ["GV", "83-84"], ["FA", ""]] },
  { fecha: "Martes 7 de marzo, hacia las 11:00", t: "La orden de fuego", h: [[0, T(7, "10:57", 30)], [.45, T(7, "10:59")], [.8, T(7, "10:59", 40)], [1, T(7, "11:00", 25)]],
    cam: [[0, "tiro", 3.5]], et: ["parajola", "aguilones", "islote"], ships: ["olite"], nombres: ["olite"],
    x: "Martínez Pallarés no quiere disparar. Guirao discute con él y saca la pistola. El primer proyectil pasa por encima del barco y levanta una columna de agua. El Olite busca refugio tras el islote de Escombreras e intenta embarrancar.",
    n: "Los dos estudios coinciden en las 11:00; hay testigos que recuerdan las 10:00 o las 12:00. Pérez Adán cuenta dos disparos de La Parajola; Gómez Vizcaíno, tres.",
    f: [["PA", "13 y 22"], ["GV", "83-84"]] },
  { fecha: "Martes 7 de marzo, hacia las 11:00", t: "El impacto", pausa: 5, h: [[0, T(7, "11:00", 25)], [.16, T(7, "11:01", 5)], [.4, T(7, "11:04")], [1, T(7, "11:16")]],
    cam: [[0, "choque", 3]], et: ["islote", "aguilones"], ships: ["olite"], nombres: ["olite"],
    x: "El siguiente disparo alcanza la zona donde van las municiones. La explosión parte el barco en dos a la altura del puente. La popa se hunde primero; después, la proa. En menos de quince minutos el Olite está en el fondo, a unos 24 metros. Solo asoman los mástiles.",
    f: [["PA", "22-23"], ["GV", "83"]] },
  { fecha: "Martes 7 de marzo, hasta las 19:00", t: "El rescate", h: [[0, T(7, "11:20")], [1, T(7, "18:30")]],
    cam: [[0, "impacto", 3]], et: ["escombreras", "islote", "aguilones"],
    x: "Los pescadores de Escombreras salen con sus barcas. En el islote ayuda la farera, María del Carmen Hevia. En el pueblo, vecinos, carabineros, el médico Estrada y el practicante Cañavate improvisan un puesto de socorro. El salvamento dura hasta las siete de la tarde.",
    nt: "Según Pérez Adán", n: "Al principio, algunas fuerzas republicanas de la costa dispararon contra los náufragos; después los ayudaron a ganar tierra.",
    f: [["GV", "84-85"], ["GA", "202-206"], ["PA", "23"]] },
  { fecha: "Martes 7 de marzo de 1939", t: "Más de mil doscientos muertos", h: [[0, T(7, "18:30")], [1, T(7, "18:55")]], victimas: 1, pausa: 4,
    cam: [[0, "tiro", 5]], et: ["islote", "escombreras"],
    x: "Pérez Adán cuenta 1.476 muertos. Gómez Vizcaíno da 1.223, y el Ayuntamiento habló de 1.200 en junio de 1939. Con cualquiera de las cifras, está considerado el hundimiento de un solo barco con más víctimas de la historia de España.",
    f: [["PA", "15 y 23"], ["GV", "84-85"]] },
  { acto: "Cartagena, después", fecha: "Martes 7 de marzo, por la tarde", t: "La plaza vuelve a la República", h: [[0, T(7, "12:15")], [1, T(8, "14:00")]], luz: 1,
    cam: [[0, "costa", 3], [.35, "levante", 5]], et: ["cartagena", "castellon", "ibiza", "malaga", "valencia"], ships: ["penafiel", "sebastian", "lazaro", "sister", "marte", "vulcano", "jupiter", "cantabrico", "marnegro", "destructores", "malaga", "gibralfaro", "monforte"], nombres: ["penafiel"],
    x: "La Brigada 206 controla toda Cartagena y hace unos trescientos prisioneros. Al mediodía llega a los barcos la orden de «regresar a los puertos de salida lo antes posible». El Castillo Peñafiel, que venía detrás del Olite, se salva: llega a Ibiza con una vía de agua, cuatro muertos y 22 heridos.",
    f: [["PA", "18, 20 y 23"], ["WS", ""]] },
  { fecha: "Del 8 al 23 de marzo", t: "¿Dónde está el Olite?", h: [[0, T(9)], [1, T(15, "20:00")]], luz: 1, busca: 1,
    cam: [[0, [-3.0, 35.4, 4.2, 40.6], 4]], et: ["cartagena", "castellon", "burgos", "oran", "ibiza", "palma"], ships: ["canarias"], nombres: ["canarias"],
    x: "En Cartagena lo sabe todo el mundo; en Burgos, nadie. Aviones y cruceros buscan el barco durante una semana. El día 10, Radio Moscú cuenta lo ocurrido y el mando franquista no le da crédito. La pérdida no se reconoce oficialmente hasta el 23 de marzo, dieciséis días después.",
    f: [["PA", "3 y 23-25"]] },
  { fecha: "Del 8 al 28 de marzo", t: "Una ciudad en espera", h: [[0, T(16)], [1, T(27, "12:00")]], luz: 1,
    cam: [[0, "alamo", 4.5]], et: ["fuentealamo", "cartagena", "dolores", "escombreras"], tropas: ["naufragos"],
    x: "Caído Negrín, el Consejo de Casado entrega la base al coronel Joaquín Pérez Salas. Los supervivientes del Olite están presos en la iglesia de Fuente Álamo. Miles de personas llegan a Cartagena en busca de un barco para huir. El mar devolverá cadáveres durante meses.",
    f: [["EB", "153 y 157"], ["GV", "85"], ["PA", "23"]] },
  { fecha: "Miércoles 29 de marzo, 15:15", t: "El último barco", reloj: 1, h: [[0, T(29, "15:05")], [.45, T(29, "16:20")], [.55, T(29, "18:00")], [1, T(30, "05:30")]], luz: 1,
    cam: [[0, "salida", 4], [.48, "oran", 5]], et: ["cartagena", "oran", "arsenal", "parajola", "aguilones"], ships: ["campilo"], nombres: ["campilo"],
    x: "El petrolero Campilo zarpa hacia Orán con unas seiscientas personas. Es la última salida. En las calles ya hay banderas monárquicas, pero desde el Arsenal, el muelle y las baterías lo despiden con el puño en alto. Muchos otros se quedan en tierra.",
    f: [["EB", "148 y 153"]] },
  { fecha: "Miércoles 29 de marzo, por la noche", t: "Los náufragos toman la ciudad", reloj: 1, h: [[0, T(29, "16:50")], [.65, T(29, "20:05")], [1, T(29, "22:30")]],
    cam: [[0, "alamo", 4], [.55, "ciudad", 4]], et: ["fuentealamo", "dolores", "capitania", "parque", "arsenal"], tropas: ["naufragos"],
    x: "La quinta columna arma a los supervivientes del Olite, que llegan en camiones desde Fuente Álamo. Pérez Salas cumple la orden de entregar el mando y es detenido. Por la noche, un náufrago del Olite, Fernando López Canti, habla por radio a la ciudad como nuevo jefe de la base.",
    f: [["EB", "157-162"]] },
  { fecha: "Viernes 31 de marzo", t: "El último reducto", h: [[0, T(31, "08:30")], [1, T(31, "12:00")]],
    cam: [[0, "salida", 4]], et: ["cartagena", "parajola", "aguilones", "arsenal"], ships: ["entrada"], nombres: ["entrada"],
    x: "Las tropas franquistas ocupan Cartagena sin oposición. En el puerto entran, ahora sí, el Canarias, el Vulcano, el Mar Cantábrico y otros barcos de aquella expedición. Al día siguiente termina la guerra: han pasado veinticinco días desde el hundimiento.",
    f: [["EB", "162-163"], ["PA", "3"]] },
  { fecha: "De 1939 a 1941", t: "Dos fusilamientos y un exilio", h: [[0, T(31, "12:00")], [1, T(31, "13:00")]], luz: 1,
    cam: [[0, "parajola", 5]], et: ["parajola", "galeras"],
    x: "Pérez Salas es fusilado el 4 de agosto de 1939. A Martínez Pallarés lo fusilan en Murcia el 7 de marzo de 1941, dos años justos después del disparo que no quiso ordenar. Guirao huye por Águilas, combate en la Resistencia francesa y no vuelve a España hasta 1979.",
    f: [["EB", "163"], ["BC", ""], ["ED", ""]] },
  { fecha: "De 1939 a hoy", t: "Lo que queda", h: [[0, T(31, "13:00")], [1, T(31, "14:00")]], luz: 1, hoy: 1, pausa: 3,
    cam: [[0, "impacto", 5]], et: ["islote", "escombreras"],
    img: ["img/restos.webp", "Restos recuperados del pecio en 2004. Museo Histórico Militar de Cartagena. Foto: P4K1T0, CC BY-SA 4.0 (Wikimedia Commons)."],
    x: "El pecio se desguazó con explosivos en los años cincuenta y los diques del puerto actual, en verde sobre el mapa, cubrieron lo que quedaba. La gran cruz de hierro de 1956 se desmontó en 2001. En 2015 apareció en el Archivo Municipal la lista con los nombres de los embarcados.",
    f: [["ED", ""], ["GV", "86"], ["FO", ""], ["IGN", ""]] }
];
