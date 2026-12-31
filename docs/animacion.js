/* Motor de la recreación. Todo se dibuja en función del tiempo de vídeo `v`: cualquier instante es reproducible. */
"use strict";
(() => {
const $ = s => document.querySelector(s), R = 6378.137, rad = Math.PI / 180;
const XY = (lo, la) => [R * lo * rad, R * Math.log(Math.tan(Math.PI / 4 + la * rad / 2))];
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mez = (a, b, t) => a + (b - a) * t;
const suave = t => t * t * (3 - 2 * t), rampa = (a, b, x) => suave(lim((x - a) / (b - a)));
const azar = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const COL = { r: "#5B2A86", s: "#B26B00", x: "#5A636B" }, PAPEL = "#EDE5D7", TINTA = "#22262B", AGUA = "#5F87AE";
const lienzo = $("#mapa"), g = lienzo.getContext("2d"), sinMovimiento = matchMedia("(prefers-reduced-motion: reduce)");
let W = 0, H = 0, z = 1, ox = 0, oy = 0, u = 1;               // z: px por km de proyección; u: escala de rótulos
const px = p => [(p[0] - ox) * z + W / 2, H / 2 - (p[1] - oy) * z];

/* ---------- Tiempo ---------- */
let v0 = 0;
ESCENAS.forEach((e, i) => {
  const pal = e.x.split(/\s+/).length;
  e.i = i; e.v0 = v0; e.dur = Math.max(10, pal / 3.1 + 3) + (e.n ? 3 : 0) + (e.pausa || 0); v0 += e.dur;
});
const TOTAL = v0;
const escenaEn = v => ESCENAS.find(e => v < e.v0 + e.dur) || ESCENAS[ESCENAS.length - 1];
const horaEn = (e, f) => { const k = e.h; for (let i = 1; i < k.length; i++) if (f <= k[i][0]) return mez(k[i - 1][1], k[i][1], (f - k[i - 1][0]) / (k[i][0] - k[i - 1][0])); return k[k.length - 1][1]; };
const videoDe = h => { for (const e of ESCENAS) for (let i = 1; i < e.h.length; i++) { const [a, b] = [e.h[i - 1], e.h[i]]; if (h >= a[1] && h <= b[1]) return e.v0 + e.dur * mez(a[0], b[0], (h - a[1]) / (b[1] - a[1])); } return -1; };
EVENTOS.forEach(e => { if (e.h) e.v = videoDe(e.h); });
const IMPACTO = EVENTOS.find(e => e.id === "impacto"); const vImpacto = IMPACTO.v + IMPACTO.tv;

/* ---------- Rutas ---------- */
[...Object.values(BARCOS), ...Object.values(TIERRA), ...AVIONES].forEach(b => { b.q = b.r.map(([t, lo, la]) => [t, ...XY(lo, la)]); });
Object.values(LUGARES).forEach(l => { l.q = XY(...l.p); });
const igual = (a, b) => a[1] === b[1] && a[2] === b[2];
const tang = (q, i, c) => { const a = q[i - 1], m = q[i], b = q[i + 1]; if (!a || !b || igual(a, m) || igual(m, b)) return 0; return (b[c] - a[c]) / (b[0] - a[0]); };
function pos(q, h) {
  if (h <= q[0][0]) return [q[0][1], q[0][2]];
  const n = q.length - 1; if (h >= q[n][0]) return [q[n][1], q[n][2]];
  let i = 0; while (h > q[i + 1][0]) i++;
  const a = q[i], b = q[i + 1], d = b[0] - a[0], t = (h - a[0]) / d; if (igual(a, b)) return [a[1], a[2]];
  const t2 = t * t, t3 = t2 * t;
  return [1, 2].map(c => (2 * t3 - 3 * t2 + 1) * a[c] + (t3 - 2 * t2 + t) * d * tang(q, i, c) + (3 * t2 - 2 * t3) * b[c] + (t3 - t2) * d * tang(q, i + 1, c));
}
const rumbo = (q, h) => { // busca el tramo con movimiento más cercano
  for (const d of [20, 120, 900, 5400, 21600, 86400]) { const a = pos(q, h - d), b = pos(q, h + d); if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 1e-4) return Math.atan2(-(b[1] - a[1]), b[0] - a[0]); } return 0;
};
const bando = (k, h) => { let b = "r"; for (const [t, x] of CONTROL[k]) if (h >= t) b = x; return b; };

/* ---------- Cámara ---------- */
const encuadre = c => { const b = typeof c === "string" ? CAM[c] : c, [x0, y0] = XY(b[0], b[1]), [x1, y1] = XY(b[2], b[3]); return [(x0 + x1) / 2, (y0 + y1) / 2, Math.max(x1 - x0, (y1 - y0) * W / H)]; };
const PLANOS = ESCENAS.flatMap(e => e.cam.map(([f, c, d]) => ({ v: e.v0 + f * e.dur, c, d })));
function vuelo(a, b, t) { // van Wijk y Nuij: zoom y desplazamiento a velocidad percibida constante
  const [x0, y0, w0] = a, [x1, y1, w1] = b, dx = x1 - x0, dy = y1 - y0, d2 = dx * dx + dy * dy, r = 1.3, r2 = r * r;
  if (d2 < 1e-9) return [x0, y0, w0 * Math.exp(t * Math.log(w1 / w0))];
  const d = Math.sqrt(d2), b0 = (w1 * w1 - w0 * w0 + r2 * r2 * d2) / (2 * w0 * r2 * d), b1 = (w1 * w1 - w0 * w0 - r2 * r2 * d2) / (2 * w1 * r2 * d);
  const r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0), r1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1), s = t * (r1 - r0) / r, c0 = Math.cosh(r0);
  const k = w0 / (r2 * d) * (c0 * Math.tanh(r * s + r0) - Math.sinh(r0));
  return [x0 + k * dx, y0 + k * dy, w0 * c0 / Math.cosh(r * s + r0)];
}
function camara(v) {
  let i = 0; while (i + 1 < PLANOS.length && PLANOS[i + 1].v <= v) i++;
  const p = PLANOS[i], fin = encuadre(p.c), t = p.d && !sinMovimiento.matches ? lim((v - p.v) / p.d) : 1;
  const c = t < 1 && i ? vuelo(encuadre(PLANOS[i - 1].c), fin, suave(t)) : fin;
  [ox, oy] = c; z = W / c[2];
}

