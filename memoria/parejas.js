// Parejas: memoria para empezar. Primero se ven las cartas y luego se tapan.
// Empieza con dos parejas y sube hasta cuatro según va acertando.
import { ANIMALES, animal, huella } from './arte.js';
import * as son from './sonido.js';
import { $, el, azar, mezclar, alTocar, centro, animar, chispas, celebrar, NOMBRE } from './base.js';

const HUECO = 14;

export async function parejas(zona, vida, intro) {
  zona.innerHTML = `<div class="mantel"></div><div class="mesa"></div>`;
  const mesa = $('.mesa', zona);
  let cuantas = 2, ganadas = 0, primera = null, libre = false, fallos = 0, quieto = 0, ronda = 0;
  animar(vida, mesa);

  // Reparte las cartas en la cuadrícula que las deje más grandes
  function repartir() {
    const n = mesa.children.length, W = mesa.clientWidth, H = mesa.clientHeight;
    let lado = 0, col = 1, mejor = 0;
    for (let c = 1; c <= n; c++) {
      if (n % c) continue;
      const l = Math.min((W - HUECO * (c - 1)) / c, (H - HUECO * (n / c - 1)) / (n / c), 330);
      const nota = l * (1 - .06 * Math.abs(c - n / c)); // entre tamaños parecidos, la más cuadrada
      if (nota > mejor) { mejor = nota; lado = l; col = c; }
    }
    mesa.style.gridTemplateColumns = `repeat(${col},${Math.floor(lado)}px)`;
    mesa.style.gridAutoRows = Math.floor(lado) + 'px';
  }
  vida.oir(window, 'resize', repartir);

  const abrir = c => { c.classList.add('abierta'); c.setAttribute('aria-label', NOMBRE[c.dataset.bicho]); };
  const tapar = c => { c.classList.remove('abierta'); c.setAttribute('aria-label', 'carta tapada'); };
  const hermana = c => [...mesa.children].find(o => o !== c && o.dataset.bicho === c.dataset.bicho);

  async function nueva() {
    const yo = ++ronda;
    libre = false; primera = null; fallos = 0; quieto = 0;
    const lista = mezclar([...ANIMALES]).slice(0, cuantas);
    mesa.replaceChildren(...mezclar([...lista, ...lista]).map((a, i) =>
      el(`<button class="carta bicho toca entra" data-bicho="${a}" style="--i:${i}"><span class="cuerpo"><span class="dorso">${huella('#fff')}</span><span class="cara">${animal(a)}</span></span></button>`)));
    repartir();
    const cartas = [...mesa.children];
    cartas.forEach(tapar);
    await vida.espera(500 + cartas.length * 70);
    cartas.forEach(abrir); son.voltear(); son.decir('mira');
    await vida.espera(1900 + cuantas * 500);
    if (yo !== ronda) return;
    cartas.forEach(tapar); son.voltear();
    await vida.espera(350);
    libre = true;
  }

  async function tocar(c) {
    quieto = 0;
    if (!libre || c.classList.contains('abierta')) { if (c.classList.contains('lista')) son.sonar(c.dataset.bicho); saltarCarta(c); return; }
    abrir(c); son.voltear();
    const seg = son.sonar(c.dataset.bicho);
    c.classList.add('hablando');
    vida.espera(seg * 1000).then(() => c.classList.remove('hablando'));
    if (!primera) {
      primera = c;
      if (fallos >= 2) { // ya le costó: la pareja se asoma
        await vida.espera(1500);
        if (primera === c) saltarCarta(hermana(c));
      }
      return;
    }
    const a = primera; primera = null; libre = false;
    if (a.dataset.bicho !== c.dataset.bicho) {
      fallos++;
      await vida.espera(Math.max(1500, seg * 1000 + 300));
      tapar(a); tapar(c); son.voltear();
      await vida.espera(300);
      libre = true;
      return;
    }
    await vida.espera(Math.max(450, seg * 1000));
    for (const o of [a, c]) { o.classList.add('lista'); const m = centro(o); chispas(m.x, m.y, 12); saltarCarta(o, true); }
    fallos = 0; son.exito();
    const fin = [...mesa.children].every(o => o.classList.contains('lista'));
    const dice = son.decir('iguales');
    if (!fin) { await vida.espera(400); libre = true; return; }
    await vida.espera(dice * 1000 + 250);
    celebrar();
    for (const o of mesa.children) { saltarCarta(o, true); await vida.espera(110); }
    await vida.espera(2300);
    if (++ganadas % 2 === 0 && cuantas < 4) cuantas++;
    mesa.classList.add('recoge');
    await vida.espera(380);
    mesa.classList.remove('recoge');
    nueva();
  }
  function saltarCarta(c, alto) {
    c?.animate([{ transform: 'none' }, { transform: `translateY(${alto ? -12 : -5}%) scale(1.07) rotate(${alto ? 4 : -4}deg)` }, { transform: 'rotate(2deg)' }, { transform: 'none' }], { duration: 480, easing: 'ease-out' });
  }

  alTocar(vida, zona, '.carta', tocar, (x, y) => { son.nota(); chispas(x, y, 6); });
  vida.cada(1000, () => { if (libre && ++quieto >= 8) { quieto = 2; saltarCarta(primera ? hermana(primera) : azar([...mesa.children].filter(c => !c.classList.contains('lista')))); } });
  await vida.espera(intro);
  nueva();
}
