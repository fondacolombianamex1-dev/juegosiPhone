// Dibujos del juego (SVG). Cada animal tiene partes con clase propia
// (cabeza, cola, ojos, boca) para que estilo.css pueda animarlas.

const TINTA = '#3a2a35';
const ROSA = '#ff9fb2';

function ojos(x1, x2, y, r = 8, { blanco = false, parpado = TINTA } = {}) {
  const abierto = x =>
    (blanco ? `<circle cx="${x}" cy="${y}" r="${r * 1.6}" fill="#fff"/>` : '') +
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${TINTA}"/>` +
    `<circle cx="${x + r * .35}" cy="${y - r * .38}" r="${r * .36}" fill="#fff"/>`;
  const cerrado = x => `<path d="M${x - r * 1.25} ${y}q${r * 1.25} ${r * 1.3} ${r * 2.5} 0"/>`;
  return `<g class="abiertos">${abierto(x1)}${abierto(x2)}</g>
    <g class="cerrados" fill="none" stroke="${parpado}" stroke-width="4.5" stroke-linecap="round">${cerrado(x1)}${cerrado(x2)}</g>`;
}

const mejillas = (x1, x2, y, color = '#ff7d8f') =>
  `<g fill="${color}" opacity=".45"><ellipse cx="${x1}" cy="${y}" rx="10" ry="7"/><ellipse cx="${x2}" cy="${y}" rx="10" ry="7"/></g>`;

// Boca cerrada (sonrisa) y boca abierta para cuando el animal suena
const boca = (cerrada, x, y, rx, ry, color = TINTA) =>
  `<path class="boca" d="${cerrada}" fill="none" stroke="${color}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
   <g class="grito"><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#7d2438"/><ellipse cx="${x}" cy="${y + ry * .48}" rx="${rx * .66}" ry="${ry * .46}" fill="#ff8fa3"/></g>`;

const espejo = t => t + `<g transform="matrix(-1 0 0 1 200 0)">${t}</g>`;

