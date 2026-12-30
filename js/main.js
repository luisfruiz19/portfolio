// Salvo "negocio", cada opción es un sistema que ya construí, con sus módulos reales.
const SYSTEMS = {
  negocio: {
    word: 'tu negocio',
    modules: ['Tu gente', 'Tus procesos', 'Tus datos'],
    proof: 'Cada negocio trabaja distinto. Elige un rubro y mira un sistema que ya hice.',
  },
  restaurante: {
    word: 'tu restaurante',
    modules: ['Mesas', 'Pedidos', 'Inventario', 'Caja'],
    proof: 'Ya lo hice: un sistema de gestión de restaurante, con Laravel y Vue.js.',
  },
  medio: {
    word: 'tu medio digital',
    modules: ['Notas', 'Revisiones', 'Búsqueda', 'Caché', 'IA', 'Métricas'],
    proof: 'Ya lo hice: Cronos, el CMS del Grupo La República.',
  },
  escuela: {
    word: 'tu escuela',
    modules: ['Inscripción', 'Admisión', 'Matrícula', 'Cobranzas', 'Grados', 'Validaciones'],
    proof: 'Ya lo hice: CAEN Core, el sistema académico del CAEN.',
  },
  clinica: {
    word: 'tu clínica',
    modules: ['Pacientes', 'Historial', 'Tratamientos'],
    proof: 'Ya lo hice: el sistema de gestión del Policlínico Madre del Amor Hermoso.',
  },
  tienda: {
    word: 'tu tienda',
    modules: ['Ventas', 'Facturación', 'Comprobantes'],
    proof: 'Ya lo hice: un sistema de ventas con facturación electrónica para SUNAT.',
  },
  suscriptores: {
    word: 'tus suscriptores',
    modules: ['Registro', 'Planes', 'Cobros', 'Muro de pago', 'Reportes'],
    proof: 'Ya lo hice: LR Focus, las suscripciones digitales del Grupo La República.',
  },
};

const $ = (selector) => document.querySelector(selector);
const fit = $('.fit');
const word = $('.word');
const tape = $('.tape');
const svg = $('.pattern');
const buttons = [...document.querySelectorAll('.choices button')];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let current = 'negocio';

/* Titular: ajusta el ancho de la letra hasta llenar la medida. */
function fitWord() {
  const target = fit.clientWidth;
  const probe = word.cloneNode(true);
  probe.className = 'word';
  probe.style.cssText = 'position:absolute;visibility:hidden';
  fit.append(probe);
  let low = 50;
  let high = 150;
  for (let i = 0; i < 9; i++) {
    const middle = (low + high) / 2;
    probe.style.fontStretch = `${middle}%`;
    if (probe.offsetWidth > target) high = middle; else low = middle;
  }
  probe.style.fontStretch = `${low}%`;
  const scale = target / probe.offsetWidth;
  probe.remove();
  word.style.fontStretch = `${low}%`;
  // Solo si la letra más angosta o más ancha no alcanza.
  word.style.transform = Math.abs(scale - 1) > 0.01 ? `scaleX(${scale.toFixed(3)})` : '';
}

function drawTape() {
  tape.replaceChildren(...Array.from({ length: Math.floor(tape.clientWidth / 50) }, (_, i) => {
    const mark = document.createElement('i');
    mark.textContent = i + 1;
    mark.style.left = `${(i + 1) * 50}px`;
    return mark;
  }));
}

/* Patrón: divide un rectángulo con costuras curvas compartidas entre piezas. */
const wave = (size, seed) => (t) => size * Math.sin(t * Math.PI * 1.5 + seed * 2.1);
const FILLS = ['#ffffff', 'url(#raya)', 'url(#cuadro)'];
const DEFS = `<defs>
  <pattern id="raya" width="14" height="14" patternUnits="userSpaceOnUse"><path fill="#fbebb0" d="M0 0h14v14H0z"/><path fill="#fdf4d2" d="M0 0h3v14H0z"/></pattern>
  <pattern id="cuadro" width="24" height="24" patternUnits="userSpaceOnUse"><path fill="#e3f1ea" d="M0 0h24v24H0z"/><path fill="#d6eae0" d="M0 0h12v24H0z"/><path fill="#fff" fill-opacity=".35" d="M0 0h24v12H0z"/></pattern>
</defs>`;

function rowsFor(count, narrow) {
  const perRow = narrow ? 2 : count > 4 ? 3 : count;
  const rows = [];
  for (let left = count; left > 0; left -= perRow) rows.push(Math.min(perRow, left));
  return rows;
}

