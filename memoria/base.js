// Piezas comunes a todos los juegos.
import { animal, ICONOS } from './arte.js';
import * as son from './sonido.js';

export const $ = (s, r = document) => r.querySelector(s);
export const azar = a => a[Math.floor(Math.random() * a.length)];
export const entre = (a, b) => a + Math.random() * (b - a);
export function mezclar(a) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export function el(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }

// Reúne todo lo que debe apagarse al salir de un juego: esperas, bucles y toques.
// Así nada sigue sonando ni moviéndose después.
export class Vida {
  constructor() { this.activa = true; this.relojes = new Set(); this.control = new AbortController(); }
  espera(ms) {
    return new Promise(ok => {
      if (!this.activa) return;
      const id = setTimeout(() => { this.relojes.delete(id); ok(); }, ms);
      this.relojes.add(id);
    });
  }
  async cada(ms, fn) { while (this.activa) { await this.espera(typeof ms === 'function' ? ms() : ms); fn(); } }
  cuadros(fn) {
    let antes = performance.now();
    const paso = t => { if (!this.activa) return; this.cuadro = requestAnimationFrame(paso); fn(Math.min(.05, Math.max(0, (t - antes) / 1000))); antes = t; };
    this.cuadro = requestAnimationFrame(paso);
  }
  oir(obj, tipo, fn, opciones) { obj.addEventListener(tipo, fn, { ...opciones, signal: this.control.signal }); }
  fin() { this.activa = false; this.relojes.forEach(clearTimeout); this.relojes.clear(); cancelAnimationFrame(this.cuadro); this.control.abort(); }
}

// --- Toques ---
export const dedos = new Set();
addEventListener('pointerdown', e => { if (e.isPrimary) dedos.clear(); dedos.add(e.pointerId); }, true);
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => dedos.delete(e.pointerId), true);
document.addEventListener('visibilitychange', () => dedos.clear());

// Responde al apoyar el dedo (no al soltarlo) y perdona los toques que caen un
// poco fuera: busca lo tocable más cercano.
export function alTocar(vida, zona, selector, fn, fuera = () => {}) {
  vida.oir(zona, 'pointerdown', e => {
    if (e.button) return;
    let obj = e.target.closest?.(selector);
    if (!obj || !zona.contains(obj)) {
      let mejor = 34; obj = null;
      for (const c of zona.querySelectorAll(selector)) {
        const r = c.getBoundingClientRect();
        if (!r.width) continue;
        const d = Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom));
        if (d < mejor) { mejor = d; obj = c; }
      }
    }
    obj ? fn(obj, e.clientX, e.clientY) : fuera(e.clientX, e.clientY);
  });
  // Teclado y VoiceOver
  vida.oir(zona, 'click', e => {
    if (e.detail !== 0) return;
    const obj = e.target.closest?.(selector);
    if (obj) { const c = centro(obj); fn(obj, c.x, c.y); }
  });
}
export const centro = o => { const r = o.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; };

// Botones para adultos: hay que mantenerlos pulsados con un solo dedo
export function mantener(boton, accion, ms = 900) {
  let id = 0, aviso = 0;
  const soltar = corto => {
    if (!id) return;
    clearTimeout(id); id = 0;
    boton.classList.remove('pulsando');
    if (corto) { boton.classList.add('avisa'); clearTimeout(aviso); aviso = setTimeout(() => boton.classList.remove('avisa'), 1800); }
  };
  boton.addEventListener('pointerdown', e => {
    e.stopPropagation();
    if (dedos.size > 1) return;
    boton.classList.add('pulsando');
    id = setTimeout(() => { soltar(false); accion(); }, ms);
  });
  for (const t of ['pointerup', 'pointercancel', 'pointerleave']) boton.addEventListener(t, () => soltar(true));
  addEventListener('pointerdown', () => { if (dedos.size > 1) soltar(false); });
  boton.addEventListener('click', e => { if (e.detail === 0) accion(); });
}
export const icono = n => ICONOS[n];

// --- Animales vivos ---
export const NOMBRE = { perro: 'el perro', gato: 'el gato', vaca: 'la vaca', cerdo: 'el cerdo', oveja: 'la oveja', gallo: 'el gallo', rana: 'la rana', pajaro: 'el pájaro' };
export const bicho = (nombre, clase = '', estilo = '') =>
  el(`<button class="bicho toca ${clase}" data-bicho="${nombre}" aria-label="${NOMBRE[nombre]}" style="${estilo}"><span class="cuerpo">${animal(nombre)}</span></button>`);

export function saltar(b, alto = 24) {
  $('.cuerpo', b)?.animate([
    { transform: 'none' }, { transform: 'scale(1.12,.84)', offset: .16 },
    { transform: `translateY(-${alto}%) scale(.94,1.08)`, offset: .42, easing: 'ease-in' },
    { transform: 'scale(1.1,.88)', offset: .76 }, { transform: 'scale(.98,1.03)', offset: .89 }, { transform: 'none' }
  ], { duration: 640, easing: 'ease-out' });
}
export function negar(b) {
  $('.cuerpo', b)?.animate([0, -7, 7, -6, 5, 0].map(g => ({ transform: `rotate(${g}deg)` })), { duration: 620, easing: 'ease-in-out' });
}
export function llamar(b) { // pista: "aquí estoy"
  $('.cuerpo', b)?.animate([{ transform: 'none' }, { transform: 'scale(1.1) rotate(-4deg)' }, { transform: 'scale(1.1) rotate(4deg)' }, { transform: 'scale(1.1) rotate(-4deg)' }, { transform: 'none' }], { duration: 900, easing: 'ease-in-out' });
}
export function hablar(b, seg) {
  b.classList.add('hablando');
  clearTimeout(b._boca);
  b._boca = setTimeout(() => b.classList.remove('hablando'), seg * 1000);
}
// Salta, hace su sonido y abre la boca. Devuelve cuánto dura.
export function gritar(b) {
  const seg = son.sonar(b.dataset.bicho);
  saltar(b); hablar(b, seg);
  return seg;
}
// Parpadeos y movimientos de orejas y cola, al azar y de uno en uno
export function animar(vida, zona) {
  vida.cada(() => entre(350, 1100), () => {
    const b = azar([...zona.querySelectorAll('.bicho:not(.dormido)')]);
    if (!b) return;
    const gesto = Math.random() < .7 ? 'parpadea' : 'mueve';
    b.classList.add(gesto);
    setTimeout(() => b.classList.remove(gesto), gesto === 'parpadea' ? 150 : 900);
  });
}