const FIGURAS = {
  perro: `
    <path class="cola" d="M140 186q36-4 32-42" fill="none" stroke="#d9975a" stroke-width="15" stroke-linecap="round"/>
    <path d="M52 210q-6-74 48-74t48 74z" fill="#e3a869"/>
    <ellipse cx="100" cy="190" rx="25" ry="28" fill="#fdecd6"/>
    <g fill="#fdecd6"><ellipse cx="76" cy="206" rx="19" ry="10"/><ellipse cx="124" cy="206" rx="19" ry="10"/></g>
    <path d="M66 141q34 20 68 0" fill="none" stroke="#e5484d" stroke-width="11" stroke-linecap="round"/>
    <circle cx="100" cy="158" r="8.5" fill="#ffc93c"/>
    <g class="cabeza">
      <ellipse cx="100" cy="88" rx="59" ry="53" fill="#e3a869"/>
      <path d="M116 44q34 6 38 42-6 24-24 22-24-6-14-64z" fill="#a5673c"/>
      <ellipse cx="100" cy="112" rx="34" ry="26" fill="#fdecd6"/>
      ${mejillas(58, 142, 108)}
      ${ojos(76, 124, 82)}
      <ellipse cx="100" cy="98" rx="12.5" ry="9" fill="${TINTA}"/><ellipse cx="96" cy="95" rx="4" ry="2.4" fill="#fff" opacity=".7"/>
      ${boca('M100 107v7m-15 0q7 9 15 1 8 8 15-1', 100, 121, 14, 12)}
      <path class="oreja-i" d="M56 48C24 38 10 74 18 108c4 18 26 16 32-2 5-16 2-36 6-58z" fill="#8a5230"/>
      <path class="oreja-d" d="M144 48c32-10 46 26 38 60-4 18-26 16-32-2-5-16-2-36-6-58z" fill="#8a5230"/>
    </g>`,

  gato: `
    <path class="cola" d="M138 198c48 4 50-44 28-56" fill="none" stroke="#f6a03c" stroke-width="16" stroke-linecap="round"/>
    <path d="M54 210q-4-74 46-74t46 74z" fill="#f9ab4d"/>
    <ellipse cx="100" cy="190" rx="24" ry="28" fill="#fff1dd"/>
    <g fill="#fff1dd"><ellipse cx="78" cy="206" rx="17" ry="10"/><ellipse cx="122" cy="206" rx="17" ry="10"/></g>
    <g fill="none" stroke="#dd7f1f" stroke-width="7" stroke-linecap="round"><path d="M61 172l13 4M58 188l13 2M139 172l-13 4M142 188l-13 2"/></g>
    <g class="cabeza">
      <g class="oreja-i"><path d="M50 74L45 26q0-9 8-5l38 26z" fill="#f9ab4d"/><path d="M57 58l-3-24 20 14z" fill="${ROSA}"/></g>
      <g class="oreja-d"><path d="M150 74l5-48q0-9-8-5l-38 26z" fill="#f9ab4d"/><path d="M143 58l3-24-20 14z" fill="${ROSA}"/></g>
      <ellipse cx="100" cy="90" rx="59" ry="50" fill="#f9ab4d"/>
      <g fill="none" stroke="#dd7f1f" stroke-width="7.5" stroke-linecap="round"><path d="M100 44v17M83 47l4 13M117 47l-4 13"/></g>
      <g fill="#fff1dd"><circle cx="88" cy="112" r="16"/><circle cx="112" cy="112" r="16"/><circle cx="100" cy="120" r="14"/></g>
      ${mejillas(56, 144, 108)}
      ${ojos(74, 126, 86, 9)}
      <path d="M92 99h16q2 0 1 2l-7 7q-2 2-4 0l-7-7q-1-2 1-2z" fill="#f2607c"/>
      ${boca('M87 116q7 6 13-3 6 9 13 3', 100, 122, 11, 10)}
      <g fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"><path d="M62 112l-32-6M62 119l-30 5M138 112l32-6M138 119l30 5"/></g>
    </g>`,

  vaca: `
    <path class="cola" d="M144 176q30 2 28 30" fill="none" stroke="#efe4d8" stroke-width="8" stroke-linecap="round"/>
    <path d="M46 210q-2-76 54-76t54 76z" fill="#fffaf3"/>
    <path d="M47 204q-1-42 23-60 16 12 10 34t-33 26z" fill="#5a4246"/>
    <path d="M153 200q-20 0-24-14t18-22q6 16 6 36z" fill="#5a4246"/>
    <g fill="#5a4246"><path d="M58 212q0-14 17-14t17 14zM108 212q0-14 17-14t17 14z"/></g>
    <path d="M70 143q30 18 60 0" fill="none" stroke="#e5484d" stroke-width="9" stroke-linecap="round"/>
    <path d="M88 170q0-20 12-20t12 20z" fill="#ffc93c"/><circle cx="100" cy="171" r="4.5" fill="#c98a12"/>
    <g class="cabeza">
      <path d="M66 42q-16-8-12-30 20 2 28 24zM134 42q16-8 12-30-20 2-28 24z" fill="#f2d49b"/>
      <g class="oreja-i"><ellipse cx="36" cy="66" rx="25" ry="14" transform="rotate(14 36 66)" fill="#5a4246"/><ellipse cx="38" cy="67" rx="15" ry="7.5" transform="rotate(14 38 67)" fill="${ROSA}"/></g>
      <g class="oreja-d"><ellipse cx="164" cy="66" rx="25" ry="14" transform="rotate(-14 164 66)" fill="#fffaf3"/><ellipse cx="162" cy="67" rx="15" ry="7.5" transform="rotate(-14 162 67)" fill="${ROSA}"/></g>
      <path d="M100 28q50 0 50 54 0 58-50 58T50 82q0-54 50-54z" fill="#fffaf3"/>
      <path d="M94 28Q50 30 50 82q0 14 4 24 26 2 36-22t4-56z" fill="#5a4246"/>
      <path d="M80 34q4-18 20-8 16-10 20 8-10 8-20 4-10 4-20-4z" fill="#5a4246"/>
      ${ojos(75, 125, 78, 8.5, { blanco: true, parpado: '#fff' }).replace('cerrados"', 'cerrados mixto"')}
      <ellipse cx="100" cy="119" rx="47" ry="28" fill="#ffb7b2"/>
      <g fill="#d9737a"><ellipse cx="80" cy="111" rx="6" ry="7.5"/><ellipse cx="120" cy="111" rx="6" ry="7.5"/></g>
      ${boca('M82 127q18 13 36 0', 100, 131, 17, 11)}
    </g>`,

  cerdo: `
    <path class="cola" d="M146 182c14 4 24-6 18-15s-18 0-9 9 26 2 27-8" fill="none" stroke="#ef7f98" stroke-width="7" stroke-linecap="round"/>
    <path d="M44 210q-2-76 56-76t56 76z" fill="#ffabbc"/>
    <ellipse cx="100" cy="190" rx="30" ry="28" fill="#ffc9d3"/>
    <g fill="#e06a85"><path d="M58 212q0-14 17-14t17 14zM108 212q0-14 17-14t17 14z"/></g>
    <g class="cabeza">
      <ellipse cx="100" cy="90" rx="62" ry="54" fill="#ffabbc"/>
      <path class="oreja-i" d="M48 66Q28 30 44 22q30 0 46 24-18 24-42 20z" fill="#ef7f98"/>
      <path class="oreja-d" d="M152 66q20-36 4-44-30 0-46 24 18 24 42 20z" fill="#ef7f98"/>
      ${mejillas(54, 146, 108, '#f2506f')}
      ${ojos(72, 128, 82)}
      ${boca('M82 126q18 14 36 0', 100, 132, 15, 11)}
      <ellipse cx="100" cy="104" rx="29" ry="21" fill="#ef7f98"/>
      <g fill="#a8405c"><ellipse cx="90" cy="104" rx="5.5" ry="8"/><ellipse cx="110" cy="104" rx="5.5" ry="8"/></g>
    </g>`,

  oveja: `
    <g fill="#6d5563"><rect x="68" y="180" width="20" height="32" rx="9"/><rect x="112" y="180" width="20" height="32" rx="9"/></g>
    <g fill="#ece0d0"><circle cx="52" cy="172" r="21"/><circle cx="148" cy="172" r="21"/><circle cx="72" cy="188" r="20"/><circle cx="128" cy="188" r="20"/><circle cx="100" cy="192" r="21"/></g>
    <g fill="#fffaf0"><circle cx="56" cy="152" r="22"/><circle cx="144" cy="152" r="22"/><circle cx="72" cy="174" r="24"/><circle cx="128" cy="174" r="24"/><circle cx="100" cy="164" r="38"/></g>
    <g class="cabeza">
      <g class="oreja-i"><ellipse cx="42" cy="88" rx="22" ry="12" transform="rotate(20 42 88)" fill="#6d5563"/></g>
      <g class="oreja-d"><ellipse cx="158" cy="88" rx="22" ry="12" transform="rotate(-20 158 88)" fill="#6d5563"/></g>
      <path d="M58 70q42-20 84 0 6 72-42 76-48-4-42-76z" fill="#7d6472"/>
      <g fill="#fffaf0"><circle cx="58" cy="60" r="19"/><circle cx="142" cy="60" r="19"/><circle cx="76" cy="42" r="20"/><circle cx="124" cy="42" r="20"/><circle cx="100" cy="36" r="21"/><circle cx="84" cy="60" r="17"/><circle cx="116" cy="60" r="17"/><circle cx="100" cy="64" r="15"/></g>
      ${mejillas(72, 128, 116, '#ff8fa3')}
      ${ojos(80, 120, 97, 7.5, { blanco: true, parpado: '#fff' })}
      <path d="M92 117h16q3 0 1 3l-6 6q-3 2-6 0l-6-6q-2-3 1-3z" fill="${ROSA}"/>
      ${boca('M88 131q12 8 24 0', 100, 134, 11, 8, '#fff')}
    </g>`,

  gallo: `
    <g class="cola" stroke-linecap="round" fill="none" stroke-width="17"><path d="M136 176q44-4 44-60" stroke="#17756f"/><path d="M134 170q32-12 28-66" stroke="#2aa79c"/><path d="M140 184q46 6 50-34" stroke="#ffc13b"/></g>
    <g stroke="#f4a51c" stroke-width="8" stroke-linecap="round" fill="none"><path d="M82 190v20m-11 1h22M118 190v20m-11 1h22"/></g>
    <path d="M44 156q0-46 56-46t56 46q0 44-56 44t-56-44z" fill="#e2573b"/>
    <path d="M66 124q34-20 68 0 6 34-8 46l-8-9-9 13-9-13-9 13-9-13-8 9q-14-12-8-46z" fill="#ffc13b"/>
    <path class="oreja-i" d="M50 138q-20 24 2 46 22 2 24-22-6-20-26-24z" fill="#b93a2b"/>
    <path class="oreja-d" d="M150 138q20 24-2 46-22 2-24-22 6-20 26-24z" fill="#b93a2b"/>
    <g class="cabeza">
      <path d="M72 46q-12-26 6-28 10 0 11 10 2-20 14-20t13 20q4-11 14-8 14 6-2 30z" fill="#e5303a"/>
      <path d="M100 38q42 0 42 46 0 44-42 44T58 84q0-46 42-46z" fill="#ffd873"/>
      <path d="M86 112q-10 26 4 28 10-2 10-16 0 14 10 16 14-2 4-28z" fill="#e5303a"/>
      ${mejillas(70, 130, 98)}
      ${ojos(80, 120, 80)}
      <path class="boca" d="M100 84q18 10 18 16-8 10-18 12-10-2-18-12 0-6 18-16z" fill="#f28c1b"/>
      <g class="grito"><path d="M100 82q18 9 18 16h-36q0-7 18-16z" fill="#f28c1b"/><path d="M82 98h36q-2 12-18 24-16-12-18-24z" fill="#d06a0c"/><path d="M88 98h24q-2 8-12 14-10-6-12-14z" fill="#7d2438"/></g>
    </g>`,

  rana: `
    <g fill="#4fa53a"><ellipse cx="44" cy="178" rx="28" ry="32"/><ellipse cx="156" cy="178" rx="28" ry="32"/></g>
    <path d="M46 206q-4-66 54-66t54 66q-54 12-108 0z" fill="#74c94c"/>
    <ellipse cx="100" cy="182" rx="33" ry="27" fill="#dcf4ab"/>
    <g fill="#74c94c"><path d="M22 212q2-14 20-14t22 14zM136 212q2-14 22-14t20 14z"/><path d="M66 212q0-14 14-14t14 14zM106 212q0-14 14-14t14 14z"/></g>
    <g class="cabeza">
      <circle cx="62" cy="62" r="27" fill="#74c94c"/><circle cx="138" cy="62" r="27" fill="#74c94c"/>
      <path d="M100 58q70 0 70 46 0 44-70 44T30 104q0-46 70-46z" fill="#74c94c"/>
      ${ojos(62, 138, 60, 11, { blanco: true, parpado: '#2f6b24' })}
      ${mejillas(48, 152, 108)}
      <g fill="#3f8a2e"><circle cx="93" cy="92" r="3"/><circle cx="107" cy="92" r="3"/></g>
      <path class="boca" d="M58 108q42 30 84 0" fill="none" stroke="#2f6b24" stroke-width="5" stroke-linecap="round"/>
      <g class="grito"><path d="M60 106q40-10 80 0-6 36-40 36t-40-36z" fill="#7d2438"/><path d="M76 131q24-16 48 0-10 11-24 11t-24-11z" fill="#ff8fa3"/></g>
    </g>`,

  pajaro: `
    <path class="cola" d="M138 180l50-26-6 28 8 18z" fill="#1f6fb5"/>
    <g stroke="#f4a51c" stroke-width="8" stroke-linecap="round" fill="none"><path d="M82 196v14m-11 1h22M118 196v14m-11 1h22"/></g>
    <g class="cabeza">
      <path d="M92 44q-22-22-8-32 14 0 16 18 6-22 20-18 10 12-10 32z" fill="#1f6fb5"/>
      <path d="M100 38q66 0 66 82 0 84-66 84T34 120q0-82 66-82z" fill="#45aee8"/>
      <path d="M100 116q42 0 42 42 0 40-42 40t-42-40q0-42 42-42z" fill="#e6f7ff"/>
      ${mejillas(58, 142, 106)}
      ${ojos(74, 126, 84, 9.5, { blanco: true })}
      <path class="boca" d="M100 90q20 8 20 15-9 9-20 11-11-2-20-11 0-7 20-15z" fill="#ffb01f"/>
      <g class="grito"><path d="M100 86q20 8 20 16H80q0-8 20-16z" fill="#ffb01f"/><path d="M80 102h40q-3 13-20 25-17-12-20-25z" fill="#d97e0a"/><path d="M87 102h26q-3 8-13 15-10-7-13-15z" fill="#7d2438"/></g>
    </g>
    <path class="oreja-i" d="M38 110q-28 26-10 62 26-2 34-34 0-20-24-28z" fill="#2b88cf"/>
    <path class="oreja-d" d="M162 110q28 26 10 62-26-2-34-34 0-20 24-28z" fill="#2b88cf"/>`
};

