/* =========================================================================
   EL MÉTODO CIENTÍFICO PASO A PASO
   ========================================================================= */

const STEPS = [
  { name: 'Observación', em: '👀', c: '#B6DCFE',
    short: 'Observamos un fenómeno que nos da curiosidad.',
    lead: 'Todo comienza con observar un fenómeno que despierta nuestra curiosidad.',
    det: 'Observar es mirar con atención, con los sentidos o con instrumentos como una lupa o una cámara, y anotar lo que notamos sin interpretarlo todavía.',
    ex: '¿Por qué los pájaros migran en ciertas épocas del año?',
    tip: 'Anota qué ves, cuándo y dónde. Describe lo que pasa, no lo que crees que significa.' },
  { name: 'Pregunta', em: '❓', c: '#FFB1D2',
    short: 'Convertimos la curiosidad en una pregunta clara.',
    lead: 'A partir de la observación, surge una pregunta clara.',
    det: 'Una buena pregunta científica es concreta y se puede responder con datos o con experimentos.',
    ex: '¿Qué factores influyen en la migración de las aves?',
    tip: 'Las preguntas que empiezan con “¿qué factores…?” o “¿cómo…?” suelen ser más fáciles de investigar que las muy amplias.' },
  { name: 'Hipótesis', em: '💡', c: '#E2F897',
    short: 'Proponemos una respuesta que se pueda probar.',
    lead: 'Proponemos una posible respuesta que podemos poner a prueba.',
    det: 'Una hipótesis es una explicación provisional. Debe poder comprobarse y también poder resultar falsa.',
    ex: '“Las aves migran debido a cambios en la temperatura y la disponibilidad de alimento.”',
    tip: 'No es una adivinanza: se apoya en lo que ya observamos y sabemos del tema.' },
  { name: 'Experimentación', em: '🧪', c: '#A4F9C8',
    short: 'Hacemos experimentos o reunimos datos.',
    lead: 'Realizamos experimentos o recopilamos datos para comprobar la hipótesis.',
    det: 'Se cambia un solo factor a la vez, se mide el resultado y todo lo demás se mantiene igual. Así sabemos qué causó qué.',
    ex: 'Dar seguimiento a las aves con dispositivos GPS para registrar cuándo y hacia dónde viajan.',
    tip: 'Repetir el experimento varias veces hace que los resultados sean más confiables.' },
  { name: 'Análisis', em: '📊', c: '#B6DCFE',
    short: 'Revisamos los datos y buscamos patrones.',
    lead: 'Analizamos los datos obtenidos para comprobar si la hipótesis era correcta.',
    det: 'Ordenamos los datos en tablas o gráficas y buscamos patrones. Si no coinciden con la hipótesis, la reajustamos y repetimos el proceso.',
    ex: 'Comparar las fechas en que salen las aves con la temperatura y el alimento disponible en cada lugar.',
    tip: 'Equivocarse es parte del método: una hipótesis que no se confirma también enseña.' },
  { name: 'Conclusión', em: '🏁', c: '#FFB1D2',
    short: 'Respondemos la pregunta y compartimos.',
    lead: 'Damos una conclusión sobre el suceso.',
    det: 'Respondemos la pregunta inicial con base en los datos, decimos si la hipótesis se apoyó o no, y compartimos los resultados para que otras personas los revisen.',
    ex: 'Si los datos muestran que las aves parten cuando baja la temperatura y escasea el alimento, la hipótesis se apoya.',
    tip: 'La conclusión solo dice lo que los datos permiten afirmar, ni más ni menos.' },
];

const $ = (id) => document.getElementById(id);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* -------------------------------------------------------------------------
   ESCENAS
   viewBox de 640×200 con "slice": en celular solo se ve la franja central
   (x ≈ 170–470), así que lo importante siempre va ahí.
   ------------------------------------------------------------------------- */

