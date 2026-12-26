// Burbujas: se revientan con el dedo y los animales caen en la bañera.
// Con cinco en el agua, hay fiesta y vuelta a empezar.
import { ANIMALES, animal, espuma } from './arte.js';
import * as son from './sonido.js';
import { $, el, azar, entre, centro, bicho, saltar, gritar, animar, chispas, gotas, aro, celebrar } from './base.js';

const LLENA = 5;

export function burbujas(zona, vida) {
  zona.innerHTML = `<div class="azulejos"></div><div class="aire"></div>
    <div class="banera"><div class="puestos"></div><div class="espuma">${espuma()}</div><div class="borde"></div></div>`;
  const aire = $('.aire', zona), puestos = $('.puestos', zona);
  let B = [], dentro = [], fiesta = false, sinSalir = 0, ancho = 0, alto = 0, base = 0, tam = 0;
  function medir() {
    ancho = zona.clientWidth; alto = zona.clientHeight;
    base = Math.min(ancho, alto);
    tam = Math.min(ancho * .36, alto * .25, 230);
    if (ancho > alto) tam = Math.min(alto * .4, ancho * .2, 260);
  }
  medir(); vida.oir(window, 'resize', medir);
  animar(vida, puestos);

  const cuantas = () => ancho > alto ? 7 : 6;
  function crear(x, y, chica) {
    const conAnimal = B.filter(b => b.animal).length;
    const libres = ANIMALES.filter(a => !dentro.includes(a) && !B.some(b => b.animal === a));
    const lleva = !chica && libres.length && (conAnimal < 3 || Math.random() < .3) ? azar(libres) : null;
    const d = chica ? tam * entre(.42, .55) : lleva ? tam * entre(.92, 1.08) : tam * entre(.55, .8);
    const o = el(`<div class="burbuja" style="width:${d}px;height:${d}px">${lleva ? animal(lleva) : ''}</div>`);
    aire.append(o);
    B.push({ o, d, animal: lleva, x: x ?? carril(d), y: y ?? alto + d * .6, v: entre(.075, .115) * alto * (chica ? 1.5 : 1), fase: entre(0, 6), vaiven: entre(.03, .07) * base });
  }
  // Busca un hueco para que las burbujas no salgan una encima de otra
  function carril(d) {
    let mejor = ancho / 2, lejos = -1;
    for (let i = 0; i < 9; i++) {
      const x = entre(d * .55, ancho - d * .55);
      const cerca = Math.min(...B.filter(b => b.y > alto * .55).map(b => Math.abs(b.x - x) - (b.d + d) / 2), 999);
      if (cerca > lejos) { lejos = cerca; mejor = x; }
    }
    return mejor;
  }
  function mover(b) { b.o.style.transform = `translate3d(${b.x + Math.sin(b.fase) * b.vaiven - b.d / 2}px,${b.y - b.d / 2}px,0) rotate(${Math.sin(b.fase * .8) * 5}deg)`; }

  for (let i = 0; i < 4; i++) { crear(); B[i].y = alto * (.2 + i * .19); mover(B[i]); }
  vida.cuadros(dt => {
    sinSalir += dt;
    if (B.length < cuantas() && sinSalir > .9) { sinSalir = 0; crear(); }
    for (const b of B) { b.y -= b.v * dt; b.fase += dt * 1.1; mover(b); }
    B = B.filter(b => { if (b.y > -b.d) return true; b.o.remove(); return false; });
  });

  function reventar(b) {
    B.splice(B.indexOf(b), 1);
    const x = b.x + Math.sin(b.fase) * b.vaiven, y = b.y;
    son.pop(); aro(x, y, b.d * .4); gotas(x, y, 10);
    b.o.remove();
    if (!b.animal) return;
    if (fiesta || dentro.length >= LLENA) { son.sonar(b.animal); chispas(x, y, 14); return; }
    aLaBanera(b.animal, x, y, b.d);
  }

  async function aLaBanera(nombre, x, y, d) {
    dentro.push(nombre);
    const ultimo = dentro.length === LLENA, o = bicho(nombre);
    puestos.append(o);
    const c = centro(o), cuerpo = $('.cuerpo', o);
    const seg = son.sonar(nombre);
    o.classList.add('hablando');
    cuerpo.animate([
      { transform: `translate(${x - c.x}px,${y - c.y}px) scale(${d * .72 / c.w})`, easing: 'cubic-bezier(.3,0,.5,1)' },
      { transform: `translate(${(x - c.x) * .8}px,${y - c.y - 40}px) scale(${d * .8 / c.w}) rotate(-10deg)`, offset: .25, easing: 'cubic-bezier(.6,0,.9,.6)' },
      { transform: 'none' }], { duration: 850, fill: 'backwards' });
    await vida.espera(830);
    son.chapuzon(); saltar(o, 12); gotas(centro(o).x, centro(o).y + c.h * .2, 16, '#fff');
    await vida.espera(Math.max(0, seg * 1000 - 830));
    o.classList.remove('hablando');
    if (!ultimo) { if (son.vozLibre()) son.decir('nombre-' + nombre); return; }
    fiesta = true;
    await vida.espera(300);
    celebrar();
    for (let v = 0; v < 2; v++) for (const p of [...puestos.children]) { saltar(p, 34); son.nota([...puestos.children].indexOf(p)); await vida.espera(170); }
    await vida.espera(2200);
    puestos.classList.add('vacia'); son.chapuzon();
    await vida.espera(650);
    puestos.replaceChildren(); puestos.classList.remove('vacia');
    dentro = []; fiesta = false;
  }

  function tocar(x, y, nuevo) {
    let mejor = null, d = 1;
    for (const b of B) { // cuenta como acierto también rozar el borde
      const r = Math.hypot(b.x + Math.sin(b.fase) * b.vaiven - x, b.y - y) / (b.d * .5 + (nuevo ? 26 : 4));
      if (r < d) { d = r; mejor = b; }
    }
    if (mejor) return reventar(mejor);
    if (!nuevo) return;
    const b = [...puestos.children].find(o => { const r = o.getBoundingClientRect(); return x > r.left && x < r.right && y > r.top && y < r.bottom; });
    if (b) { gritar(b); gotas(x, y, 8, '#fff'); return; }
    son.nota(); chispas(x, y, 6);
    if (B.length < 12) crear(x, y, true); // tocar el aire también hace una burbuja
  }
  vida.oir(zona, 'pointerdown', e => tocar(e.clientX, e.clientY, true));
  vida.oir(zona, 'pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons) tocar(e.clientX, e.clientY, false); }); // arrastrar el dedo también revienta
}