export const ANIMALES = Object.keys(FIGURAS);

export const animal = (nombre, clase = '') =>
  `<svg class="animal ${clase}" viewBox="0 0 200 220" aria-hidden="true">
    <ellipse class="sombra" cx="100" cy="211" rx="64" ry="8" fill="#1d3b2a" opacity=".18"/>
    <g class="figura">${FIGURAS[nombre]}</g>
  </svg>`;

// Animal dentro de otra ilustración, en la posición indicada
const figura = (nombre, x, y, ancho) =>
  `<svg x="${x}" y="${y}" width="${ancho}" height="${ancho * 1.1}" viewBox="0 0 200 220">${FIGURAS[nombre]}</svg>`;

const pollito = (x, y, e = 1) => `<g class="pollito"><g transform="translate(${x} ${y}) scale(${e})">
  <path d="M-3-22q-6-12 2-14 2 5 3 8 3-7 9-6 1 8-8 13z" fill="#ffb01f"/>
  <ellipse cx="0" cy="0" rx="22" ry="23" fill="#ffd94a"/><path d="M-21 0q-12 6-6 18 12 0 14-10zM21 0q12 6 6 18-12 0-14-10z" fill="#ffc22e"/>
  <circle cx="-8" cy="-5" r="3.6" fill="${TINTA}"/><circle cx="8" cy="-5" r="3.6" fill="${TINTA}"/>
  <path d="M-6 2h12q0 5-6 8-6-3-6-8z" fill="#f28c1b"/></g></g>`;