const bird = (x, y, s = 1, color = '#F4F7F2', flip = false) => `
  <g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">
    <path d="M-14 0 L-25 -5 L-22 4 Z" fill="${color}"/>
    <path d="M-17 0 Q-4 -7 11 -4 Q17 -2 12 2 Q-2 8 -17 0 Z" fill="${color}"/>
    <path d="M14 -2.5 L21 -0.5 L13 1 Z" fill="#FFC857"/>
    <circle cx="10" cy="-2" r="1.2" fill="#0C1821"/>
    <path class="mc-wing" style="animation-delay:-${(Math.abs(x * 7 + y) % 70) / 100}s" d="M-5 -2 Q-12 -20 -22 -25 Q0 -23 6 -2 Z" fill="${color}" opacity="0.85"/>
  </g>`;

const flock = (color) => [[0, 0], [-34, -17], [-36, 19], [-70, -33], [-74, 37]]
  .map(([x, y], i) => bird(x, y, i ? 0.8 : 1, color)).join('');

const svg = (inner) => `<svg viewBox="0 0 640 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${inner}</svg>`;

const BULB = 'M296 100 A32 32 0 1 1 344 100 Q336 108 335 118 H305 Q304 108 296 100 Z';

const SCENES = [
  // 1 · Observación: la lupa amplía el paisaje
  () => svg(`
    <defs>
      <linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1"><stop offset="0.25" stop-color="#1F4A73"/><stop offset="0.65" stop-color="#E79A76"/></linearGradient>
      <clipPath id="lensClip"><circle id="lensHole" r="44"/></clipPath>
      <g id="obs">
        <rect x="-200" y="-200" width="1040" height="600" fill="url(#skyG)"/>
        <circle cx="430" cy="118" r="26" fill="#FFE3A3"/>
        <path d="M-200 150 Q60 95 220 145 T520 135 T840 140 V400 H-200 Z" fill="#274B5C"/>
        <path d="M-200 175 Q120 140 320 172 T840 165 V400 H-200 Z" fill="#17314A"/>
        <g transform="translate(350 72)"><g class="mc-drift">${flock('#F4F7F2')}</g></g>
      </g>
    </defs>
    <g class="mc-lens">
      <use href="#obs"/>
      <g clip-path="url(#lensClip)"><use href="#obs" id="lensZoom"/></g>
      <g id="lensRing">
        <line x1="34" y1="34" x2="62" y2="62" stroke="#0C1821" stroke-width="11" stroke-linecap="round"/>
        <circle r="45" fill="rgba(255,255,255,0.06)" stroke="#B6DCFE" stroke-width="6"/>
      </g>
    </g>`),

  // 2 · Pregunta: muchas dudas convergen en una pregunta clara
  () => svg(`
    <circle cx="320" cy="92" r="120" fill="#FFB1D2" opacity="0.07"/>
    <g transform="translate(320 98)">
      ${[[-130, -55], [-95, 45], [-140, 5], [125, -50], [100, 50], [140, 0], [-45, -62], [50, 66]].map(([x, y], i) =>
        `<text class="mc-doubt" style="--x:${x}px;--y:${y}px;--d:${i * 0.08}s;fill:${['#FFB1D2', '#B6DCFE', '#E2F897'][i % 3]}" font-size="34" text-anchor="middle">?</text>`).join('')}
    </g>
    <g class="mc-boing" style="--d:2s">
      <circle cx="320" cy="88" r="56" fill="#FFB1D2"/>
      <path d="M290 134 L282 166 L322 142 Z" fill="#FFB1D2"/>
      <text x="320" y="115" font-size="76" text-anchor="middle" style="fill:#0C1821;font-weight:700">?</text>
    </g>
    <g class="mc-in" style="--d:2.4s"><g class="mc-float">${bird(215, 128, 1.5)}</g></g>
    <g class="mc-in" style="--d:2.6s"><g class="mc-float">${bird(430, 62, 1.2, '#B6DCFE', true)}</g></g>`),

  // 3 · Hipótesis: dos factores encienden la idea
  () => svg(`
    <g class="mc-boing"><circle cx="212" cy="82" r="32" fill="#17314A"/><text x="212" y="94" font-size="32" text-anchor="middle">🌡️</text></g>
    <text class="mc-in" x="224" y="138" font-size="15" text-anchor="middle">Temperatura</text>
    <g class="mc-boing" style="--d:.3s"><circle cx="428" cy="82" r="32" fill="#17314A"/><text x="428" y="94" font-size="32" text-anchor="middle">🌾</text></g>
    <text class="mc-in" style="--d:.3s" x="428" y="138" font-size="15" text-anchor="middle">Alimento</text>
    <path class="mc-draw" pathLength="1" style="--d:.8s;--t:.7s" d="M249 82 H280" stroke="#E2F897" stroke-width="4"/>
    <path class="mc-draw" pathLength="1" style="--d:.8s;--t:.7s" d="M391 82 H360" stroke="#E2F897" stroke-width="4"/>
    <g class="mc-in" style="--d:1.5s"><circle cx="320" cy="80" r="66" fill="#E2F897" opacity="0.15"/></g>
    <path d="${BULB}" fill="#2B4A6B"/>
    <path class="mc-in" style="--d:1.5s" d="${BULB}" fill="#E2F897"/>
    <path d="M307 124 H333 M309 131 H331" stroke="#F4F7F2" stroke-width="4" stroke-linecap="round"/>
    <g class="mc-in" style="--d:1.9s"><g class="mc-float">${bird(320, 168, 1.1)}</g></g>`),

  // 4 · Experimentación: seguimiento GPS
  () => svg(`
    <rect x="-200" y="-100" width="1040" height="400" fill="#143B57"/>
    <path d="M360 -60 Q340 20 400 55 Q440 85 520 70 Q600 60 840 90 V-100 H360 Z" fill="#2F6B5A"/>
    <path d="M-200 130 Q120 100 190 135 Q260 160 270 300 H-200 Z" fill="#3B7A55"/>
    <path class="mc-draw" pathLength="1" style="--d:.4s;--t:5s" d="M455 45 C 400 40 385 105 320 95 S 235 115 195 150" fill="none" stroke="#A4F9C8" stroke-width="4"/>
    ${[[455, 45, 0.3], [387, 72, 1.8], [320, 95, 2.9], [250, 109, 3.9], [195, 150, 5.2]].map(([x, y, d]) => `
      <circle class="mc-ping" style="--d:${d}s" cx="${x}" cy="${y}" r="13" fill="#A4F9C8"/>
      <circle class="mc-boing" style="--d:${d}s" cx="${x}" cy="${y}" r="6" fill="#F4F7F2" stroke="#0C1821" stroke-width="2"/>`).join('')}
    <g class="mc-float"><text x="255" y="58" font-size="34" text-anchor="middle">🛰️</text></g>
    <g class="mc-fly"><g transform="translate(0 -20)">${bird(0, 0, 1.3, '#FFFFFF', true)}</g></g>`),

  // 5 · Análisis: gráfica ilustrativa (sin valores: no son datos reales)
  () => svg(`
    <path d="M185 40 V158 H462" fill="none" stroke="#F4F7F2" stroke-opacity="0.5" stroke-width="2"/>
    ${[10, 16, 30, 58, 82, 100].map((h, i) =>
      `<rect class="mc-bar" style="--d:${0.2 + i * 0.15}s" x="${200 + i * 43}" y="${158 - h}" width="26" height="${h}" rx="5" fill="#A4F9C8" opacity="0.8"/>`).join('')}
    <path class="mc-draw" pathLength="1" style="--d:1.2s;--t:1.4s" d="M192 55 C 270 58 320 90 360 118 S 430 142 456 146" fill="none" stroke="#FFB1D2" stroke-width="4"/>
    <path class="mc-draw" pathLength="1" style="--d:1.7s;--t:1.4s" d="M192 75 C 250 75 300 98 350 130 S 430 151 456 152" fill="none" stroke="#E2F897" stroke-width="4"/>
    <g font-size="11.5">
      <circle cx="188" cy="24" r="5" fill="#FFB1D2"/><text x="197" y="28">Temperatura</text>
      <circle cx="280" cy="24" r="5" fill="#E2F897"/><text x="289" y="28">Alimento</text>
      <circle cx="350" cy="24" r="5" fill="#A4F9C8"/><text x="359" y="28">Aves que parten</text>
      <text x="185" y="177" style="fill:#B6DCFE">Tiempo → (ilustrativo)</text>
    </g>`),

  // 6 · Conclusión: la evidencia apoya la hipótesis
  () => svg(`
    <g class="mc-boing"><circle cx="210" cy="62" r="30" fill="#17314A"/><text x="210" y="73" font-size="29" text-anchor="middle">🌡️</text></g>
    <text class="mc-in" style="--d:.3s" x="210" y="112" font-size="14" text-anchor="middle">Baja ↓</text>
    <text class="mc-in" style="--d:.4s" x="260" y="71" font-size="26" text-anchor="middle">+</text>
    <g class="mc-boing" style="--d:.5s"><circle cx="310" cy="62" r="30" fill="#17314A"/><text x="310" y="73" font-size="29" text-anchor="middle">🌾</text></g>
    <text class="mc-in" style="--d:.8s" x="310" y="112" font-size="14" text-anchor="middle">Escasea ↓</text>
    <path class="mc-in" style="--d:1s" d="M351 62 H380 M371 53 L381 62 L371 71" fill="none" stroke="#FFB1D2" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <g class="mc-in" style="--d:1.4s"><g class="mc-float">${bird(424, 55, 1.2)}${bird(440, 82, 0.8, '#B6DCFE')}</g></g>
    <text class="mc-in" style="--d:1.5s" x="428" y="112" font-size="14" text-anchor="middle">Parten</text>
    <g class="mc-stamp">
      <rect x="220" y="126" width="200" height="36" rx="10" fill="#FFB1D2"/>
      <text x="320" y="150" font-size="17" text-anchor="middle" style="fill:#0C1821;font-weight:700">✓ Hipótesis apoyada</text>
    </g>`),
];

