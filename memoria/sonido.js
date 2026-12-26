// Motor de sonido. Todo pasa por Web Audio: responde al instante, admite
// varios dedos a la vez y funciona sin conexión.
import { ANIMALES } from './arte.js';

const FRASES = ['juego-granja', 'juego-burbujas', 'juego-donde', 'juego-parejas', 'bien', 'bravo', 'encontraste', 'encontraste-la',
  'iguales', 'mira', 'dia', 'noche', 'arcoiris', 'pollitos', 'manzanas', 'lluvia'];
const NOMBRES = [...ANIMALES, ...ANIMALES.map(a => 'nombre-' + a), ...ANIMALES.map(a => 'donde-' + a), ...FRASES];

const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
const leer = k => { try { return localStorage.getItem(k); } catch { return null; } };

let ctx = null, salida = null, ruido = null, revisar = false, probando = 0, fallidos = 0;
let encendido = leer('sonido') !== 'no';
const listos = new Map(), pedidos = new Map(), canales = {}, ultimo = {};

// Decodifica sin esperar al primer toque, para que el primer sonido ya esté listo
const decodificador = (() => {
  try { return new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 44100); } catch { return null; }
})();

function pedir(nombre) {
  if (!decodificador || pedidos.has(nombre)) return pedidos.get(nombre);
  const p = fetch(`sonidos/${nombre}.mp3`)
    .then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
    .then(b => decodificador.decodeAudioData(b))
    .then(b => { listos.set(nombre, b); })
    .catch(() => { pedidos.delete(nombre); }); // se vuelve a intentar la próxima vez que haga falta
  pedidos.set(nombre, p);
  return p;
}
export const cargarSonidos = () => Promise.all(NOMBRES.map(pedir));

function crear() {
  // Permite que el juego suene aunque el iPhone esté en silencio (iOS 16.4 o posterior)
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  const limite = ctx.createDynamicsCompressor(); // evita picos fuertes si se tocan muchas cosas a la vez
  limite.threshold.value = -16; limite.ratio.value = 8; limite.attack.value = .003; limite.release.value = .2;
  salida = ctx.createGain();
  salida.gain.value = encendido ? .9 : 0;
  salida.connect(limite); limite.connect(ctx.destination);
  ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = ruido.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}

// Cambia el motor por uno nuevo cuando el actual se quedó mudo sin remedio
function renovar() {
  ctx.close().catch(() => {});
  for (const c in canales) delete canales[c];
  crear();
}