/* ---------- Dibujo: mapa ---------- */
const HOJAS = {}; for (const n of ["entorno", "bahia"]) { const im = new Image(); im.onload = () => { HOJAS[n] = im; pinta(); }; im.src = `img/${n}.webp`; }
const traza = (a, cierra) => { g.moveTo((a[0] - ox) * z + W / 2, H / 2 - (a[1] - oy) * z); for (let i = 2; i < a.length; i += 2) g.lineTo((a[i] - ox) * z + W / 2, H / 2 - (a[i + 1] - oy) * z); if (cierra) g.closePath(); };
const curva = a => { const P = i => [(a[i] - ox) * z + W / 2, H / 2 - (a[i + 1] - oy) * z]; g.moveTo(...P(0)); for (let i = 2; i < a.length - 2; i += 2) { const p = P(i), q = P(i + 2); g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); } g.lineTo(...P(a.length - 2)); };
const visible = c => c[2] > -W / 2 / z + ox && c[0] < W / 2 / z + ox && c[3] > -H / 2 / z + oy && c[1] < H / 2 / z + oy;
const cota = a => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i < a.length; i += 2) { x0 = Math.min(x0, a[i]); x1 = Math.max(x1, a[i]); y0 = Math.min(y0, a[i + 1]); y1 = Math.max(y1, a[i + 1]); } return [x0, y0, x1, y1]; };
MAPA.ct = MAPA.tierra.map(cota); MAPA.ca = MAPA.aguas.map(n => n.map(cota));
function mapaBase(ancho) {
  g.fillStyle = "#E3E3DC"; g.fillRect(0, 0, W, H);
  const hoja = rampa(170, 112, ancho), det = rampa(30, 17, ancho);
  if (det < 1 || !HOJAS.bahia) {
    g.lineJoin = "round"; g.strokeStyle = AGUA;
    MAPA.aguas.forEach((n, k) => { g.globalAlpha = .5 - k * .058; g.lineWidth = 1; g.beginPath(); n.forEach((a, j) => visible(MAPA.ca[k][j]) && curva(a)); g.stroke(); });
    g.globalAlpha = 1; g.beginPath(); MAPA.tierra.forEach((a, j) => visible(MAPA.ct[j]) && traza(a, 1));
    g.fillStyle = "#F1EADC"; g.fill("evenodd"); g.strokeStyle = "#4F6F8E"; g.lineWidth = 1.3; g.stroke();
    if (ancho > 160) { g.globalAlpha = 1 - rampa(260, 160, ancho); g.fillStyle = "#4F759B"; g.font = `italic ${Math.round(24 * u)}px "Old Standard TT", serif`; g.textAlign = "center"; const [x, y] = px(XY(2.2, 37.9)); g.fillText("Mar Mediterráneo", x, y); g.globalAlpha = 1; }
  }
  for (const [n, al] of [["entorno", hoja], ["bahia", det]]) if (al > 0 && HOJAS[n]) {
    const m = MAPA.hojas[n], [x0, y0] = px([m[0], m[3]]), [x1, y1] = px([m[2], m[1]]);
    g.globalAlpha = al; g.drawImage(HOJAS[n], x0, y0, x1 - x0, y1 - y0);
    g.globalAlpha = 1;
  }
}
const noche = h => { const x = ((h % 86400) + 86400) % 86400 / 3600; return 1 - rampa(5.6, 7.4, x) * (1 - rampa(17.9, 19.6, x)); };