/* -------------------------------------------------------------------------
   CONSTRUCCIÓN
   ------------------------------------------------------------------------- */

const opened = STEPS.map(() => new Set());   // tarjetas reveladas por paso

$('mcAgain').insertAdjacentHTML('beforebegin', STEPS.map((s, i) => `
  <section class="mc-slide mc-step" data-name="${s.name}" data-icon="${i + 1}" data-step="${i}" style="--c:${s.c}">
    <span class="hb-overline">Paso ${i + 1} de 6</span>
    <div class="mc-top"><div class="mc-badge">${i + 1}</div><h2 class="mc-title">${s.name} ${s.em}</h2></div>
    <p class="mc-lead">${s.lead}</p>
    <div class="mc-scene"></div>
    <div class="mc-cards">
      ${[['En detalle', s.det], ['Ejemplo: las aves', s.ex], ['Ten en cuenta', s.tip]].map(([h, t], k) => `
      <button type="button" class="mc-card" data-k="${k}" aria-expanded="false">
        <span class="mc-card-h">${h}</span>
        <span class="mc-card-t">${t}</span>
        <span class="mc-card-ask"><b>+</b>Toca para ver</span>
      </button>`).join('')}
    </div>
  </section>`).join(''));

const slides = [...document.querySelectorAll('.mc-slide')];
const FIRST_STEP = slides.findIndex((s) => s.dataset.step === '0');
const LAST = slides.length - 1;
const stepOf = (i) => (slides[i].dataset.step === undefined ? -1 : +slides[i].dataset.step);