function outline({ top, bottom, left, right }, inset) {
  const f = {
    top: (x) => top(x) + inset, bottom: (x) => bottom(x) - inset,
    left: (y) => left(y) + inset, right: (y) => right(y) - inset,
  };
  const corner = (side, edge) => {
    let x = side(0);
    let y = 0;
    for (let i = 0; i < 5; i++) { y = edge(x); x = side(y); }
    return [x, y];
  };
  const [tl, tr, br, bl] = [corner(f.left, f.top), corner(f.right, f.top), corner(f.right, f.bottom), corner(f.left, f.bottom)];
  const points = [];
  const STEPS = 14;
  for (let i = 0; i < STEPS; i++) { const x = tl[0] + (tr[0] - tl[0]) * i / STEPS; points.push([x, f.top(x)]); }
  for (let i = 0; i < STEPS; i++) { const y = tr[1] + (br[1] - tr[1]) * i / STEPS; points.push([f.right(y), y]); }
  for (let i = 0; i < STEPS; i++) { const x = br[0] + (bl[0] - br[0]) * i / STEPS; points.push([x, f.bottom(x)]); }
  for (let i = 0; i < STEPS; i++) { const y = bl[1] + (tl[1] - bl[1]) * i / STEPS; points.push([f.left(y), y]); }
  return `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;
}

function drawPattern(animate) {
  const { modules } = SYSTEMS[current];
  const width = svg.clientWidth;
  const narrow = width < 620;
  const rows = rowsFor(modules.length, narrow);
  const rowHeight = narrow ? 104 : rows.length > 1 ? 132 : 220;
  const height = rows.length * rowHeight;
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svg.style.height = `${height}px`;

  const seams = Array.from({ length: rows.length + 1 }, (_, r) => {
    const w = wave(narrow ? 5 : 9, r + modules.length);
    return (x) => r * rowHeight + (r === 0 ? 8 : r === rows.length ? -8 : 0) + w(x / width) * 0.8;
  });

  let n = 0;
  svg.innerHTML = DEFS + rows.map((columns, r) => {
    const sides = Array.from({ length: columns + 1 }, (_, c) => {
      const outer = c === 0 || c === columns;
      const w = outer ? () => 0 : wave(narrow ? 9 : 20, c + r + modules.length);
      return (y) => (c * width) / columns + w((y - r * rowHeight) / rowHeight);
    });
    return Array.from({ length: columns }, (_, c) => {
      const piece = { top: seams[r], bottom: seams[r + 1], left: sides[c], right: sides[c + 1] };
      const x = ((c + 0.5) * width) / columns;
      const y = (r + 0.5) * rowHeight;
      const name = modules[n];
      return `<g data-n="${n}"><path class="cut" fill="${FILLS[n++ % 3]}" d="${outline(piece, 3)}"/>
        <path class="stitch" d="${outline(piece, 13)}"/>
        <text x="${x}" y="${y + 2}">${name}</text>
        <path class="grain" d="M${x - 34} ${y + 20}h68m-7 -5l7 5l-7 5m-54 0l-7 -5l7 -5"/></g>`;
    }).join('');
  }).join('');

  if (!animate || calm.matches) return;
  svg.querySelectorAll('g').forEach((g, i) => {
    const side = i % 2 ? 1 : -1;
    g.style.transformBox = 'fill-box';
    g.style.transformOrigin = 'center';
    g.animate(
      [{ transform: `translate(${side * (50 + i * 14)}px, ${70 + (i % 3) * 35}px) rotate(${side * (9 + i * 3)}deg)`, opacity: 0 },
        { opacity: 1, offset: 0.35 }, { transform: 'none', opacity: 1 }],
      { duration: 620, delay: i * 55, easing: 'cubic-bezier(.2, .85, .25, 1)', fill: 'backwards' },
    );
  });
}

function choose(key) {
  current = key;
  const { word: text, modules, proof } = SYSTEMS[key];
  buttons.forEach((button) => button.setAttribute('aria-pressed', button.dataset.key === key));
  word.textContent = text;
  $('.modules').replaceChildren(...modules.map((name) => Object.assign(document.createElement('li'), { textContent: name })));
  $('.proof').textContent = proof;
  fitWord();
  drawPattern(true);
}

/* Con mouse, las piezas se pueden mover sobre la mesa. */
svg.addEventListener('pointerdown', (event) => {
  const piece = event.target.closest('g');
  if (!piece || event.pointerType !== 'mouse') return;
  event.preventDefault();
  const [x0, y0] = (piece.dataset.at || '0,0').split(',').map(Number);
  const move = (e) => {
    const at = [x0 + e.clientX - event.clientX, y0 + e.clientY - event.clientY];
    piece.dataset.at = at;
    piece.setAttribute('transform', `translate(${at})`);
  };
  svg.append(piece);
  addEventListener('pointermove', move);
  addEventListener('pointerup', () => removeEventListener('pointermove', move), { once: true });
});

document.documentElement.classList.add('js');
$('.choices').hidden = false;
svg.removeAttribute('hidden');
buttons.forEach((button) => button.addEventListener('click', () => choose(button.dataset.key)));

let lastWidth = 0;
new ResizeObserver(() => {
  if (fit.clientWidth === lastWidth) return;
  lastWidth = fit.clientWidth;
  fitWord();
  drawTape();
  drawPattern(false);
}).observe(fit);

choose(current);
document.fonts.load('900 100px Anybody').then(() => {
  fitWord();
  requestAnimationFrame(() => word.classList.add('ready'));
});