/* ---------- Dibujo: símbolos ---------- */
function casco(x, y, a, L, c, o = {}) {
  const B = Math.max(L * .17, 4.6);
  g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha *= o.al ?? 1;
  if (o.parte) { g.beginPath(); o.parte > 0 ? g.rect(L * .04, -B * 2, L, B * 4) : g.rect(-L, -B * 2, L * 1.0, B * 4); g.clip(); }
  g.beginPath(); g.moveTo(L / 2, 0); g.quadraticCurveTo(L * .30, -B * .56, L * .12, -B / 2); g.lineTo(-L * .38, -B / 2); g.quadraticCurveTo(-L / 2, -B * .42, -L / 2, 0); g.quadraticCurveTo(-L / 2, B * .42, -L * .38, B / 2); g.lineTo(L * .12, B / 2); g.quadraticCurveTo(L * .30, B * .56, L / 2, 0); g.closePath();
  g.lineWidth = 2.6; g.strokeStyle = "#FBF7EE"; g.stroke(); g.fillStyle = c; g.fill();
  if (o.prota && L > 26) { g.fillStyle = "#FBF7EE"; g.fillRect(-L * .02, -B * .3, L * .09, B * .6); g.fillStyle = TINTA; g.beginPath(); g.arc(-L * .09, 0, B * .17, 0, 7); g.fill(); g.fillStyle = "rgba(251,247,238,.5)"; for (const k of [-.36, -.24, .15, .27]) g.fillRect(L * k - L * .03, -B * .2, L * .07, B * .4); }
  g.restore();
}
function avion(x, y, a, c) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.strokeStyle = "#FBF7EE"; g.lineWidth = 2; g.beginPath(); for (const [i, j] of [[11, 0], [6, 2], [3, 2], [0, 12], [-4, 12], [-3, 2], [-9, 1.5], [-11, 5], [-13, 5], [-12, 0], [-13, -5], [-11, -5], [-9, -1.5], [-3, -2], [-4, -12], [0, -12], [3, -2], [6, -2]]) g.lineTo(i, j); g.closePath(); g.stroke(); g.fill(); g.restore(); }
const formacion = (n, a, s) => Array.from({ length: n }, (_, k) => { const f = Math.ceil(k / 2), l = k % 2 ? 1 : -1, x = -f * s * .8, y = f * l * s * .55; return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; });
const etiquetas = [];
const rotulo = (t, x, y, a = "left", c = null, fuerte = 0) => etiquetas.push([t, x, y, a, c, fuerte]);
function pintaRotulos() {
  if ($("#sala").matches(".portada,.fin")) { etiquetas.length = 0; return; }
  const puestos = [], t = Math.round(12.5 * u * 10) / 10; g.textBaseline = "middle"; g.textAlign = "left";
  for (const [txt, x, y, a, c, fuerte] of etiquetas) {
    g.font = `${fuerte ? 700 : 600} ${t}px "Libre Franklin", sans-serif`;
    const an = g.measureText(txt).width + (c ? 13 : 0) + 12, al = t + 9; let x0 = a === "right" ? x - an : a === "center" ? x - an / 2 : x, y0 = y - al / 2;
    if (x0 + an < 4 || x0 > W - 4 || y0 + al < 0 || y0 > H) continue; x0 = lim(x0, 6, W - an - 6); y0 = lim(y0, 6, H - al - 6);
    const libre = b => b > 2 && b + al < H - 2 && !puestos.some(q => x0 < q[2] + 2 && x0 + an > q[0] - 2 && b < q[3] + 1 && b + al > q[1] - 1);
    for (let k = 0; k < 90; k++) { const b = y0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 2; if (libre(b)) { y0 = b; break; } }
    puestos.push([x0, y0, x0 + an, y0 + al]);
    g.fillStyle = "rgba(251,248,241,.94)"; g.beginPath(); g.roundRect(x0, y0, an, al, 3); g.fill(); g.strokeStyle = "rgba(34,38,43,.28)"; g.lineWidth = 1; g.stroke();
    if (c) { g.fillStyle = c; g.fillRect(x0 + 6, y0 + al / 2 - 4, 8, 8); }
    g.fillStyle = TINTA; g.fillText(txt, x0 + 6 + (c ? 13 : 0), y0 + al / 2 + .5);
  }
  etiquetas.length = 0;
}
const humo = (x, y, edad, dura, tam, n, tono, sem = 1) => { if (edad < 0 || edad > dura) return; for (let k = 0; k < n; k++) { const nace = azar(k + sem) * dura * .35, e = edad - nace; if (e < 0) continue; const f = e / (dura - nace); if (f > 1) continue; const a = azar(k * 3 + sem) * 6.28, d = tam * (.25 + azar(k * 7 + sem)) * Math.sqrt(f), r = tam * (.22 + .5 * f) * (.6 + azar(k * 5 + sem) * .7); g.globalAlpha = (1 - f) * .42; g.fillStyle = tono; g.beginPath(); g.arc(x + Math.cos(a) * d + f * tam * .9, y + Math.sin(a) * d * .7 - f * tam * .7, r, 0, 7); g.fill(); } g.globalAlpha = 1; };
const fogonazo = (x, y, e, d, r) => { if (e < 0 || e > d) return; const f = 1 - e / d, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(255,248,214,${f})`); gr.addColorStop(.35, `rgba(244,170,66,${f * .75})`); gr.addColorStop(1, "rgba(200,80,20,0)"); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const chapuzon = (x, y, e, r) => { if (e < 0 || e > 2.4) return; const f = e / 2.4; g.strokeStyle = `rgba(48,86,128,${1 - f})`; g.lineWidth = 2; for (const k of [.4, .75, 1]) { g.beginPath(); g.arc(x, y, r * k * Math.sqrt(f) + 1, 0, 7); g.stroke(); } g.fillStyle = `rgba(255,255,255,${(1 - f) * .95})`; g.beginPath(); g.ellipse(x, y - r * .55 * Math.sin(Math.PI * Math.min(1, f * 1.5)), r * .14, r * .6 * (1 - f), 0, 0, 7); g.fill(); };
const arco = (a, b, f) => { const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - Math.hypot(b[0] - a[0], b[1] - a[1]) * .17], w = 1 - f; return [w * w * a[0] + 2 * w * f * c[0] + f * f * b[0], w * w * a[1] + 2 * w * f * c[1] + f * f * b[1]]; };
function proyectil(a, b, f) { if (f < 0 || f > 1) return; g.lineCap = "round"; for (let k = 0; k < 9; k++) { const p = arco(a, b, Math.max(0, f - k * .018)), q = arco(a, b, Math.max(0, f - (k + 1) * .018)); g.strokeStyle = `rgba(190,52,24,${1 - k / 9})`; g.lineWidth = 3.4 - k * .3; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); } }
const puntoDe = p => typeof p === "string" ? px(LUGARES[p].q) : px(XY(...p));

function estela(b, h) {
  const ini = b.prota ? b.q[1][0] : Math.max(b.q[0][0], h - 7 * 3600); if (h <= ini) return; const n = b.prota ? 150 : 40;
  // más muestras al final, donde la maniobra es cerrada
  g.beginPath(); for (let i = 0; i <= n; i++) { const f = i / n, p = px(pos(b.q, ini + (h - ini) * (1 - (1 - f) ** 3))); i ? g.lineTo(...p) : g.moveTo(...p); }
  g.setLineDash(b.prota ? [] : [2, 5]); g.strokeStyle = COL[b.b]; g.globalAlpha = b.prota ? .85 : .5; g.lineWidth = b.prota ? 2.2 : 1.6; g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
}
function barco(k, h, v, e) {
  const b = BARCOS[k]; if (h < b.desde || (!b.prota && h > b.hasta) || (b.prota && v >= vImpacto)) return;
  const q = pos(b.q, h), [x, y] = px(q), a = rumbo(b.q, h), L = Math.max((b.tam || 14) * u * (b.prota && z > 40 ? mez(2.4, 4.6, rampa(300, 380, z)) : 1), b.grupo ? 0 : .139 * z);
  estela(b, h);
  if (b.prota && z < 40) { g.strokeStyle = COL.s; g.lineWidth = 1.5; g.globalAlpha = .7; g.beginPath(); g.arc(x, y, L * .95, 0, 7); g.stroke(); g.globalAlpha = 1; }
  for (const [i, j] of formacion(b.grupo || 1, a, L * 1.15)) casco(x + i, y + j, a, L, COL[b.b], b);
  if ((e.nombres || []).includes(k)) rotulo(b.n, x + L * .75 + 6, y - L * .55 - 6, "left", COL[b.b], 1);
}
function pecio(h, v, e) {
  if (v < vImpacto) return; const [x, y] = px(XY(...PECIO)), L = Math.max(mez(41, 78, rampa(300, 380, z)) * u, .139 * z), a = rumbo(BARCOS.olite.q, T(7, "11:00", 50));
  let palos = 1;
  if (e.t === "El impacto") { const f = (h - T(7, "11:01")) / 840; palos = rampa(.62, .9, f); g.strokeStyle = "#FBF7EE"; g.lineWidth = 2; for (let k = 0; k < 3; k++) { const o = (v / 2.6 + k / 3) % 1; g.globalAlpha = (1 - o) * .8 * (1 - palos); g.beginPath(); g.ellipse(x, y, L * (.35 + o * .55), L * (.16 + o * .4), a, 0, 7); g.stroke(); } g.globalAlpha = 1; const pop = 1 - rampa(.12, .45, f), pro = 1 - rampa(.45, .95, f), s = L * .10 * lim(f * 5);
    if (pop > 0) casco(x - Math.cos(a) * s, y - Math.sin(a) * s, a - .16 * lim(f * 4), L * mez(.8, 1, pop), COL.s, { parte: -1, al: pop }); if (pro > 0) casco(x + Math.cos(a) * s, y + Math.sin(a) * s, a + .2 * lim(f * 3), L * mez(.8, 1, pro), COL.s, { parte: 1, al: pro }); }
  if (z > 14 && !e.hoy) { g.globalAlpha = palos; for (const s of [-.24, .24]) { const mx = x + Math.cos(a) * L * s, my = y + Math.sin(a) * L * s; g.strokeStyle = "#FBF7EE"; g.lineWidth = 4.5; for (let k = 0; k < 2; k++) { g.beginPath(); g.moveTo(mx, my + 1); g.lineTo(mx, my - 13); g.moveTo(mx - 4, my - 9); g.lineTo(mx + 4, my - 9); g.stroke(); g.strokeStyle = TINTA; g.lineWidth = 2; } } g.globalAlpha = 1; }
  if (e.hoy) { g.fillStyle = COL.s; g.strokeStyle = "#FBF7EE"; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, 6 * u, 0, 7); g.stroke(); g.fill(); }
  if (z > 14 && palos > .5 && e.et.includes("islote")) rotulo(e.hoy ? "Pecio (posición aproximada)" : "Mástiles del Olite", x + 14, y + (e.hoy ? 0 : 16), "left", COL.s);
}
function efectos(h, v, e) {
  for (const s of EVENTOS) {
    if (s.k === "bomba") { const d = v - s.v, [x, y] = puntoDe(s.p); if (s.v >= 0 && d >= 0 && d < 5 && e.i === 3) { humo(x, y, d, 5, 24 * u, 12, "#4A4A48", s.h % 97); fogonazo(x, y, d, .5, 30 * u); } }
    else if (s.k === "combate" && h > s.h0 && h < s.h1 && z > 14) { const [x, y] = puntoDe(s.p); for (let k = 0; k < 4; k++) { const c = v * 1.3 + k * .27 + s.h0 % 7, n = Math.floor(c), f = c - n; if (f < .45) fogonazo(x + (azar(n * 9 + k) - .5) * 46 * u, y + (azar(n * 13 + k) - .5) * 34 * u, f, .45, 11 * u); } g.strokeStyle = "rgba(178,52,24,.55)"; g.lineWidth = 1.6; const f = v / 1.8 % 1; g.globalAlpha = 1 - f; g.beginPath(); g.arc(x, y, 10 + f * 30 * u, 0, 7); g.stroke(); g.globalAlpha = 1; }
    else if (s.k === "radio" && h > s.h0 && h < s.h1) { const a = puntoDe(s.p); g.strokeStyle = COL[s.b]; g.lineWidth = 1.8; for (let k = 0; k < 3; k++) { const f = (v / 2.4 + k / 3) % 1; g.globalAlpha = (1 - f) * .85; g.beginPath(); g.arc(...a, f * 62 * u, 0, 7); g.stroke(); } if (s.q) { const b = puntoDe(s.q); g.globalAlpha = .8; g.setLineDash([3, 7]); g.lineDashOffset = -v * 26; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); g.setLineDash([]); g.lineDashOffset = 0; } g.globalAlpha = 1; }
    else if (s.k === "tiro" && h > s.h0 && h < s.h1) { const a = puntoDe(s.de), b0 = puntoDe(s.a), n = Math.floor(v / s.cada); for (let k = n - 4; k <= n; k++) { const d = v - k * s.cada, b = [b0[0] + (azar(k) - .5) * 40 * u, b0[1] + (azar(k + 9) - .5) * 30 * u]; fogonazo(...a, d, .35, 16 * u); proyectil(a, b, d / 1.2); humo(...b, d - 1.2, 2.6, 13 * u, 6, "#4A4A48", k); fogonazo(...b, d - 1.2, .4, 17 * u); } }
    else if (s.k === "disparo" && s.v >= 0) { const d = v - s.v, a = puntoDe(s.de), b = puntoDe(s.a); if (d < 0 || d > 22) continue; fogonazo(...a, d, .5, 24 * u); humo(...a, d, 3, 12 * u, 7, "#7A7A74", 5); proyectil(a, b, d / s.tv); if (!s.da) chapuzon(...b, d - s.tv, 24 * u); else { const m = d - s.tv; humo(b[0] + 10 * u, b[1] - 12 * u, m, 15, 95 * u, 34, "#5C6B54", 3); humo(...b, m, 7, 48 * u, 16, "#3A3D38", 8); fogonazo(...b, m, 1.1, 92 * u); if (m > 0 && m < 2.2) { g.strokeStyle = `rgba(255,255,255,${1 - m / 2.2})`; g.lineWidth = 3; g.beginPath(); g.arc(...b, m * 62 * u, 0, 7); g.stroke(); } } }
  }
  if (h > T(7, "11:18") && h < T(7, "19:00") && e.t === "El rescate") { const casa = XY(-.9608, 37.5640), nave = XY(...PECIO), isla = XY(-.9674, 37.5598); for (let k = 0; k < 8; k++) { const c = v * (.055 + azar(k) * .03) + azar(k + 5), f = .5 - .5 * Math.cos(c * 6.283), fin = k % 3 ? nave : isla, s = (azar(k + 2) - .5) * .32, t = (azar(k + 8) - .5) * .3, p = px([mez(casa[0] + s * .6, fin[0] + s, f), mez(casa[1], fin[1] + t, f)]), o = px([mez(casa[0] + s * .6, fin[0] + s, f + .01 * Math.sign(Math.sin(c * 6.283))), mez(casa[1], fin[1] + t, f + .01 * Math.sign(Math.sin(c * 6.283)))]); casco(...p, Math.atan2(o[1] - p[1], o[0] - p[0]), 13 * u, TINTA); } }
  if (e.busca) { const a = px(XY(-1.6, 40.2)), b = px(XY(3.6, 35.8)); g.fillStyle = "rgba(178,107,0,.10)"; g.strokeStyle = "rgba(178,107,0,.75)"; g.lineWidth = 1.6; g.setLineDash([6, 6]); g.beginPath(); g.ellipse((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (b[0] - a[0]) / 2, (b[1] - a[1]) / 2, 0, 0, 7); g.fill(); g.stroke(); g.setLineDash([]); for (let k = 0; k < 4; k++) { const c = v * .16 + k * 1.6, P = q => [mez(a[0], b[0], .5 + .32 * Math.sin(q * (1 + k * .17) + k)), mez(a[1], b[1], .5 + .32 * Math.cos(q * 1.31 + k * 2))], p = P(c), o = P(c + .02); avion(...p, Math.atan2(o[1] - p[1], o[0] - p[0]), COL.s); } }
}
const NUBE = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const k = c.getContext("2d"), gr = k.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(240,242,243,.9)"); gr.addColorStop(1, "rgba(240,242,243,0)"); k.fillStyle = gr; k.fillRect(0, 0, 256, 256); return c; })();
function bruma(h, v, e) { // sobre el mar, por anclajes geográficos
  const d = T(7), i = rampa(d + 4 * 3600, d + 7 * 3600, h) * (1 - rampa(d + 11.1 * 3600, d + 12.5 * 3600, h)) * (e.bruma ?? 1); if (i <= 0 || z < 3) return;
  for (let k = 0; k < 26; k++) { const lo = -1.42 + azar(k) * 1.0, la = 37.24 + azar(k + 40) * .33, p = px(XY(lo + Math.sin(v * .05 + k) * .012, la)), r = (9 + azar(k + 80) * 12) * z; if (p[0] + r < 0 || p[0] - r > W || p[1] + r < 0 || p[1] - r > H) continue; g.globalAlpha = i * mez(.42, .24, rampa(20, 90, z)); g.drawImage(NUBE, p[0] - r, p[1] - r * .55, r * 2, r * 1.1); } g.globalAlpha = 1;
}

/* ---------- Cuadro completo ---------- */
let v = 0;
function pinta() {
  if (!W) return; const e = escenaEn(v), f = lim((v - e.v0) / e.dur), h = horaEn(e, f); camara(v); u = W < 560 ? .84 : W > 1250 ? 1.1 : 1;
  const ancho = W / z; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.textBaseline = "alphabetic"; mapaBase(ancho);
  const n = e.luz ? 0 : noche(h); if (n > 0) { g.globalCompositeOperation = "multiply"; g.globalAlpha = n * .8; g.fillStyle = "#5E72A0"; g.fillRect(0, 0, W, H); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; }
  if (e.hoy) { const al = rampa(5, 7, v - e.v0); g.globalAlpha = al; g.strokeStyle = "#0E7A55"; g.lineWidth = 3.4; g.lineJoin = "round"; g.beginPath(); MAPA.hoy.forEach(a => traza(a)); g.stroke(); g.globalAlpha = 1; if (al > .5) { const p = px(XY(-.9710, 37.5652)); rotulo("Puerto actual", p[0] - 12, p[1], "right", "#0E7A55"); } }
  bruma(h, v, e);
  for (const k of e.et) { const l = LUGARES[k], [x, y] = px(l.q); if (l.t && ancho < 24) continue; const c = l.b ? COL[bando(l.b, h)] : null;
    if (l.b) { const r = 7.5 * u; g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillStyle = "#FBF7EE"; g.fillRect(-r - 2, -r - 2, 2 * r + 4, 2 * r + 4); g.fillStyle = c; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore(); }
    else if (k !== "islote" && k !== "escombreras") { g.fillStyle = "#FBF7EE"; g.strokeStyle = TINTA; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); g.stroke(); }
    rotulo(l.n, x + l.d[0], y + l.d[1], l.a, c); }
  const choque = e.t === "El impacto"; if (!choque) pecio(h, v, e);
  for (const k of e.ships || []) barco(k, h, v, e);
  for (const k of e.tropas || []) { const t = TIERRA[k]; if (h < t.desde || h > t.hasta) continue; const p = px(pos(t.q, h)), r = 9 * u; g.beginPath(); for (let i = 0; i <= 40; i++) { const q = px(pos(t.q, t.q[0][0] + (h - t.q[0][0]) * i / 40)); i ? g.lineTo(...q) : g.moveTo(...q); } g.strokeStyle = COL[t.b]; g.lineWidth = 3; g.globalAlpha = .75; g.setLineDash([7, 5]); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; g.fillStyle = COL[t.b]; g.strokeStyle = "#FBF7EE"; g.lineWidth = 2; g.beginPath(); g.rect(p[0] - r * 1.3, p[1] - r * .85, r * 2.6, r * 1.7); g.stroke(); g.fill(); g.lineWidth = 1.4; g.beginPath(); g.moveTo(p[0] - r * 1.3, p[1] - r * .85); g.lineTo(p[0] + r * 1.3, p[1] + r * .85); g.moveTo(p[0] - r * 1.3, p[1] + r * .85); g.lineTo(p[0] + r * 1.3, p[1] - r * .85); g.stroke(); rotulo(t.n, p[0] + 16 * u, p[1] + 20 * u, "left", COL[t.b], 1); }
  for (const a of AVIONES) if (h > a.desde && h < a.hasta) { const p = px(pos(a.q, h)), r = rumbo(a.q, h), ala = a.grupo ? 0 : Math.sin(v * 7) * .28; for (const [i, j] of formacion(a.grupo || 1, r, 30)) avion(p[0] + i, p[1] + j, r + ala, COL.s); rotulo(a.n, p[0] + 18, p[1] - 22, "left", COL.s, 1); }
  efectos(h, v, e); if (choque) pecio(h, v, e); pintaRotulos(); escala(); visor(e, h, f);
}
function escala() { // barra de distancia real en el centro del encuadre
  const lat = Math.atan(Math.sinh(oy / R)), k = z / Math.cos(lat); const op = [.2, .5, 1, 2, 5, 10, 20, 50, 100, 200, 400], d = op.filter(d => d * k < W * .26).pop() || .2, w = d * k, x = 14, y = H - 14;
  g.fillStyle = "rgba(251,248,241,.9)"; g.beginPath(); g.roundRect(x - 6, y - 21, w + 12, 27, 3); g.fill(); g.strokeStyle = TINTA; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y - 4); g.lineTo(x, y); g.lineTo(x + w, y); g.lineTo(x + w, y - 4); g.stroke(); g.fillStyle = TINTA; g.textBaseline = "alphabetic"; g.textAlign = "center"; g.font = '600 11px "Libre Franklin", sans-serif'; g.fillText(String(d).replace(".", ",") + " km", x + w / 2, y - 6);
}

/* ---------- Visor ---------- */
let puesta = -1, tablero = "", tocado = false;
for (const s of ["wheel", "pointerdown", "touchstart"]) $("#visor-cuerpo").addEventListener(s, () => { tocado = true; }, { passive: true });
function visor(e, h, f) {
  if (puesta !== e.i) {
    puesta = e.i; const acto = ESCENAS.slice(0, e.i + 1).reverse().find(s => s.acto).acto;
    $("#v-fecha").textContent = e.fecha; $("#v-titulo").textContent = e.t; $("#v-texto").textContent = e.x; $("#v-num").textContent = `${acto} · ${e.i + 1} de ${ESCENAS.length}`;
    $("#v-nota").hidden = !e.n; $("#v-nota h3").textContent = e.nt || "Las fuentes no coinciden"; $("#sala").classList.toggle("sin-tablero", !!(e.img || e.victimas)); tocado = false; $("#v-nota p").textContent = e.n || ""; $("#v-foto").hidden = !e.img; if (e.img) { $("#v-foto img").src = e.img[0]; $("#v-foto img").alt = e.img[1].split(".")[0]; $("#v-foto figcaption").textContent = e.img[1]; }
    $("#v-victimas").hidden = !e.victimas; $("#v-reloj").hidden = !e.reloj;
    $("#v-fuentes").replaceChildren(...e.f.map(([k, p]) => { const a = document.createElement("a"); a.href = "#f-" + k; a.textContent = FUENTES[k].corto + (p ? `, p. ${p}` : ""); a.onclick = () => para(); return a; }));
    $("#visor-cuerpo").scrollTop = 0; if (voz.on && marcha) voz.sigue(e);
  }
  if (marcha && !tocado) { const c = $("#visor-cuerpo"), m = c.scrollHeight - c.clientHeight; if (m > 6) c.scrollTop = m * rampa(.35, .85, f); } // si el texto no cabe, avanza solo
  if (e.reloj) { const m = Math.floor(((h % 86400) + 86400) % 86400 / 300) * 5, t = `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; if ($("#v-reloj").textContent !== t) $("#v-reloj").textContent = t; }
  if (e.victimas) puntos(rampa(.06, .62, f));
  const est = TABLERO.map(([n, c]) => { if (typeof c === "string") { const b = bando(c, h); return [n, b, b === "r" ? "República" : h > T(20) ? "Franquistas" : "Sublevados"]; } let s = c[0]; for (const x of c) if (h >= x[0]) s = x; return [n, s[1], s[2]]; });
  const cl = JSON.stringify(est); if (cl !== tablero) { const antes = tablero ? JSON.parse(tablero) : []; tablero = cl; $("#tablero").replaceChildren(...est.map(([n, b, t], i) => { const li = document.createElement("li"); li.className = "b-" + b + (antes[i] && antes[i][2] !== t ? " cambia" : ""); const s = document.createElement("span"); s.textContent = n; const q = document.createElement("b"); q.textContent = t; li.append(s, q); return li; })); }
}
function puntos(f) { // un punto por persona embarcada, con el recuento de Pérez Adán
  const c = $("#v-puntos"), an = c.clientWidth; if (!an) return; const N = 2112, col = 66, paso = an / col, fil = Math.ceil(N / col), al = Math.ceil(fil * paso); if (c.width !== Math.round(an * dpr)) { c.width = Math.round(an * dpr); c.height = al * dpr; c.style.height = al + "px"; }
  const k = c.getContext("2d"); k.setTransform(dpr, 0, 0, dpr, 0, 0); k.clearRect(0, 0, an, al); const m = Math.floor(f * 1476);
  for (let i = 0; i < N; i++) { const x = (i % col + .5) * paso, y = (Math.floor(i / col) + .5) * paso; k.beginPath(); k.arc(x, y, paso * .34, 0, 7); if (i < 1476) { k.fillStyle = i < m ? "#F2EDE1" : "#5B7087"; k.fill(); } else if (i < 1818) { k.fillStyle = "#E3A83B"; k.fill(); } else { k.strokeStyle = "#9FB2C4"; k.lineWidth = 1; k.stroke(); } }
}