export const granero = () => `<svg viewBox="0 0 240 222" aria-hidden="true">
  <ellipse cx="120" cy="215" rx="112" ry="7" fill="#1d3b2a" opacity=".18"/>
  <path d="M34 98l24-42 62-26 62 26 24 42v117H34z" fill="#df4b41"/>
  <path d="M34 98l24-42 62-26 62 26 24 42v12H34z" fill="#c93d37"/>
  <g stroke="#c93d37" stroke-width="3"><path d="M52 116v98M66 116v98M174 116v98M188 116v98"/></g>
  <path d="M12 100l36-62 72-30 72 30 36 62-18 10-32-56-58-24-58 24-32 56z" fill="#7c2b36"/>
  <circle cx="120" cy="76" r="21" fill="#fff3e2"/><circle cx="120" cy="76" r="15" fill="#5a2430"/>
  <path d="M106 82q14-12 28 0-4 9-14 9t-14-9z" fill="#ffcf57"/>
  <path d="M70 112h100v103H70z" fill="#fff3e2"/><path d="M77 119h86v96H77z" fill="#4a1d2a"/>
  <g class="pollitos">${pollito(98, 197, .72)}${pollito(142, 197, .72)}${pollito(120, 191, .95)}</g>
  <g class="puerta-i"><path d="M77 119h43v96H77z" fill="#c93d37"/><path d="M80 122h37v90H80zM80 122l37 90M117 122l-37 90" fill="none" stroke="#fff3e2" stroke-width="5"/></g>
  <g class="puerta-d"><path d="M120 119h43v96h-43z" fill="#c93d37"/><path d="M123 122h37v90h-37zM123 122l37 90M160 122l-37 90" fill="none" stroke="#fff3e2" stroke-width="5"/></g>
</svg>`;