$('mcNav').innerHTML = slides.map((s, i) => `
  <button type="button" class="mc-dot" data-go="${i}" style="--dot:${stepOf(i) < 0 ? '#E2F897' : STEPS[stepOf(i)].c}" aria-label="${s.dataset.name}" title="${s.dataset.name}">${s.dataset.icon}<span>${s.dataset.name}</span></button>`).join('');

$('coverBalls').innerHTML = STEPS.map((s, i) => `
  <button type="button" class="mc-ball" data-go="${FIRST_STEP + i}" style="--i:${i};background:${s.c}" aria-label="Paso ${i + 1}: ${s.name}">${i + 1}</button>`).join('');

$('mcRoute').innerHTML = STEPS.map((s, i) => `
  <button type="button" class="mc-stop" data-go="${FIRST_STEP + i}" style="--i:${i};--c:${s.c}">
    <span class="mc-stop-n">${i + 1}</span>
    <span class="mc-stop-em" aria-hidden="true">${s.em}</span>
    <span class="mc-stop-name">${s.name}</span>
    <span class="mc-stop-txt">${s.short}</span>
  </button>`).join('');

$('coverSky').innerHTML = Array.from({ length: 34 }, (_, i) =>
  `<circle class="mc-twinkle" style="animation-delay:-${(i * 0.37) % 3}s" cx="${(i * 197) % 700}" cy="${(i * 131) % 560}" r="${1 + (i % 3) * 0.6}" fill="#B6DCFE"/>`).join('')
  + `<g transform="translate(0 70)"><g class="mc-cross" style="animation-delay:-15s"><g transform="scale(1.5)">${flock('#B6DCFE')}</g></g></g>
     <g transform="translate(0 490)" opacity="0.5"><g class="mc-cross" style="animation-duration:38s;animation-delay:-28s">${flock('#A4F9C8')}</g></g>`;

