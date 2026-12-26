// La granja: todo lo que se toca responde. No hay nada que ganar ni perder.
import { sol, luna, nube, granero, arbol, flor, estanque, mariposa, arcoiris, valla, colina } from './arte.js';
import * as son from './sonido.js';
import { $, el, entre, azar, alTocar, centro, bicho, saltar, gritar, animar, chispas, gotas, gotaLluvia, aro } from './base.js';

// Lugar de cada cosa: x, y (en % de la pantalla, donde pisa) y tamaño; en vertical y en horizontal
const LUGAR = {
  sol: [80, 18, 27, 46, 34, 32], nube1: [28, 15, 34, 30, 24, 38], nube2: [55, 26, 25, 64, 27, 32],
  granero: [25, 45, 42, 13, 62, 56], arbol: [80, 45, 36, 89, 65, 45], pajaro: [82, 30, 17, 90, 26, 20],
  valla: [53, 44, 26, 36, 53, 34],
  vaca: [27, 62.500, 34, 34, 74, 38], oveja: [70, 59.500, 30, 56, 69, 33], gallo: [50, 71, 25, 73, 78, 30],
  cerdo: [21, 80, 31, 17, 93, 36], perro: [78, 78, 32, 42, 97, 38], gato: [24, 97, 31, 62, 97.500, 35],
  estanque: [70, 98.500, 56, 86, 99.500, 66], rana: [70, 95.500, 28, 86, 95, 32],
  flor1: [48, 83, 10, 27, 97, 13], flor2: [7, 66, 9, 5, 80, 12], flor3: [93, 66, 9, 51, 82, 12], flor4: [44, 97, 11, 73, 95, 13], flor5: [58, 86, 9, 64, 74, 11]
};
const lugar = n => { const [a, b, c, d, e, f] = LUGAR[n]; return `--vx:${a};--vy:${b};--vt:${c};--hx:${d};--hy:${e};--ht:${f};--vz:${Math.round(b)};--hz:${Math.round(e)}`; };
const pieza = (n, dibujo, nombre, clase = '') => `<button class="pieza toca ${clase}" data-cosa="${nombre}" aria-label="${nombre}" style="${lugar(n)}"><span class="cuerpo">${dibujo}</span></button>`;