export const arbol = () => `<svg viewBox="0 0 200 240" aria-hidden="true">
  <ellipse cx="100" cy="232" rx="52" ry="6" fill="#1d3b2a" opacity=".18"/>
  <path d="M84 232q8-50 2-92h28q-6 42 2 92z" fill="#9a5f3a"/><path d="M100 176l34-30" stroke="#9a5f3a" stroke-width="10" stroke-linecap="round"/>
  <g class="copa"><g fill="#3d9a4c"><circle cx="54" cy="112" r="42"/><circle cx="146" cy="112" r="42"/><circle cx="100" cy="126" r="40"/></g>
  <g fill="#55b45a"><circle cx="66" cy="76" r="40"/><circle cx="134" cy="76" r="40"/><circle cx="100" cy="54" r="42"/><circle cx="100" cy="98" r="40"/></g>
  <g fill="#7acb6d"><circle cx="76" cy="50" r="14"/><circle cx="118" cy="38" r="10"/><circle cx="52" cy="82" r="9"/></g></g>
  ${[[60, 104], [102, 84], [142, 110]].map(([x, y]) => `<g class="manzana"><circle cx="${x}" cy="${y}" r="12" fill="#e8353f"/><circle cx="${x - 4}" cy="${y - 4}" r="3.2" fill="#ff9a9a"/><path d="M${x} ${y - 11}q1-7 7-9" stroke="#7c4a2c" stroke-width="3" fill="none" stroke-linecap="round"/></g>`).join('')}
</svg>`;