/* -------------------------------------------------------------------------
   ESCENA DE CADA PASO
   ------------------------------------------------------------------------- */

function playScene(i) {
  const box = slides[FIRST_STEP + i].querySelector('.mc-scene');
  box.innerHTML = SCENES[i]() + (i === 0
    ? '<span class="mc-scene-hint">🔍 Mueve la lupa</span>'
    : '<button type="button" class="mc-scene-btn" aria-label="Repetir animación">↻<span class="mc-lbl"> Repetir</span></button>');
  if (i === 0) setupLens(box.querySelector('svg'));
  else box.querySelector('.mc-scene-btn').addEventListener('click', () => playScene(i));
}

function setupLens(el) {
  const move = (x, y) => {
    $('lensHole').setAttribute('cx', x);
    $('lensHole').setAttribute('cy', y);
    $('lensRing').setAttribute('transform', `translate(${x} ${y})`);
    $('lensZoom').setAttribute('transform', `translate(${x} ${y}) scale(1.9) translate(${-x} ${-y})`);
  };
  const onPointer = (e) => {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(el.getScreenCTM().inverse());
    move(p.x, p.y);
  };
  move(330, 74);
  el.addEventListener('pointermove', onPointer);
  el.addEventListener('pointerdown', onPointer);
}

/* -------------------------------------------------------------------------
   TARJETAS: se revelan con un toque o con el botón "Mostrar más"
   ------------------------------------------------------------------------- */

const nextCard = (i) => [0, 1, 2].findIndex((k) => !opened[i].has(k));

function syncCards(i) {
  slides[FIRST_STEP + i].querySelectorAll('.mc-card').forEach((c, k) => {
    c.classList.toggle('is-open', opened[i].has(k));
    c.classList.toggle('is-hint', k === nextCard(i));
    c.setAttribute('aria-expanded', opened[i].has(k));
  });
}

function openCard(i, k) {
  if (opened[i].has(k)) return;
  opened[i].add(k);
  syncCards(i);
  updateUI();
  // Desplaza solo la diapositiva, nunca la página del Hub
  const slide = slides[FIRST_STEP + i];
  const card = slide.querySelector(`.mc-card[data-k="${k}"]`);
  const extra = card.getBoundingClientRect().bottom - slide.getBoundingClientRect().bottom + 14;
  if (extra > 0) slide.scrollBy({ top: extra, behavior: reduceMotion ? 'auto' : 'smooth' });
}

/* -------------------------------------------------------------------------
   NAVEGACIÓN
   ------------------------------------------------------------------------- */

let current = 0;
const visited = new Set();

const pendingCard = () => (stepOf(current) < 0 ? -1 : nextCard(stepOf(current)));

