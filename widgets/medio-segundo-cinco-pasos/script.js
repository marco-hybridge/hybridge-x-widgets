/* =========================================================================
   MEDIO SEGUNDO, CINCO PASOS · "Sé la señal"
   Fase 0: reto de reflejos · Fase 1: la señal avanza · Fase 2: la foto
   ========================================================================= */

// Las 6 piezas del recorrido. kind: hw = pieza (hardware) · sw = programa (software)
// cap: frase del paso de la lección · step: paso al que pertenece · stamp: paso que se completa aquí
const NODES = [
  { ico: '📱', name: 'Pantalla',           kind: 'hw', step: 1, stamp: 1,
    cap: 'La <b class="hw">pantalla</b> siente tu dedo.' },
  { ico: '📷', name: 'App de la cámara',   kind: 'sw', step: 2, stamp: 2,
    cap: 'La <b class="sw">app</b> de la cámara avisa al <b class="sw">sistema operativo</b>.' },
  { ico: '⚙️', name: 'Sistema operativo',  kind: 'sw', step: 3, stamp: 0, ok: '✓ Permiso concedido',
    cap: 'El <b class="sw">sistema</b> revisa que la app tenga <b class="sw">permiso</b>…' },
  { ico: '👁️', name: 'Sensor',             kind: 'hw', step: 3, stamp: 3,
    cap: '…y activa el <b class="hw">sensor</b> de la cámara.' },
  { ico: '🧠', name: 'Procesador',         kind: 'hw', step: 4, stamp: 4,
    cap: 'El <b class="hw">procesador</b> convierte la luz en una imagen, siguiendo las instrucciones de un <b class="sw">programa</b> que ajusta color y brillo.' },
  { ico: '💾', name: 'Almacenamiento',     kind: 'hw', step: 5, stamp: 5,
    cap: 'La foto queda guardada en el <b class="hw">almacenamiento</b>.' },
];
const LAST = NODES.length - 1;

const $ = (id) => document.getElementById(id);
const app = $('msApp');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const buzz = (ms) => { try { if (navigator.vibrate && navigator.userActivation && navigator.userActivation.isActive) navigator.vibrate(ms); } catch (e) { /* sin vibración */ } };

let phase = 0;       // 0 reto · 1 señal · 2 foto
let here = -1;       // última pieza alcanzada (-1: ninguna)
let capIdx = -1;     // pieza cuyo texto se muestra
let stamps = 0;      // sellos ya mostrados

/* -------------------------------------------------------------------------
   CONSTRUCCIÓN
   ------------------------------------------------------------------------- */

const circuit = $('msCircuit');
NODES.forEach((n, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'ms-node';
  b.style.setProperty('--c', n.kind === 'hw' ? 'var(--ms-hw)' : 'var(--ms-sw)');
  b.setAttribute('aria-label', n.name);
  b.innerHTML = `<span class="ms-dot" aria-hidden="true">${n.ico}</span><span class="ms-name">${n.name}</span>`;
  b.addEventListener('click', () => advance(i));
  circuit.appendChild(b);
});
const nodeEls = [...circuit.querySelectorAll('.ms-node')];

$('msStamps').innerHTML = [1, 2, 3, 4, 5].map((n) => `<li class="ms-stamp">${n}</li>`).join('');
const stampEls = [...document.querySelectorAll('.ms-stamp')];

/* -------------------------------------------------------------------------
   RENDER
   ------------------------------------------------------------------------- */

function render() {
  app.dataset.phase = phase;
  circuit.style.setProperty('--p', Math.max(here, 0) / LAST);
  circuit.classList.toggle('has-spark', phase >= 1 && here >= 0);

  nodeEls.forEach((el, i) => {
    el.disabled = phase !== 1;
    el.classList.toggle('is-done', phase >= 1 && i <= here);
    el.classList.toggle('is-here', phase === 1 && i === here);
    el.classList.toggle('is-next', phase === 1 && i === here + 1);
  });

  const got = NODES.filter((n, i) => i <= here && n.stamp).map((n) => n.stamp);
  const top = got.length ? Math.max(...got) : 0;
  stampEls.forEach((el, i) => {
    const on = i + 1 <= top && phase >= 1;
    el.classList.toggle('is-on', on);
    el.classList.toggle('is-new', on && i + 1 > stamps);
  });
  stamps = phase >= 1 ? top : 0;

  const next = $('msNext');
  next.textContent = here < 0 ? '👆 Tocar la pantalla'
                   : here < LAST ? `⚡ Avanzar: ${NODES[here + 1].name}`
                   : '📸 Ver la foto';
  renderCap();
}

function renderCap() {
  const box = $('msCap');
  if (capIdx < 0) {
    box.innerHTML = `<span class="ms-bigico" aria-hidden="true">👆</span>
      <p class="ms-text">Tú eres la señal. Toca la <span class="hw">pantalla</span> para empezar.</p>
      <p class="ms-hint">Cada pieza que se ilumina te lleva a la siguiente.</p>`;
  } else {
    const n = NODES[capIdx];
    const c = n.kind === 'hw' ? 'var(--ms-hw)' : 'var(--ms-sw)';
    box.innerHTML = `<span class="ms-bigico" aria-hidden="true">${n.ico}</span>
      <span class="ms-tag" style="--c:${c}">Paso ${n.step} · ${n.name}</span>
      <p class="ms-text">${n.cap}</p>
      ${n.ok ? `<span class="ms-ok">${n.ok}</span>` : ''}`;
  }
  // reinicia la animación de entrada
  box.style.animation = 'none'; void box.offsetWidth; box.style.animation = '';
}

/* -------------------------------------------------------------------------
   FASE 1 · LA SEÑAL AVANZA
   ------------------------------------------------------------------------- */

