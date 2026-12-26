// Menú, entrada y salida de cada juego, e instalación sin conexión.
import { PORTADAS, sol, nube, colina } from './arte.js';
import * as son from './sonido.js';
import { $, el, Vida, alTocar, mantener, icono, bicho, gritar, animar, chispas, limpiarParticulas } from './base.js';
import { granja } from './granja.js';
import { burbujas } from './burbujas.js';
import { donde } from './donde.js';
import { parejas } from './parejas.js';

const JUEGOS = { granja: ['La granja', granja], burbujas: ['Burbujas', burbujas], donde: ['¿Dónde está?', donde], parejas: ['Parejas', parejas] };
const menu = $('#menu'), escena = $('#escena'), casa = $('#casa'), altavoz = $('#altavoz');
let vida = null, vidaMenu = null, cambiando = false;

const sitio = (a, b, c, d, e, f) => `--vx:${a};--vy:${b};--vt:${c};--hx:${d};--hy:${e};--ht:${f};--vz:60;--hz:60`;
const COLOR = ['#ff5d6c', '#ff9f2e', '#3fae5a', '#2f9fd8', '#9a6fe0'];
let i = 0;
const letras = p => [...p].map(l => `<span style="color:${COLOR[i++ % 5]};--g:${[-5, 3, -2, 5, -3, 2][i % 6]}deg">${l}</span>`).join('');
menu.innerHTML = `
  <div class="cielo"></div><div class="astro-menu">${sol()}</div><div class="nube-menu a">${nube()}</div><div class="nube-menu b">${nube()}</div>
  ${colina('lejos', '#8ed073', '#b4e495')}${colina('cerca', '#5bb054', '#80cc6a')}
  <h1 aria-label="Mis animalitos"><span aria-hidden="true"><b>${letras('Mis')}</b> <b>${letras('animalitos')}</b></span></h1>
  <div class="juegos">${Object.entries(JUEGOS).map(([k, [n]]) => `<button class="tarjeta toca ${k}" data-juego="${k}" aria-label="${n}">${PORTADAS[k]}<span>${n}</span></button>`).join('')}</div>`;
for (const [n, s] of [['perro', sitio(20, 98, 31, 9, 101, 30)], ['gallo', sitio(51, 99, 26, 50, 103, 24)], ['oveja', sitio(81, 98, 31, 91, 101, 30)]]) menu.append(bicho(n, 'pieza', s));

function abrirMenu() {
  vidaMenu = new Vida();
  animar(vidaMenu, menu);
  let turno = 0;
  alTocar(vidaMenu, menu, '.toca', async (o, x, y) => {
    if (o.dataset.juego) return entrar(o.dataset.juego, x, y);
    const yo = ++turno, seg = gritar(o); chispas(x, y, 6);
    await vidaMenu.espera(seg * 1000 + 100);
    if (yo === turno) son.decir('nombre-' + o.dataset.bicho);
  }, (x, y) => { son.nota(); chispas(x, y); });
}

const iris = (x, y, al_reves) => {
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const f = [{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${r}px at ${x}px ${y}px)` }];
  return new Promise(ok => { const a = escena.animate(al_reves ? f.reverse() : f, { duration: 480, easing: 'ease-in-out' }); a.onfinish = a.oncancel = ok; setTimeout(ok, 700); });
};

async function entrar(nombre, x, y) {
  if (cambiando || vida) return;
  cambiando = true;
  vidaMenu.fin();
  vida = new Vida();
  escena.className = nombre; escena.hidden = false; casa.hidden = false; altavoz.hidden = true;
  delete escena.dataset.tono;
  son.callar();
  const intro = son.decir('juego-' + nombre) * 1000 + 250;
  JUEGOS[nombre][1](escena, vida, intro);
  await iris(x, y);
  menu.hidden = true; cambiando = false;
}

async function salir() {
  if (cambiando || !vida) return;
  cambiando = true;
  vida.fin(); vida = null;
  son.callar(); limpiarParticulas();
  menu.hidden = false; casa.hidden = true; altavoz.hidden = false;
  await iris(innerWidth / 2, innerHeight / 2, true);
  escena.hidden = true; escena.replaceChildren();
  cambiando = false;
  abrirMenu();
  actualizar();
}

const ANILLO = '<svg class="anillo" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="27"/></svg>';
casa.innerHTML = icono('casa') + ANILLO;
mantener(casa, salir);
function verAltavoz() { altavoz.innerHTML = icono(son.haySonido() ? 'sonido' : 'silencio') + ANILLO; altavoz.setAttribute('aria-label', son.haySonido() ? 'Quitar el sonido' : 'Poner el sonido'); }
mantener(altavoz, () => { son.alternarSonido(); verAltavoz(); son.nota(3); });
verAltavoz(); abrirMenu(); son.cargarSonidos();

// Nada de zoom, menús ni desplazamientos accidentales
for (const t of ['touchmove', 'gesturestart', 'contextmenu', 'dblclick', 'dragstart', 'selectstart'])
  document.addEventListener(t, e => e.preventDefault(), { passive: false });

// Si algo falla dentro de un juego, vuelve al menú en vez de quedarse trabado
for (const t of ['error', 'unhandledrejection']) addEventListener(t, () => salir());

// --- Sin conexión y actualizaciones ---
// Una versión nueva solo se aplica estando en el menú, nunca a media partida.
let registro = null, recargar = false;
function actualizar() {
  if (vida || !registro?.waiting || !navigator.serviceWorker.controller) return; // sin controlador es la primera instalación
  recargar = true; registro.waiting.postMessage('activar');
}
if ('serviceWorker' in navigator) {
  if (!navigator.serviceWorker.controller) navigator.serviceWorker.ready.then(() => {
    const a = el('<p class="aviso">Listo para jugar sin internet</p>');
    menu.append(a); setTimeout(() => a.remove(), 5000);
  });
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (recargar && !vida) location.reload(); });
  navigator.serviceWorker.register('sw.js').then(r => {
    registro = r; actualizar();
    r.addEventListener('updatefound', () => r.installing?.addEventListener('statechange', actualizar));
    document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); });
  }).catch(() => {});
}