/* ---------- Voz ---------- */
const voz = { on: false, hablando: false, turno: 0, escena: -1, frase: 0, espera: 0,
  elige() { const l = speechSynthesis.getVoices().filter(x => x.lang.startsWith("es")); return l.find(x => x.lang === "es-ES" && x.localService) || l.find(x => x.lang === "es-ES") || l[0]; },
  // el punto o los dos puntos solo cortan si les sigue un espacio: «1.476» y «11:00» se leen enteros
  frases(e) { const t = `${e.t}${/[.?!]$/.test(e.t) ? "" : "."} ${e.x}${e.n ? ` ${e.nt || "Las fuentes no coinciden"}. ${e.n}` : ""}`; return t.match(/.+?[.?!:;]+(?=\s|$)/g).map(f => f.trim()); },
  tono: () => lim(.98 * Math.sqrt(vel), .9, 1.4),
  ritmo(e) { const pal = this.frases(e).join(" ").split(/\s+/).length; return Math.min(1, e.dur / vel / (pal / (2.9 * this.tono()) + 1.5)); }, // la imagen se acompasa a la lectura
  di(e, desde = 0) {
    this.calla(); const id = this.turno, fr = this.frases(e), vv = this.elige(); this.escena = e.i; this.hablando = true; this.espera = 0;
    fr.slice(desde).forEach((t, k, a) => { const s = new SpeechSynthesisUtterance(t); s.lang = vv ? vv.lang : "es-ES"; if (vv) s.voice = vv; s.rate = this.tono(); s.onstart = () => { if (id === this.turno) this.frase = desde + k; };
      if (k === a.length - 1) s.onend = s.onerror = () => { if (id === this.turno) { this.hablando = false; this.frase = fr.length; } }; speechSynthesis.speak(s); });
  },
  sigue(e) { const fr = this.frases(e); if (this.escena !== e.i) { const f = (v - e.v0) / e.dur, tot = fr.join("").length; let n = 0, k = 0; while (k < fr.length - 1 && (n + fr[k].length) / tot <= f) n += fr[k++].length; this.frase = k; } if (this.frase < fr.length) this.di(e, this.frase); }, // retoma la frase en que se quedó
  calla() { this.turno++; this.hablando = false; if ("speechSynthesis" in window) speechSynthesis.cancel(); },
  pon(x) { this.on = x; $("#voz").setAttribute("aria-pressed", x); $("#voz .rotu").textContent = x ? "Voz activada" : "Activar voz"; } };