// --- Partículas: un solo lienzo encima de todo ---
const lienzo = $('#particulas'), g = lienzo.getContext('2d');
const COLORES = ['#ff5d6c', '#ffb01f', '#ffe14d', '#5ccb6a', '#3fb4ee', '#a77be8', '#fff'];
let P = [], andando = false, escala = 1;
const calma = matchMedia('(prefers-reduced-motion: reduce)');
function medir() {
  escala = Math.min(devicePixelRatio || 1, 2);
  lienzo.width = innerWidth * escala; lienzo.height = innerHeight * escala;
}
addEventListener('resize', medir); medir();

function pintar(t) {
  const dt = Math.min(.05, Math.max(0, (t - pintar.antes) / 1000)); pintar.antes = t;
  g.setTransform(escala, 0, 0, escala, 0, 0);
  g.clearRect(0, 0, innerWidth, innerHeight);
  P = P.filter(p => (p.vida -= dt) > 0 && p.y < innerHeight + 40);
  for (const p of P) {
    p.vy += p.peso * dt; p.vx *= 1 - p.roce * dt; p.vy *= 1 - p.roce * dt;
    p.x += p.vx * dt; p.y += p.vy * dt; p.giro += p.vg * dt;
    g.save();
    g.globalAlpha = Math.min(1, p.vida / .35) * p.alfa;
    g.translate(p.x, p.y); g.rotate(p.giro); g.fillStyle = g.strokeStyle = p.color;
    if (p.forma === 'papel') g.fillRect(-p.r, -p.r * .55, p.r * 2, p.r * 1.1 * Math.abs(Math.cos(p.giro * 1.7)) + 1);
    else if (p.forma === 'aro') { g.lineWidth = 5; g.beginPath(); g.arc(0, 0, p.r + (p.total - p.vida) * 190, 0, 7); g.stroke(); }
    else if (p.forma === 'gota') { g.beginPath(); g.ellipse(0, 0, p.r * .5, p.r * 1.3, 0, 0, 7); g.fill(); }
    else if (p.forma === 'estrella') {
      g.beginPath();
      for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? p.r * .45 : p.r; g.lineTo(Math.sin(a) * r, -Math.cos(a) * r); }
      g.fill();
    } else { g.beginPath(); g.arc(0, 0, p.r, 0, 7); g.fill(); }
    g.restore();
  }
  if (P.length) requestAnimationFrame(pintar); else andando = false;
}
function soltar(o) {
  if (P.length > 240) P.splice(0, 20);
  P.push({ vx: 0, vy: 0, peso: 0, roce: 0, giro: 0, vg: 0, alfa: 1, vida: 1, r: 6, total: o.vida || 1, forma: 'punto', color: '#fff', ...o });
  if (!andando) { andando = true; pintar.antes = performance.now(); requestAnimationFrame(pintar); }
}
export const limpiarParticulas = () => { P = []; };
export function chispas(x, y, n = 9, colores = COLORES) {
  for (let i = 0; i < n; i++) { const a = entre(0, 6.28), v = entre(90, 260); soltar({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, peso: 380, roce: 1.5, r: entre(7, 13), giro: a, vg: entre(-6, 6), vida: entre(.45, .85), forma: 'estrella', color: azar(colores) }); }
}
export function aro(x, y, r = 20, color = '#fff') { soltar({ x, y, r, vida: .32, forma: 'aro', color, alfa: .8 }); }
export function gotas(x, y, n = 12, color = '#d9f6ff') {
  for (let i = 0; i < n; i++) { const a = entre(0, 6.28), v = entre(80, 300); soltar({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, peso: 700, r: entre(3, 8), vida: entre(.3, .7), color }); }
}
export function gotaLluvia(x, y) { soltar({ x, y, vx: -20, vy: 480, r: 5, vida: 1.3, forma: 'gota', color: '#5fb6e8', alfa: .85 }); }
export function confeti() {
  const n = calma.matches ? 24 : 90;
  for (let i = 0; i < n; i++) soltar({ x: entre(0, innerWidth), y: entre(-innerHeight * .35, -10), vx: entre(-40, 40), vy: entre(120, 300), peso: 120, roce: .5, r: entre(5, 9), giro: entre(0, 6), vg: entre(-7, 7), vida: entre(2.2, 3.6), forma: 'papel', color: azar(COLORES) });
}

let elogio = 0;
export function celebrar(frases = ['bien', 'bravo']) { // confeti, campanitas y una felicitación distinta cada vez
  confeti(); son.exito();
  return son.decir(frases[elogio++ % frases.length]);
}
