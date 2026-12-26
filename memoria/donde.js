// ¿Dónde está?: la voz pregunta por un animal y su sombra aparece arriba.
// Equivocarse no resta nada: el animal dice quién es y se da una pista.
import { ANIMALES, animal } from './arte.js';
import * as son from './sonido.js';
import { $, azar, mezclar, alTocar, centro, bicho, saltar, negar, llamar, hablar, gritar, animar, chispas, celebrar, NOMBRE } from './base.js';

const TONOS = ['amarillo', 'menta', 'lila', 'durazno', 'azul'];

export async function donde(zona, vida, intro) {
  zona.innerHTML = `<div class="rayos-fondo"></div><div class="cartel"><div class="cuadro"></div></div><div class="tarimas"></div>`;
  const cuadro = $('.cuadro', zona), tarimas = $('.tarimas', zona);
  let buscado = null, abierta = false, seguidas = 0, ronda = 0, quieto = 0, fallos = 0;
  animar(vida, tarimas);

  const correcto = () => tarimas.querySelector(`[data-bicho="${buscado}"]`);
  const preguntar = () => { quieto = 0; return son.decir('donde-' + buscado); };

  async function nueva() {
    const n = ++ronda, cuantos = seguidas >= 3 ? 3 : 2;
    buscado = azar(ANIMALES.filter(a => a !== buscado));
    fallos = 0;
    zona.dataset.tono = TONOS[ronda % TONOS.length];
    cuadro.className = 'cuadro oculto'; cuadro.innerHTML = animal(buscado);
    const otros = mezclar(ANIMALES.filter(a => a !== buscado)).slice(0, cuantos - 1);
    tarimas.dataset.n = cuantos;
    tarimas.replaceChildren(...mezclar([buscado, ...otros]).map((a, i) => bicho(a, 'entra', `--i:${i}`)));
    son.voltear();
    await vida.espera(700);
    if (n !== ronda) return;
    abierta = true; preguntar();
  }

  async function acierto(b) {
    abierta = false;
    if (!fallos) seguidas++; else seguidas = Math.max(0, seguidas - 1);
    const c = centro(b); chispas(c.x, c.y, 16);
    cuadro.classList.remove('oculto'); b.classList.add('ganador');
    tarimas.querySelectorAll('.bicho').forEach(o => o.classList.toggle('apagado', o !== b));
    const seg = gritar(b);
    await vida.espera(seg * 1000 + 80);
    saltar(b, 34); celebrar([NOMBRE[buscado].startsWith('la') ? 'encontraste-la' : 'encontraste', 'bien', 'bravo']);
    await vida.espera(2300);
    nueva();
  }

  async function fallo(b) {
    const n = ronda; fallos++; abierta = false;
    negar(b); const seg = son.decir('nombre-' + b.dataset.bicho); hablar(b, seg);
    await vida.espera(seg * 1000 + 250);
    if (n !== ronda) return;
    abierta = true; preguntar(); llamar(correcto());
  }

  alTocar(vida, zona, '.tarimas .toca, .cartel', o => {
    quieto = 0;
    if (o.classList.contains('cartel')) { if (abierta) { preguntar(); saltar(o); } else son.nota(); return; }
    if (!abierta) { saltar(o, 10); son.nota(); return; }
    o.dataset.bicho === buscado ? acierto(o) : fallo(o);
  }, (x, y) => { son.nota(); chispas(x, y, 6); });

  vida.cada(1000, () => { // si pasa un rato sin tocar, repite la pregunta y da una pista
    if (abierta && ++quieto >= 7) { preguntar(); llamar(correcto()); }
  });
  await vida.espera(intro);
  nueva();
}