/* ---------- Reproducción ---------- */
let marcha = false, ultimo = 0, vel = 1, dpr = 1;
const min = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const barra = $("#barra"); barra.max = TOTAL.toFixed(1);
function estado() { barra.value = v; barra.style.setProperty("--p", v / TOTAL * 100 + "%"); $("#tiempo").textContent = `${min(v)} / ${min(TOTAL)}`; barra.setAttribute("aria-valuetext", escenaEn(v).t); }
function cuadro(t) { if (!marcha) return; const d = lim((t - ultimo) / 1000, 0, .1), e = escenaEn(v), fin = e.v0 + e.dur; ultimo = t; let n = v + d * vel * (voz.on && voz.hablando ? voz.ritmo(e) : 1); if (voz.on && voz.hablando && n >= fin - .05) { voz.espera += d; if (voz.espera > 25 || (voz.espera > 1 && !speechSynthesis.speaking)) voz.hablando = false; n = Math.max(v, fin - .05); } // si el navegador no avisa del final, no se queda parado
  v = Math.min(TOTAL - .001, n); pinta(); estado(); if (v >= TOTAL - .01 && !voz.hablando) { para(); $("#sala").classList.add("fin"); pinta(); return; } requestAnimationFrame(cuadro); }
function arranca() { if (v >= TOTAL - .05) v = 0; $("#sala").classList.remove("portada", "fin"); marcha = true; ultimo = performance.now(); $("#jugar").setAttribute("aria-label", "Pausar"); document.body.classList.add("en-marcha"); if (voz.on) voz.sigue(escenaEn(v)); requestAnimationFrame(cuadro); }
function para() { marcha = false; $("#jugar").setAttribute("aria-label", "Reproducir"); document.body.classList.remove("en-marcha"); voz.calla(); }
function salta(x) { v = lim(x, 0, TOTAL - .001); $("#sala").classList.remove("portada", "fin"); voz.calla(); voz.escena = -1; const antes = puesta; pinta(); estado(); if (voz.on && marcha && antes === puesta) voz.sigue(escenaEn(v)); }
let hayVoz = "speechSynthesis" in window;
const paso = d => { const e = escenaEn(v); salta(ESCENAS[lim(e.i + (d < 0 && v - e.v0 > 2.5 ? 0 : d), 0, ESCENAS.length - 1)].v0); };
$("#jugar").onclick = () => marcha ? para() : arranca(); const desdeCero = () => { v = 0; voz.escena = -1; voz.frase = 0; arranca(); }; $("#empezar").onclick = () => { voz.pon(hayVoz); desdeCero(); }; $("#muda").onclick = () => { voz.pon(false); desdeCero(); }; $("#otra").onclick = desdeCero;
$("#antes").onclick = () => paso(-1); $("#luego").onclick = () => paso(1); barra.oninput = () => salta(+barra.value);
$("#vel").onclick = () => { vel = vel === 1 ? 1.5 : vel === 1.5 ? 2 : 1; $("#vel").textContent = String(vel).replace(".", ",") + "×"; };
function miraVoces() { // sin voz en español se ofrece solo la versión de lectura
  const l = hayVoz || "speechSynthesis" in window ? speechSynthesis.getVoices() : []; hayVoz = "speechSynthesis" in window && (!l.length || l.some(x => x.lang.startsWith("es")));
  $("#voz").hidden = $("#muda").hidden = !hayVoz; const dur = ESCENAS.reduce((a, e) => a + e.dur / (hayVoz ? voz.ritmo(e) : 1), 0); $("#dura").textContent = `${Math.round(dur / 60)} minutos`; $("#rotulo").textContent = hayVoz ? "Ver y escuchar" : "Ver la recreación"; }