function advance(i) {
  if (phase !== 1) return;
  if (i <= here) { capIdx = i; renderCap(); return; }           // repasar una pieza anterior
  if (i > here + 1) {                                            // saltarse piezas: sacudida
    const el = nodeEls[here + 1];
    el.classList.remove('is-shake'); void el.offsetWidth; el.classList.add('is-shake');
    buzz(40);
    return;
  }
  here = i;
  capIdx = i;
  buzz(15);
  render();
}

$('msNext').addEventListener('click', () => {
  if (here < LAST) advance(here + 1);
  else takePhoto();
});

function takePhoto() {
  const f = $('msFlash');
  f.classList.remove('is-go'); void f.offsetWidth; f.classList.add('is-go');
  buzz([30, 40, 60]);
  phase = 2;
  render();
  burst();
}

function burst() {
  if (reduced) return;
  const fx = $('msFx');
  const bits = ['✨', '📸', '⚡', '🎉', '✨', '😑'];
  for (let k = 0; k < 16; k++) {
    const s = document.createElement('span');
    s.className = 'ms-bit';
    s.textContent = bits[k % bits.length];
    s.style.left = `${15 + Math.random() * 70}%`;
    s.style.setProperty('--dx', `${(Math.random() - 0.5) * 160}px`);
    s.style.setProperty('--dy', `${-120 - Math.random() * 200}px`);
    s.style.setProperty('--r', `${(Math.random() - 0.5) * 120}deg`);
    fx.appendChild(s);
    setTimeout(() => s.remove(), 1400);
  }
}

function startSlow() {
  clearTimeout(timer);
  phase = 1;
  here = -1;
  capIdx = -1;
  stamps = 0;
  render();
}

$('msAgain').addEventListener('click', startSlow);
$('msToSlow').addEventListener('click', startSlow);

/* -------------------------------------------------------------------------
   FASE 0 · RETO DE REFLEJOS
   idle → wait (espera el ¡YA!) → go (¡YA!) → result
   ------------------------------------------------------------------------- */

const P0 = $('msP0'), view = $('msView'), prompt_ = $('msPrompt'), race = $('msRace');
const btn = $('msBtn'), skip = $('msToSlow');
let rs = 'idle', timer = null, tGo = 0, best = null;

const setBtns = (a, aPrimary, b, bPrimary) => {
  btn.textContent = a; skip.textContent = b;
  btn.className = `hb-btn ${aPrimary ? 'hb-btn-primary' : 'hb-btn-ghost'}`;
  skip.className = `hb-btn ${bPrimary ? 'hb-btn-primary' : 'hb-btn-ghost'}`;
};

function resetReto(msg) {
  clearTimeout(timer);
  rs = 'idle';
  P0.dataset.s = 'idle';
  view.className = 'ms-view';
  race.hidden = true;
  prompt_.innerHTML = msg || 'Reto: toca el obturador en cuanto aparezca <b>¡YA!</b>';
  setBtns('🎯 Aceptar el reto', true, 'Saltar el reto ➜', false);
}

function startReto() {
  rs = 'wait';
  P0.dataset.s = 'wait';
  race.hidden = true;
  view.className = 'ms-view is-wait';
  prompt_.textContent = 'Espera… toca solo cuando aparezca el ¡YA!';
  setBtns('📸 Obturador', true, 'Saltar el reto ➜', false);
  timer = setTimeout(() => {
    rs = 'go';
    tGo = performance.now();
    view.className = 'ms-view is-go';
    prompt_.textContent = '¡Toca!';
    buzz(20);
  }, 1300 + Math.random() * 2300);
}

function showResult(t) {
  rs = 'result';
  P0.dataset.s = 'result';
  view.className = 'ms-view';
  const n = Math.min(5, Math.floor(t / 0.1));          // pasos que el celular ya iba haciendo
  best = best === null ? t : Math.min(best, t);
  const msg = t >= 0.5
    ? '¡Tu celular ganó! Hizo <b>los 5 pasos</b> antes de que tocaras.'
    : `En lo que tú reaccionabas, tu celular ya iba por el <b>paso ${n} de 5</b>. Y toda la foto le toma solo <b>0.50 s</b>.`;
  const pos = Math.min(t / 0.5, 1) * 100;
  const pips = [1, 2, 3, 4, 5].map((k) => `<li class="ms-pip" style="--i:${k};left:${k * 20}%">${k}</li>`).join('');
  race.innerHTML = `
    <div class="ms-times"><span class="me">Tú: ${t.toFixed(2)} s</span><span class="ph">Celular: 0.50 s</span></div>
    <div class="ms-bar"><i class="ms-barfill"></i><i class="ms-me" style="left:${pos}%"></i><ol class="ms-pips" style="list-style:none">${pips}</ol></div>
    <p class="ms-msg">${msg}</p>
    <p class="ms-hint" style="text-align:center">Tu mejor tiempo: ${best.toFixed(2)} s</p>`;
  race.hidden = false;
  prompt_.textContent = '';
  setBtns('🔁 Otra vez', false, 'Ver cómo lo hace ➜', true);
  buzz(20);
}

btn.addEventListener('click', () => {
  if (rs === 'idle' || rs === 'result') return startReto();
  if (rs === 'wait') return resetReto('¡Muy pronto! Espera a que aparezca el <b>¡YA!</b>');
  if (rs === 'go') {
    const t = (performance.now() - tGo) / 1000;
    if (t < 0.1) return resetReto('Demasiado rápido: eso fue adivinar. Inténtalo de nuevo.');
    showResult(t);
  }
});

$('msReto').addEventListener('click', () => {
  phase = 0; here = -1; capIdx = -1; stamps = 0;
  resetReto();
  render();
});

resetReto();
render();