export const sol = () => `<svg viewBox="0 0 200 200" aria-hidden="true">
  <g class="rayos" fill="#ffb629">${Array.from({ length: 12 }, (_, i) => `<path d="M91 34q9-30 18 0z" transform="rotate(${i * 30} 100 100)"/>`).join('')}</g>
  <circle cx="100" cy="100" r="60" fill="#ffd23f"/><circle cx="100" cy="100" r="60" fill="none" stroke="#ffc02b" stroke-width="6"/>
  ${mejillas(68, 132, 112)}
  <circle cx="80" cy="94" r="7" fill="${TINTA}"/><circle cx="120" cy="94" r="7" fill="${TINTA}"/><circle cx="82.500" cy="91" r="2.500" fill="#fff"/><circle cx="122.500" cy="91" r="2.500" fill="#fff"/>
  <path d="M82 112q18 20 36 0" fill="none" stroke="${TINTA}" stroke-width="5" stroke-linecap="round"/></svg>`;

export const luna = () => `<svg viewBox="0 0 200 200" aria-hidden="true">
  <circle cx="100" cy="100" r="82" fill="#fff6d0" opacity=".14"/>
  <circle cx="100" cy="100" r="62" fill="#fff1b8"/><g fill="#f0dc92"><circle cx="66" cy="70" r="9"/><circle cx="134" cy="128" r="11"/><circle cx="128" cy="62" r="6"/></g>
  ${mejillas(70, 130, 114, '#f5a28c')}
  <g fill="none" stroke="${TINTA}" stroke-width="5" stroke-linecap="round"><path d="M72 98q8 8 16 0M112 98q8 8 16 0M90 118q10 9 20 0"/></g></svg>`;

export const nube = () => `<svg viewBox="0 0 220 120" aria-hidden="true">
  <g fill="#dcebf5"><circle cx="54" cy="84" r="30"/><circle cx="166" cy="84" r="30"/><path d="M54 74h112v40H54z"/></g>
  <g fill="#fff"><circle cx="56" cy="74" r="30"/><circle cx="96" cy="52" r="40"/><circle cx="142" cy="62" r="34"/><circle cx="168" cy="78" r="26"/><path d="M56 64h112v38H56z"/></g>
  <g fill="${TINTA}"><circle cx="90" cy="72" r="5"/><circle cx="126" cy="72" r="5"/></g><path d="M100 82q8 8 16 0" fill="none" stroke="${TINTA}" stroke-width="4" stroke-linecap="round"/>${mejillas(76, 140, 82)}</svg>`;