function updateUI() {
  document.querySelectorAll('.mc-dot').forEach((d, i) => {
    const done = stepOf(i) < 0 ? visited.has(i) : opened[stepOf(i)].size === 3;
    d.classList.toggle('is-active', i === current);
    d.classList.toggle('is-done', done);
    if (i === current) d.setAttribute('aria-current', 'step');
    else d.removeAttribute('aria-current');
  });
  document.querySelectorAll('.mc-stop').forEach((b, i) => b.classList.toggle('is-done', opened[i].size === 3));
  $('mcCount').textContent = `${current + 1} / ${slides.length}`;
  $('mcPrev').disabled = current === 0;
  $('mcNext').textContent = pendingCard() >= 0 ? 'Mostrar más ↓' : current === LAST ? 'Volver al inicio' : 'Siguiente →';
}

function go(i) {
  const dir = i >= current ? 'enter-next' : 'enter-prev';
  slides.forEach((s) => s.classList.remove('is-active', 'enter-next', 'enter-prev'));
  // Vacía la escena anterior para no dejar animaciones en segundo plano
  if (stepOf(current) >= 0) slides[current].querySelector('.mc-scene').innerHTML = '';
  current = i;
  visited.add(i);
  slides[i].classList.add('is-active', dir);
  slides[i].scrollTop = 0;
  resetLoop();
  if (stepOf(i) >= 0) {
    syncCards(stepOf(i));
    playScene(stepOf(i));
  }
  updateUI();
}

function next() {
  const k = pendingCard();
  if (k >= 0) openCard(stepOf(current), k);
  else go(current === LAST ? 0 : current + 1);
}
const prev = () => { if (current > 0) go(current - 1); };

$('mcNext').addEventListener('click', next);
$('mcPrev').addEventListener('click', prev);
$('mcStart').addEventListener('click', next);
document.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => go(+b.dataset.go)));
document.querySelectorAll('.mc-card').forEach((c) => c.addEventListener('click', () => openCard(stepOf(current), +c.dataset.k)));
document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') next();
  if (e.key === 'ArrowLeft') prev();
});

/* -------------------------------------------------------------------------
   EL MÉTODO SE REPITE: dos vueltas sin apoyo y a la tercera se confirma
   ------------------------------------------------------------------------- */

let loopRun = 0;   // invalida la simulación en curso al salir o reiniciar
let round = 0;

const light = (k) => document.querySelectorAll('.mc-pill').forEach((p) => p.classList.toggle('is-on', +p.dataset.k === k));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function resetLoop() {
  loopRun++;
  round = 0;
  light(0);
  $('loopBack').classList.remove('is-on');
  $('loopGo').disabled = false;
  $('loopGo').textContent = '🧪 Poner a prueba';
  $('loopMsg').textContent = 'Pon a prueba una hipótesis y mira qué pasa.';
}

$('loopGo').addEventListener('click', async () => {
  if (round === 3) round = 0;
  const run = ++loopRun;
  round++;
  $('loopGo').disabled = true;
  $('loopBack').classList.remove('is-on');
  const stages = [
    [3, round === 1 ? 'Partimos de una hipótesis…' : 'Partimos de la hipótesis ajustada…'],
    [4, 'Experimentamos y reunimos datos…'],
    [5, 'Analizamos los datos…'],
  ];
  for (const [k, msg] of stages) {
    light(k);
    $('loopMsg').textContent = msg;
    await wait(1100);
    if (run !== loopRun) return;
  }
  if (round < 3) {
    light(3);
    $('loopBack').classList.add('is-on');
    $('loopMsg').textContent = 'Los datos no apoyan la hipótesis. No pasa nada: la ajustamos y volvemos a experimentar.';
    $('loopGo').textContent = '↻ Ajustar y repetir';
  } else {
    light(0);
    $('loopMsg').textContent = '🏁 ¡La hipótesis se confirma! Es momento de concluir y compartir.';
    $('loopGo').textContent = '↻ Empezar de nuevo';
  }
  $('loopGo').disabled = false;
});

go(0);