export function granja(zona, vida) {
  zona.innerHTML = `
    <div class="cielo"></div><div class="cielo de-noche">${Array.from({ length: 26 }, () => `<i style="left:${entre(2, 98)}%;top:${entre(2, 40)}%;--e:${entre(.5, 1.3)}"></i>`).join('')}</div>
    <div class="arco">${arcoiris()}</div>
    ${pieza('sol', sol() + luna(), 'sol', 'astro')}${pieza('nube1', nube(), 'nube', 'flota')}${pieza('nube2', nube(), 'nube', 'flota lenta')}
    ${colina('lejos', '#8ed073', '#b4e495')}${colina('medio', '#74c062', '#97d97c')}
    ${pieza('valla', valla(), 'valla', 'quieta')}${pieza('granero', granero(), 'granero')}${pieza('arbol', arbol(), 'árbol')}
    ${colina('cerca', '#5bb054', '#80cc6a')}
    ${pieza('estanque', estanque(), 'estanque')}
    ${['#ff7eb6', '#fff', '#ff9f45', '#b58cf0', '#ff5d6c'].map((c, i) => pieza('flor' + (i + 1), flor(c, c === '#fff' ? '#ffb01f' : '#ffe14d'), 'flor', 'f' + i)).join('')}
    <div class="velo"></div>
    <button class="mariposa toca" data-cosa="mariposa" aria-label="mariposa">${mariposa()}</button>`;
  for (const n of ['pajaro', 'vaca', 'oveja', 'gallo', 'cerdo', 'perro', 'gato', 'rana'])
    zona.append(bicho(n, 'pieza', lugar(n) + (n === 'pajaro' ? ';--vz:46;--hz:66' : '')));
  zona.classList.remove('noche');
  animar(vida, zona);

  let turno = 0; // el último toque manda: corta lo que estuviera diciéndose
  async function decirLuego(seg, frase) {
    const yo = ++turno;
    await vida.espera(seg * 1000);
    if (yo === turno) son.decir(frase);
  }

  const noche = () => zona.classList.contains('noche');
  async function animalTocado(b) {
    if (noche()) { // despierta un rato y se vuelve a dormir
      b.classList.remove('dormido');
      const vez = b._vez = (b._vez || 0) + 1;
      vida.espera(4500).then(() => { if (noche() && b._vez === vez) b.classList.add('dormido'); });
    }
    const c = centro(b); chispas(c.x, c.y - c.h * .3, 6);
    if (b.dataset.bicho === 'rana') gotas(c.x, c.y + c.h * .4, 10);
    decirLuego(gritar(b) + .1, 'nombre-' + b.dataset.bicho);
  }

  const cosas = {
    async sol(o) {
      const dormir = !noche();
      zona.classList.toggle('noche', dormir);
      zona.querySelectorAll('.bicho').forEach(b => b.classList.toggle('dormido', dormir));
      son.nota(dormir ? 0 : 5); saltar(o, 6); decirLuego(.35, dormir ? 'noche' : 'dia');
    },
    async nube(o) {
      if (o.classList.contains('llueve')) return saltar(o, 8);
      o.classList.add('llueve'); saltar(o, 8); son.llover(2.6); decirLuego(.3, 'lluvia');
      for (let i = 0; i < 48; i++) { const c = centro(o); for (let j = 0; j < 3; j++) gotaLluvia(c.x + entre(-.42, .42) * c.w, c.y + c.h * entre(.2, .5)); await vida.espera(50); }
      o.classList.remove('llueve');
      if (noche()) return;
      const arco = $('.arco', zona); arco.classList.add('sale'); son.exito(); decirLuego(.5, 'arcoiris');
      const vez = arco._vez = (arco._vez || 0) + 1;
      await vida.espera(6000);
      if (arco._vez === vez) arco.classList.remove('sale');
    },
    async granero(o) {
      if (o.classList.contains('abierto')) { saltar(o, 3); son.piar(); return; }
      o.classList.add('abierto'); son.voltear();
      await vida.espera(260);
      son.piar(); decirLuego(1, 'pollitos');
      await vida.espera(4200);
      o.classList.remove('abierto'); son.caer();
    },
    async 'árbol'(o) {
      if (o.classList.contains('cae')) return saltar(o, 3);
      o.classList.add('cae'); saltar(o, 3); decirLuego(.45, 'manzanas');
      for (let i = 0; i < 3; i++) { await vida.espera(i ? 130 : 520); son.caer(); }
      await vida.espera(2600);
      o.classList.remove('cae');
    },
    flor(o) { const i = +o.className.match(/f(\d)/)[1]; son.nota(i); $('.petalos', o).animate([{ transform: 'none' }, { transform: 'scale(1.35) rotate(180deg)' }, { transform: 'rotate(360deg)' }], { duration: 700, easing: 'ease-out' }); const c = centro(o); chispas(c.x, c.y - c.h * .2, 7); },
    estanque(o, x, y) { son.chapuzon(); aro(x, y, 12, '#e6fbff'); gotas(x, y, 14); },
    valla(o) { saltar(o, 5); son.nota(1); },
    mariposa(o, x, y) { son.nota(6); chispas(x, y, 12, ['#ff7eb6', '#ffa8cf', '#fff']); volar(true); }
  };
  alTocar(vida, zona, '.toca', (o, x, y) => o.dataset.bicho ? animalTocado(o) : cosas[o.dataset.cosa](o, x, y),
    (x, y) => { son.nota(); chispas(x, y); });

  // La mariposa va de flor en flor
  const m = $('.mariposa', zona);
  function volar(rapido) {
    const x = entre(8, 82), y = entre(20, 78), antes = m._x ?? 50; m._x = x;
    m.style.transitionDuration = rapido ? '1.1s' : '4s';
    m.style.setProperty('--mx', x); m.style.setProperty('--my', y); m.style.setProperty('--lado', x < antes ? -1 : 1);
  }
  volar(); vida.cada(() => entre(4200, 7000), () => volar());

  // Si nadie toca nada, algún animal saluda sin hacer ruido
  vida.cada(9000, () => { const b = azar([...zona.querySelectorAll('.bicho:not(.dormido)')]); if (b) saltar(b, 12); });
}