export const flor = (petalo, centro) => `<svg viewBox="0 0 100 150" aria-hidden="true">
  <path d="M50 148q-4-40 0-84" stroke="#3a8f45" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M50 122q-24-2-28-22 24-2 28 22zM50 112q22-4 26-22-22 0-26 22z" fill="#4fae57"/>
  <g class="petalos"><g fill="${petalo}">${[0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="50" cy="26" rx="14" ry="19" transform="rotate(${a} 50 48)"/>`).join('')}</g><circle cx="50" cy="48" r="14" fill="${centro}"/></g></svg>`;

export const estanque = () => `<svg viewBox="0 0 300 120" aria-hidden="true">
  <ellipse cx="150" cy="64" rx="146" ry="54" fill="#3f8f52"/><ellipse cx="150" cy="60" rx="138" ry="48" fill="#4fb7de"/><ellipse cx="150" cy="56" rx="116" ry="36" fill="#74cdec"/>
  <g fill="none" stroke="#c9f0fb" stroke-width="4" stroke-linecap="round"><path d="M66 46q12-6 24 0M206 40q14-6 28 0M200 76q12-5 24 0"/></g>
  <g fill="#3d9a4c"><path d="M56 84a24 10 0 1 1 24 6l-4-9z"/><path d="M232 74a18 8 0 1 1 18 5l-4-7z"/></g></svg>`;

export const mariposa = () => `<svg viewBox="0 0 100 80" aria-hidden="true">
  <g class="ala-i"><path d="M50 40Q20-6 6 16q-6 24 44 26z" fill="#ff7eb6"/><path d="M50 42Q14 44 18 64q16 18 32-20z" fill="#ffa8cf"/><circle cx="24" cy="24" r="6" fill="#fff"/></g>
  <g class="ala-d"><path d="M50 40Q80-6 94 16q6 24-44 26z" fill="#ff7eb6"/><path d="M50 42q36 2 32 22-16 18-32-20z" fill="#ffa8cf"/><circle cx="76" cy="24" r="6" fill="#fff"/></g>
  <path d="M50 26v32" stroke="${TINTA}" stroke-width="7" stroke-linecap="round"/><path d="M49 24q-4-12-12-12M51 24q4-12 12-12" stroke="${TINTA}" stroke-width="2.500" fill="none" stroke-linecap="round"/></svg>`;

export const arcoiris = () => `<svg viewBox="0 0 400 210" aria-hidden="true"><g fill="none" stroke-width="17">
  ${['#f2545b', '#ff9f45', '#ffd23f', '#6cc76a', '#4aa8e8', '#9a78dd'].map((c, i) => `<path d="M${14 + i * 17} 210a${186 - i * 17} ${186 - i * 17} 0 0 1 ${372 - i * 34} 0" stroke="${c}"/>`).join('')}</g></svg>`;

export const valla = () => `<svg viewBox="0 0 220 90" aria-hidden="true"><g fill="#fff3e2"><path d="M0 30h220v11H0zM0 58h220v11H0z"/></g>
  <g fill="#fffaf0">${[12, 60, 108, 156, 200].map(x => `<path d="M${x - 9} 88V20l9-11 9 11v68z"/>`).join('')}</g></svg>`;

const COLINAS = {
  lejos: 'M0 60Q60 10 130 40T270 30T400 56V200H0z',
  medio: 'M0 50Q90 0 190 36T400 20V200H0z',
  cerca: 'M0 34Q120 0 230 26T400 14V200H0z'
};
// Cada loma lleva un borde claro arriba, como papel recortado
export const colina = (cual, color, borde) => `<svg class="colina ${cual}" viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true">
  <path d="${COLINAS[cual]}" fill="${borde}"/><path d="${COLINAS[cual]}" fill="${color}" transform="translate(0 5)"/></svg>`;

export const huella = (color = '#fff') => `<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="${color}"><path d="M50 48q22 6 26 24 2 16-14 15-12-4-24 0-16 1-14-15 4-18 26-24z"/><ellipse cx="22" cy="46" rx="9" ry="12" transform="rotate(-24 22 46)"/><ellipse cx="40" cy="28" rx="9.500" ry="13" transform="rotate(-8 40 28)"/><ellipse cx="61" cy="28" rx="9.500" ry="13" transform="rotate(8 61 28)"/><ellipse cx="79" cy="46" rx="9" ry="12" transform="rotate(24 79 46)"/></g></svg>`;

export const espuma = () => `<svg viewBox="0 0 600 120" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
  <g fill="#dff3fb">${[20, 78, 140, 196, 262, 318, 380, 436, 500, 566].map((x, i) => `<circle cx="${x}" cy="${54 + (i % 3) * 5}" r="${40 + (i % 2) * 6}"/>`).join('')}</g>
  <g fill="#fff">${[0, 50, 108, 168, 228, 290, 348, 408, 470, 534, 596].map((x, i) => `<circle cx="${x}" cy="${76 + (i % 2) * 7}" r="${38 + (i % 3) * 4}"/>`).join('')}<path d="M0 78h600v44H0z"/></g>
  <g fill="none" stroke="#cfeaf6" stroke-width="4" stroke-linecap="round"><path d="M92 74q8-10 18-8M272 78q8-10 18-8M452 72q8-10 18-8"/></g></svg>`;

export const ICONOS = {
  casa: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 8L6 24h5v15h10V29h6v10h10V24h5z" fill="currentColor"/></svg>`,
  sonido: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 18h7l11-9v30l-11-9H8z" fill="currentColor"/><path d="M32 17q6 7 0 14M37 12q11 12 0 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>`,
  silencio: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 18h7l11-9v30l-11-9H8z" fill="currentColor"/><path d="M33 19l10 10M43 19L33 29" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>`
};