// iOS solo deja empezar el sonido durante un toque, y a veces lo corta tras una
// llamada o al volver a la app. Por eso se revisa en cada toque.
function despertar() {
  try {
    if (!ctx) crear();
    const este = ctx, antes = ctx.currentTime, parado = ctx.state !== 'running';
    if (parado) ctx.resume().catch(() => {});
    if (probando || !(parado || revisar)) return;
    probando = setTimeout(() => {
      probando = 0;
      if (ctx !== este || document.hidden) return;
      if (este.state === 'running' && este.currentTime > antes) { revisar = false; fallidos = 0; return; }
      // Dice que suena pero no avanza, o lleva varios toques sin arrancar
      if (este.state === 'running' || ++fallidos >= 3) { revisar = false; fallidos = 0; renovar(); }
    }, 500);
  } catch { probando = 0; }
}
for (const t of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'])
  addEventListener(t, despertar, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => {
  if (!ctx) return;
  clearTimeout(probando); probando = 0; // la comprobación de antes de salir ya no vale
  if (document.hidden) ctx.suspend().catch(() => {});
  else { revisar = true; ctx.resume().catch(() => {}); }
});

function cortar(canal) {
  const a = canales[canal];
  if (!a) return;
  delete canales[canal];
  try {
    const t = ctx.currentTime;
    a.vol.gain.cancelScheduledValues(t);
    a.vol.gain.setValueAtTime(a.vol.gain.value, t);
    a.vol.gain.linearRampToValueAtTime(0, t + .04);
    a.fuente.stop(t + .05);
  } catch {}
}
export const callar = () => { for (const c in ultimo) delete ultimo[c]; for (const c of Object.keys(canales)) cortar(c); };

// Reproduce un archivo y devuelve cuánto dura, en segundos. Cada canal suena de
// uno en uno, así los toques seguidos no se convierten en ruido.
export function sonar(nombre, opciones = {}) {
  const { canal = 'animal', volumen = 1, velocidad = 1 } = opciones;
  const b = listos.get(nombre), pedido = ultimo[canal] = {};
  if (!b) { // todavía está bajando: suena al llegar, si no pasó ya el momento
    const limite = performance.now() + 2500;
    pedir(nombre)?.then(() => { if (ultimo[canal] === pedido && listos.has(nombre) && performance.now() < limite) sonar(nombre, opciones); });
    return .8;
  }
  const dura = b.duration / velocidad;
  if (!ctx || !encendido) return dura;
  cortar(canal);
  try {
    const fuente = ctx.createBufferSource(), vol = ctx.createGain();
    fuente.buffer = b; fuente.playbackRate.value = velocidad; vol.gain.value = volumen;
    fuente.connect(vol); vol.connect(salida);
    fuente.start();
    const a = canales[canal] = { fuente, vol, fin: performance.now() + dura * 1000 };
    fuente.onended = () => { vol.disconnect(); if (canales[canal] === a) delete canales[canal]; };
  } catch {}
  return dura;
}
export const decir = nombre => sonar(nombre, { canal: 'voz' });
export const vozLibre = () => !canales.voz || performance.now() > canales.voz.fin;

export const haySonido = () => encendido;
export function alternarSonido() {
  encendido = !encendido;
  guardar('sonido', encendido ? 'si' : 'no');
  if (!encendido) callar();
  if (salida) salida.gain.value = encendido ? .9 : 0;
  return encendido;
}

// --- Efectos hechos con código ---
const activo = () => ctx && encendido && ctx.state === 'running';

function tono(de, a, dura, vol, { tipo = 'sine', retraso = 0 } = {}) {
  if (!activo()) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + retraso;
  o.type = tipo;
  o.frequency.setValueAtTime(de, t);
  o.frequency.exponentialRampToValueAtTime(a, t + dura);
  g.gain.setValueAtTime(.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + .008);
  g.gain.exponentialRampToValueAtTime(.0001, t + dura);
  o.connect(g); g.connect(salida);
  o.start(t); o.stop(t + dura + .02);
  o.onended = () => g.disconnect();
}
function soplo(filtro, de, a, dura, vol, entrada = .01) {
  if (!activo()) return;
  const f = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime;
  f.buffer = ruido; f.loop = true; b.type = filtro;
  b.frequency.setValueAtTime(de, t); b.frequency.exponentialRampToValueAtTime(a, t + dura);
  g.gain.setValueAtTime(.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + entrada);
  g.gain.setValueAtTime(vol, t + Math.max(entrada, dura * .5));
  g.gain.exponentialRampToValueAtTime(.0001, t + dura);
  f.connect(b); b.connect(g); g.connect(salida);
  f.start(t, Math.random() * .5); f.stop(t + dura + .02);
  f.onended = () => g.disconnect();
}

const ESCALA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
let ultimaNota = 0;
export function nota(i = Math.floor(Math.random() * ESCALA.length)) {
  const ahora = performance.now();
  if (ahora - ultimaNota < 60) return; // una mano entera apoyada no debe sonar a golpe
  ultimaNota = ahora;
  const hz = ESCALA[i % ESCALA.length];
  tono(hz, hz, .5, .16, { tipo: 'triangle' }); tono(hz * 3, hz * 3, .16, .025);
}
export const pop = () => { tono(380 + Math.random() * 160, 1300, .07, .3); soplo('highpass', 2500, 4000, .05, .08, .003); };
export const caer = () => tono(210, 80, .16, .32);
export const voltear = () => soplo('bandpass', 900, 2600, .13, .22);
export const chapuzon = () => { soplo('bandpass', 1500, 380, .42, .3); tono(300, 900, .1, .12, { retraso: .1 }); tono(420, 1200, .09, .09, { retraso: .2 }); };
export const llover = s => soplo('lowpass', 2600, 2000, s, .1, .4);
export const piar = () => [0, .17, .34, .62, .79].forEach(r => tono(3900, 2700, .1, .11, { retraso: r }));
export const exito = () => [0, 2, 3, 5].forEach((n, i) => { tono(ESCALA[n], ESCALA[n], .55, .17, { tipo: 'triangle', retraso: i * .1 }); });
