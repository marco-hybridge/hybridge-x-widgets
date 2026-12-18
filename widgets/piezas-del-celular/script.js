/* =========================================================================
   LAS PIEZAS DE TU CELULAR
   ========================================================================= */

const icon = (inner) => `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;

// name, does y fails son el texto de la tabla original de la lección
const PIECES = [
  { name: 'Procesador', does: 'ejecuta las instrucciones', c: '#E2F897',
    fails: 'Todo va lento, aunque tengas una sola app abierta',
    ok: 'La app abre al instante', tryOk: 'Toca “Abrir app” en el celular.', tryBad: 'Abre la misma app y compara el tiempo.',
    svg: icon('<rect x="10" y="10" width="20" height="20" rx="3"/><rect x="16" y="16" width="8" height="8"/><path d="M15 10V5M25 10V5M15 35v-5M25 35v-5M10 15H5M10 25H5M35 15h-5M35 25h-5"/>') },
  { name: 'Memoria RAM', does: 'guarda lo que usas en este momento', c: '#C9A0FF',
    fails: 'Las apps se recargan cada vez que cambias de una a otra',
    ok: 'Las apps siguen como las dejaste', tryOk: 'Cambia entre Chat, Música y Mapa.', tryBad: 'Cambia de app y fíjate en el mensaje a medias.',
    svg: icon('<rect x="4" y="11" width="32" height="15" rx="2"/><path d="M10 16v5M17 16v5M23 16v5M30 16v5M9 26v4M16 26v4M24 26v4M31 26v4"/>') },
  { name: 'Almacenamiento', does: 'guarda fotos, apps y archivos', c: '#A9F8FB',
    fails: 'El clásico “no hay espacio suficiente”',
    ok: 'Hay lugar para guardar más', tryOk: 'Toma varias fotos.', tryBad: 'Intenta tomar una foto más.',
    svg: icon('<path d="M4 12h12l4 4h16v18H4z"/><path d="M4 12V8h10l3 4"/>') },
  { name: 'Batería', does: 'da energía', c: '#2EE6A0',
    fails: 'Se apaga con 20 % de carga',
    ok: 'Pasa del 20 % y sigue encendido', tryOk: 'Toca “Usar el celular” y mira la carga.', tryBad: 'Úsalo otra vez y observa cuándo se apaga.',
    svg: icon('<rect x="4" y="12" width="28" height="16" rx="3"/><path d="M36 17v6M20 14l-5 7h6l-4 6"/>') },
];

const $ = (id) => document.getElementById(id);
const screen = $('pcScreen');

let piece = -1;        // pieza elegida; -1 = interior del celular
let broken = false;
let run = 0;           // invalida la simulación en curso al cambiar de pantalla
const seen = new Set();   // piezas cuya falla ya se vio

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const $$ = (sel) => screen.querySelector(sel);

/* -------------------------------------------------------------------------
   PANTALLAS DEL CELULAR
   ------------------------------------------------------------------------- */

function view(body, { cls = '', battery = 80 } = {}) {
  screen.innerHTML = `
    <div class="pc-view ${cls}" style="--c:${PIECES[piece].c}">
      <div class="pc-bar"><span>11:00</span><span id="pcBatt">${battery} %</span></div>
      <div class="pc-body">${body}</div>
    </div>`;
}

function showInside() {
  const comp = (i, cls = '') => `
    <button type="button" class="pc-comp ${cls}" data-piece="${i}" style="--c:${PIECES[i].c};--i:${i}">${PIECES[i].svg}${PIECES[i].name}</button>`;
  screen.innerHTML = `
    <div class="pc-view pc-inside">
      <div class="pc-lens" aria-hidden="true"><i></i>Toca una pieza</div>
      ${comp(0)}${comp(1)}${comp(2, 'pc-comp--wide')}${comp(3, 'pc-comp--wide')}
    </div>`;
  screen.querySelectorAll('[data-piece]').forEach((b) => b.addEventListener('click', () => choose(+b.dataset.piece)));
}

const SIMS = [
  // Procesador: la misma app, al instante o a tirones
  function cpu() {
    view(`
      <div class="pc-center"><div class="pc-icon">📷</div>Fotos</div>
      <button type="button" class="pc-act">Abrir app</button>`);
    $$('.pc-act').addEventListener('click', async () => {
      const id = ++run;
      const slow = broken;
      const posts = [['🌮', '#8a4b2d'], ['🐶', '#3d6b8a'], ['🌋', '#6b3d7a']];
      view(`
        <div class="pc-clock">0.0 s</div>
        <div class="pc-feed">${posts.map(([, bg]) => `<div class="pc-post" style="--bg:${bg}">${slow ? '<div class="pc-spin pc-spin--slow"></div>' : ''}</div>`).join('')}</div>
        <button type="button" class="pc-act" disabled>${slow ? 'Cargando…' : 'Abriendo…'}</button>`);
      const start = performance.now();
      const tick = setInterval(() => {
        if (id !== run) return clearInterval(tick);
        $$('.pc-clock').textContent = `${((performance.now() - start) / 1000).toFixed(1)} s`;
      }, 100);
      const cells = screen.querySelectorAll('.pc-post');
      for (let i = 0; i < 3; i++) {
        await wait(slow ? 1700 : 110);
        if (id !== run) return;
        cells[i].textContent = posts[i][0];
        cells[i].classList.add('is-in');
      }
      clearInterval(tick);
      $$('.pc-clock').textContent = `${((performance.now() - start) / 1000).toFixed(1)} s`;
      const btn = $$('.pc-act');
      btn.textContent = 'Cerrar app';
      btn.disabled = false;
      btn.addEventListener('click', cpu);
    });
  },

  // Memoria RAM: cada app conserva su estado o empieza de cero
  function ram() {
    const apps = [
      { n: 'Chat', e: '💬', bg: '#1f5c4d', html: (fresh) => `
        <div class="pc-bubble">¿Ya vienes?</div>
        <div class="pc-draft ${fresh ? 'is-empty' : ''}">${fresh ? 'Escribe…' : 'Ya voy en cami|'}</div>` },
      { n: 'Música', e: '🎵', bg: '#6b2d5c', html: (fresh) => `
        <div class="pc-center"><div class="pc-big">🎧</div><div class="pc-track"><i style="width:${fresh ? 0 : 65}%"></i></div>${fresh ? '0:00' : '2:10'}</div>` },
      { n: 'Mapa', e: '🗺️', bg: '#2d4f7a', html: (fresh) => `
        <div class="pc-center"><div class="pc-big">📍</div>${fresh ? '¿A dónde vas?' : 'Llegas en 8 min'}</div>` },
    ];
    view(`
      <div class="pc-window"></div>
      <div class="pc-apps">${apps.map((a, i) => `<button type="button" class="pc-app-btn" data-i="${i}"><span>${a.e}</span>${a.n}</button>`).join('')}</div>`);
    const win = $$('.pc-window');
    const open = async (i, first) => {
      const id = ++run;
      screen.querySelectorAll('.pc-app-btn').forEach((b, k) => b.classList.toggle('is-on', k === i));
      win.style.setProperty('--bg', apps[i].bg);
      if (broken && !first) {
        win.innerHTML = '<div class="pc-center"><div class="pc-spin"></div>Recargando…</div>';
        await wait(1500);
        if (id !== run) return;
      }
      win.innerHTML = apps[i].html(broken && !first);
    };
    let on = 0;
    screen.querySelectorAll('.pc-app-btn').forEach((b) => b.addEventListener('click', () => {
      if (+b.dataset.i === on) return;
      on = +b.dataset.i;
      open(on);
    }));
    open(0, true);
  },

  // Almacenamiento: tomar fotos con espacio o sin él
  function storage() {
    let used = broken ? 99 : 40;
    view(`
      <div class="pc-cam">🌵</div>
      <div class="pc-store ${broken ? 'is-full' : ''}"><span>${broken ? 'Casi lleno' : 'Espacio usado'}</span><div class="pc-store-bar"><i style="width:${used}%"></i></div></div>
      <button type="button" class="pc-act">Tomar foto</button>`);
    const cam = $$('.pc-cam');
    let shots = 0;
    $$('.pc-act').addEventListener('click', () => {
      cam.classList.remove('is-flash');
      void cam.offsetWidth;   // reinicia el destello
      cam.classList.add('is-flash');
      if (broken) {
        $$('.pc-body').insertAdjacentHTML('beforeend', `
          <div class="pc-alert"><div><strong>No hay espacio suficiente</strong><span>La foto no se guardó.</span><button type="button" class="pc-act">Aceptar</button></div></div>`);
        const alert = $$('.pc-alert');
        alert.querySelector('button').addEventListener('click', () => alert.remove());
        alert.querySelector('button').focus();
        return;
      }
      shots++;
      used = Math.min(used + 3, 85);
      $$('.pc-store i').style.width = `${used}%`;
      $$('.pc-store span').textContent = shots === 1 ? '✓ 1 foto guardada' : `✓ ${shots} fotos guardadas`;
      cam.firstChild.textContent = ['🌵', '🐱', '🌮', '🌄'][shots % 4];
    });
  },

  // Batería: baja de 45 %; con falla se apaga al llegar a 20 %
  function battery() {
    view(`
      <div class="pc-center">
        <div class="pc-batt"><i style="height:45%"></i></div>
        <div class="pc-pct">45 %</div>
      </div>
      <button type="button" class="pc-act">Usar el celular</button>`, { battery: 45 });
    $$('.pc-act').addEventListener('click', async () => {
      const id = ++run;
      const btn = $$('.pc-act');
      btn.disabled = true;
      btn.textContent = 'En uso…';
      for (let p = 44; p >= (broken ? 20 : 8); p--) {
        await wait(85);
        if (id !== run) return;
        $$('.pc-batt i').style.height = `${p}%`;
        $$('.pc-pct').textContent = $('pcBatt').textContent = `${p} %`;
        $$('.pc-batt').classList.toggle('is-low', p <= 20);
      }
      if (broken) {
        await wait(350);
        if (id !== run) return;
        screen.innerHTML = `
          <div class="pc-view pc-off" style="--c:${PIECES[piece].c}"><div class="pc-body">
            <div class="pc-center"><div class="pc-big">🪫</div>Se apagó<br>y marcaba 20 %</div>
            <button type="button" class="pc-act">Encender</button>
          </div></div>`;
      } else {
        btn.textContent = 'Cargar';
        btn.disabled = false;
      }
      $$('.pc-act').addEventListener('click', battery);
    }, { once: true });
  },
];

/* -------------------------------------------------------------------------
   PIEZAS Y PANEL
   ------------------------------------------------------------------------- */

$('pcPieces').innerHTML = PIECES.map((p, i) => `
  <button type="button" class="pc-piece" data-piece="${i}" style="--c:${p.c}">
    ${p.svg}
    <span class="pc-piece-n">${p.name}</span>
    <span class="pc-piece-ok" aria-hidden="true">✓</span>
    <span class="pc-piece-f">${p.does[0].toUpperCase() + p.does.slice(1)}</span>
  </button>`).join('');
const pieceBtns = [...document.querySelectorAll('.pc-piece')];

$('pcRows').innerHTML = PIECES.map((p) => `
  <div class="pc-row" style="--c:${p.c}">
    ${p.svg}
    <p><strong>${p.name}:</strong> ${p.does}</p>
    <p><small>Si falla o se queda corta</small>${p.fails}</p>
  </div>`).join('');

function drawPanel() {
  const panel = $('pcPanel');
  panel.classList.toggle('is-bad', broken);
  if (piece < 0) {
    panel.innerHTML = '<p class="pc-panel-empty">Estas son las piezas que más se notan cuando algo anda mal. Toca una para probarla.</p>';
    return;
  }
  const p = PIECES[piece];
  panel.style.setProperty('--c', p.c);
  panel.innerHTML = `
    <p class="pc-panel-f"><strong>${p.name}:</strong> ${p.does}</p>
    <div class="pc-switch" role="group" aria-label="Estado de la pieza">
      <button type="button" data-bad="0" class="${broken ? '' : 'is-on'}" aria-pressed="${!broken}">✓ Funciona</button>
      <button type="button" data-bad="1" class="${broken ? 'is-on' : ''}" aria-pressed="${broken}">⚠ Falla</button>
    </div>
    <p class="pc-what">${broken ? p.fails : p.ok}</p>
    <p class="pc-try">${broken ? p.tryBad : p.tryOk}</p>`;
  panel.querySelectorAll('.pc-switch button').forEach((b) => b.addEventListener('click', () => {
    setState(piece, b.dataset.bad === '1');
    $('pcPanel').querySelector('.is-on').focus();
  }));
}

function setState(i, bad) {
  run++;
  piece = i;
  broken = bad;
  if (bad) seen.add(i);
  pieceBtns.forEach((b, k) => {
    b.classList.toggle('is-active', k === i);
    b.classList.toggle('is-done', seen.has(k));
    b.setAttribute('aria-pressed', k === i);
  });
  $('pcInside').disabled = i < 0;
  drawPanel();
  if (i < 0) showInside();
  else SIMS[i]();
}

const choose = (i) => setState(i, false);

pieceBtns.forEach((b, i) => b.addEventListener('click', () => choose(i)));
$('pcInside').addEventListener('click', () => setState(-1, false));

/* -------------------------------------------------------------------------
   RESUMEN
   ------------------------------------------------------------------------- */

function toggleSheet(open) {
  $('pcSheet').hidden = !open;
  (open ? $('pcClose') : $('pcSummary')).focus();
}
$('pcSummary').addEventListener('click', () => toggleSheet(true));
$('pcClose').addEventListener('click', () => toggleSheet(false));
document.addEventListener('keydown', (e) => {
  if ($('pcSheet').hidden) return;
  if (e.key === 'Escape') toggleSheet(false);
  // "Cerrar" es el único control del resumen: el foco no sale de ahí
  if (e.key === 'Tab') { e.preventDefault(); $('pcClose').focus(); }
});

setState(-1, false);