// Ilustraciones de los cuatro botones del menú
const marco = dentro => `<svg viewBox="0 0 300 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${dentro}</svg>`;
const globo = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".22"/><circle cx="${x}" cy="${y}" r="${r - 2}" fill="none" stroke="#fff" stroke-width="4" opacity=".85"/><path d="M${x - r * .62} ${y - r * .2}q${r * .08}-${r * .36} ${r * .42}-${r * .48}" fill="none" stroke="#fff" stroke-width="${r * .11}" stroke-linecap="round"/>`;
export const PORTADAS = {
  granja: marco(`<path d="M0 0h300v300H0z" fill="#8fd8f2"/><circle cx="246" cy="56" r="30" fill="#ffd23f"/><path d="M0 170q80-50 160-14t140-10v154H0z" fill="#7cc864"/>
    <svg x="8" y="34" width="170" height="157" viewBox="0 0 240 222">${granero().replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg><path d="M0 226q150-46 300-8v82H0z" fill="#58ad50"/>${figura('vaca', 118, 92, 176)}`),
  burbujas: marco(`<path d="M0 0h300v300H0z" fill="#3fb8c9"/><path d="M0 0h300v300H0z" fill="#2f9fb8" opacity=".5"/>
    ${globo(56, 70, 34)}${globo(250, 176, 26)}${globo(60, 208, 20)}${globo(226, 46, 18)}${figura('rana', 88, 72, 132)}${globo(154, 146, 96)}`),
  donde: marco(`<path d="M0 0h300v300H0z" fill="#ffc43d"/><g fill="#ffd468">${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M150 170L90-160h60z" transform="rotate(${a} 150 170)"/>`).join('')}</g>
    <g class="silueta">${figura('gato', 22, 74, 150)}</g>${figura('gato', 132, 92, 160)}`),
  parejas: marco(`<path d="M0 0h300v300H0z" fill="#f2737f"/><g fill="#fff" opacity=".16">${[0, 100, 200].map(p => `<path d="M${p + 25} 0h50v300h-50zM0 ${p + 25}h300v50H0z"/>`).join('')}</g>
    ${[[34, -9, 40], [154, 8, 58]].map(([x, g, y]) => `<g transform="rotate(${g} ${x + 58} ${y + 80})"><rect x="${x}" y="${y + 6}" width="120" height="150" rx="24" fill="#b73f55"/><rect x="${x}" y="${y}" width="120" height="150" rx="24" fill="#fffaf3"/>${figura('cerdo', x + 8, y + 18, 104)}</g>`).join('')}`)
};