miraVoces(); if (hayVoz) speechSynthesis.addEventListener?.("voiceschanged", miraVoces);
$("#voz").onclick = () => { voz.pon(!voz.on); if (voz.on && marcha) { voz.escena = -1; voz.sigue(escenaEn(v)); } else voz.calla(); };
if (document.fullscreenEnabled) $("#pantalla").onclick = () => document.fullscreenElement ? document.exitFullscreen() : $("#sala").requestFullscreen(); else $("#pantalla").hidden = true;
lienzo.onclick = () => { if (!$("#sala").classList.contains("portada")) marcha ? para() : arranca(); };
addEventListener("keydown", ev => { if (ev.target.closest("a,select,input:not([type=range])") || ev.metaKey || ev.ctrlKey || ev.altKey) return; if (ev.key === " " && !ev.target.closest("button") && scrollY < innerHeight / 2) { ev.preventDefault(); marcha ? para() : arranca(); } else if (ev.key === "ArrowRight") { ev.preventDefault(); paso(1); } else if (ev.key === "ArrowLeft") { ev.preventDefault(); paso(-1); } });
document.addEventListener("visibilitychange", () => { if (document.hidden && marcha) para(); });

/* actos y marcas de escena en la barra */
const actos = ESCENAS.filter(e => e.acto); $("#actos").replaceChildren(...actos.map((e, i) => { const fin = actos[i + 1]?.v0 ?? TOTAL, b = document.createElement("button"); b.type = "button"; b.style.flexGrow = fin - e.v0; b.textContent = e.acto; b.title = e.acto; b.onclick = () => salta(e.v0); return b; }));
$("#marcas").replaceChildren(...ESCENAS.slice(1).map(e => { const i = document.createElement("i"); i.style.left = e.v0 / TOTAL * 100 + "%"; if (e.acto) i.className = "acto"; return i; }));
const globo = $("#globo"); barra.addEventListener("pointermove", ev => { const r = barra.getBoundingClientRect(), f = lim((ev.clientX - r.left) / r.width), e = escenaEn(f * TOTAL - .001); globo.textContent = e.t; globo.style.left = lim(f * r.width, 80, r.width - 80) + "px"; globo.hidden = false; }); barra.addEventListener("pointerleave", () => globo.hidden = true);
function mide() { const r = lienzo.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(2, devicePixelRatio || 1); lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr); pinta(); }
new ResizeObserver(mide).observe(lienzo); document.fonts.ready.then(() => pinta());
const q = new URLSearchParams(location.search).get("escena"); mide(); estado(); if (q) { const e = ESCENAS[lim(parseInt(q) - 1, 0, ESCENAS.length - 1)]; salta(e.v0 + lim(+(new URLSearchParams(location.search).get("s") || 0), 0, e.dur - .01)); }
})();
