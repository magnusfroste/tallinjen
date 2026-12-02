/* app.js – Tallinjen. Matematik åk 1–3: naturliga tal och deras ordning på
   tallinjen, addition och subtraktion som hopp, tiotalssteg (Lgr22 MA.1-3.1.1). */
(function () {
'use strict';
const D = window.TL;
const $ = (s) => document.querySelector(s);

const S = {
  niva: 0, i: 0, mark: 0, stjarnor: [0, 0, 0],
  fel: 0, svarat: false, ljud: true, hint: false
};

let duk, ctx, plot, kotteEl;

function tala(text) {
  if (!S.ljud || !text) return;
  if (window.__rost && window.__rost(text)) return;
  console.warn('saknar mp3:', text);
}

/* ---------- Kotten (samma figur som i Kotten-familjen) ---------- */
function kotten(uttryck) {
  const mun = { glad:'M40 62 q20 16 40 0', tanker:'M44 64 q16 8 32 -2', hejar:'M38 60 q22 22 44 0', firar:'M36 58 q24 26 48 0', nyfiken:'M46 64 a10 10 0 0 0 20 0' }[uttryck] || 'M40 62 q20 16 40 0';
  const blick = uttryck === 'tanker' ? 'translate(-4,-3)' : uttryck === 'nyfiken' ? 'translate(4,2)' : '';
  return `<svg viewBox="0 0 120 120" role="img" aria-label="Kotten">
    <ellipse cx="60" cy="46" rx="30" ry="34" fill="#8A5A33"/>
    <ellipse cx="60" cy="40" rx="24" ry="26" fill="#A97245"/>
    <path d="M30 30 q6 -18 20 -14 q-2 12 -8 18z" fill="#8A5A33"/>
    <path d="M90 30 q-6 -18 -20 -14 q2 12 8 18z" fill="#8A5A33"/>
    <circle cx="60" cy="86" r="20" fill="#8A5A33"/>
    <circle cx="60" cy="84" r="16" fill="#A97245"/>
    <g transform="${blick}">
      <circle cx="48" cy="44" r="9" fill="#fff"/><circle cx="72" cy="44" r="9" fill="#fff"/>
      <circle cx="48" cy="45" r="4.6" fill="#2C2A26"/><circle cx="72" cy="45" r="4.6" fill="#2C2A26"/>
    </g>
    <circle cx="36" cy="58" r="4" fill="#E7A98F" opacity=".7"/>
    <circle cx="84" cy="58" r="4" fill="#E7A98F" opacity=".7"/>
    <path d="${mun}" stroke="#5C3A20" stroke-width="3" fill="none" stroke-linecap="round"/>
  </svg>`;
}

/* ---------- tallinjen ---------- */
function niva() { return D.nivaer[S.niva]; }
function uppgift() { return niva().uppgifter[S.i]; }
function mal() { return D.mal(uppgift(), niva()); }

function layout() {
  const r = $('#linje').getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  duk.width = Math.round(r.width * dpr);
  duk.height = Math.round(r.height * dpr);
  duk.style.width = r.width + 'px';
  duk.style.height = r.height + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const ml = 40, mr = 40;
  const y = Math.round(r.height * 0.60);
  plot = { w: r.width, h: r.height, x0: ml, x1: r.width - mr, y: y };
  rita();
}

function xFor(v) {
  const n = niva();
  return plot.x0 + (v / n.max) * (plot.x1 - plot.x0);
}
function vFor(x) {
  const n = niva();
  const v = ((x - plot.x0) / (plot.x1 - plot.x0)) * n.max;
  return Math.max(0, Math.min(n.max, Math.round(v / n.steg) * n.steg));
}

function rita(t) {
  if (!plot) return;
  const n = niva();
  ctx.clearRect(0, 0, plot.w, plot.h);
  ctx.fillStyle = '#FBF7EF';
  ctx.fillRect(0, 0, plot.w, plot.h);

  /* baslinje */
  ctx.strokeStyle = '#2C2A26';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(plot.x0 - 14, plot.y);
  ctx.lineTo(plot.x1 + 14, plot.y);
  ctx.stroke();

  /* streck och siffror */
  const steg = n.steg;
  const antal = n.max / steg;
  for (let k = 0; k <= antal; k++) {
    const v = k * steg;
    const x = xFor(v);
    const stor = (n.max <= 10) || (v % 10 === 0);
    const h = stor ? 22 : 11;
    ctx.strokeStyle = stor ? '#2C2A26' : '#9A917F';
    ctx.lineWidth = stor ? 4 : 2;
    ctx.beginPath();
    ctx.moveTo(x, plot.y);
    ctx.lineTo(x, plot.y + h);
    ctx.stroke();

    if (stor) {
      ctx.fillStyle = '#2C2A26';
      ctx.font = '600 ' + (n.max <= 10 ? 26 : n.max <= 20 ? 22 : 20) + 'px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(String(v), x, plot.y + h + 6);
    }
  }

  /* pulserande rätt streck efter två fel */
  if (S.hint && !S.svarat) {
    const x = xFor(mal());
    const puls = minskaRorelse() ? 1 : 0.6 + 0.4 * Math.abs(Math.sin((t || 0) / 320));
    ctx.strokeStyle = 'rgba(232,185,74,' + (0.35 + 0.45 * puls) + ')';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(x, plot.y - 34 * puls);
    ctx.lineTo(x, plot.y + 26 * puls);
    ctx.stroke();
  }

  /* Kotten */
  kotteEl.style.left = xFor(S.mark) + 'px';
  kotteEl.style.top = (plot.y - 4) + 'px';
}

function minskaRorelse() {
  return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

let raf = null;
function pulsLoop(t) {
  if (!S.hint || S.svarat) { raf = null; return; }
  rita(t);
  raf = requestAnimationFrame(pulsLoop);
}
function startPuls() {
  if (minskaRorelse()) { rita(); return; }
  if (!raf) raf = requestAnimationFrame(pulsLoop);
}

/* ---------- uppgifter ---------- */
function visaPrickar() {
  const p = $('#prickar');
  p.innerHTML = '';
  niva().uppgifter.forEach(function (_, k) {
    const i = document.createElement('i');
    if (k < S.i) i.className = 'gjord';
    if (k === S.i) i.className = 'nu';
    p.appendChild(i);
  });
}

function startNiva(nr, tyst) {
  S.niva = nr;
  S.i = 0;
  S.fel = 0;
  S.svarat = false;
  S.hint = false;
  $('#nivaKnapp').textContent = niva().namn;
  $('#ruta').hidden = true;
  $('#stjarnText').textContent = S.stjarnor[nr];
  visaPrickar();
  visaUppgift();
  if (!tyst) tala(niva().intro);
}

function visaUppgift() {
  const n = niva(), u = uppgift();
  S.svarat = false;
  S.fel = 0;
  S.hint = false;
  S.mark = n.typ === 'placera' ? 0 : u.start;
  $('#fragText').textContent = D.fraga(u, n);
  $('#svarText').textContent = '';
  $('#svarText').className = '';
  $('#nasta').hidden = true;
  $('#kolla').disabled = false;
  $('#kotte').className = 'hopp';
  setTimeout(function () { $('#kotte').className = ''; }, 300);
  visaPrickar();
  layout();
  tala(D.fraga(u, n));
}

function valj(v) {
  if (S.svarat) return;
  S.mark = Math.max(0, Math.min(niva().max, v));
  rita();
}

function kolla() {
  if (S.svarat) return;
  const ratt = S.mark === mal();
  if (ratt) {
    S.svarat = true;
    S.hint = false;
    S.stjarnor[S.niva] += S.fel === 0 ? 1 : 0;
    $('#stjarnText').textContent = S.stjarnor[S.niva];
    $('#svarText').textContent = 'Rätt! Kotten står på ' + mal() + '.';
    $('#svarText').className = 'ratt';
    $('#kolla').disabled = true;
    $('#kotte').className = 'hopp';
    $('#kotte').innerHTML = kotten('firar');
    tala('Rätt!');
    if (window.skolappar && window.skolappar.event) window.skolappar.event('round_done', 100);
    setTimeout(function () {
      $('#kotte').className = '';
      $('#kotte').innerHTML = kotten('glad');
    }, 1100);
    setTimeout(nasta, 1500);
    return;
  }

  S.fel += 1;
  $('#svarText').className = 'fel';
  if (S.fel === 1) {
    $('#svarText').textContent = 'Nästan. Börja vid noll och räkna strecken ett i taget.';
    tala('Nästan. Börja vid noll och räkna strecken ett i taget.');
    if (window.skolappar && window.skolappar.event) window.skolappar.event('hint');
  } else {
    S.hint = true;
    $('#svarText').textContent = 'Titta på strecket som pulserar. Där ska Kotten stå.';
    tala('Titta på strecket som pulserar. Där ska Kotten stå.');
    startPuls();
  }
}

function nasta() {
  if (!S.svarat) return;
  S.i += 1;
  if (S.i >= niva().uppgifter.length) return klartNiva();
  visaUppgift();
}

function klartNiva() {
  const sista = S.niva === D.nivaer.length - 1;
  $('#ruta').hidden = false;
  $('#rutaKotte').innerHTML = kotten(sista ? 'firar' : 'hejar');
  $('#rutaText').textContent = sista ? 'Alla nivåer är klara! Du kan tallinjen!' : 'Nivån är klar!';
  $('#rutaSiffra').textContent = 'Du har ' + S.stjarnor[S.niva] + ' av ' + niva().uppgifter.length + ' stjärnor på den här nivån.';
  $('#rutaKnapp').textContent = sista ? '↺' : '▶';
  tala(sista ? 'Alla nivåer är klara! Du kan tallinjen!' : 'Nivån är klar!');
  if (window.skolappar && window.skolappar.event) {
    window.skolappar.event('level', S.niva + 1);
    if (sista) window.skolappar.event('round_done', 100);
  }
}

/* ---------- start ---------- */
function starta() {
  $('#startskarm').hidden = true;
  $('#hud').hidden = false;
  $('#spel').hidden = false;
  kotteEl.innerHTML = kotten('glad');
  startNiva(0);
  layout();
  if (window.skolappar && window.skolappar.event) window.skolappar.event('round_start');
}

function init() {
  duk = $('#duk');
  ctx = duk.getContext('2d');
  kotteEl = $('#kotte');
  kotteEl.innerHTML = kotten('glad');
  $('#startkotte').innerHTML = kotten('glad');

  $('#spela').addEventListener('click', starta);
  $('#kolla').addEventListener('click', kolla);
  $('#nasta').addEventListener('click', nasta);
  $('#minus').addEventListener('click', function () { valj(S.mark - niva().steg); });
  $('#plus').addEventListener('click', function () { valj(S.mark + niva().steg); });

  $('#nivaKnapp').addEventListener('click', function () {
    startNiva((S.niva + 1) % D.nivaer.length);
  });

  $('#rutaKnapp').addEventListener('click', function () {
    const nastaNiva = S.niva + 1;
    if (nastaNiva >= D.nivaer.length) {
      S.stjarnor = [0, 0, 0];
      startNiva(0);
    } else {
      startNiva(nastaNiva);
    }
  });

  $('#ljud').addEventListener('click', function () {
    S.ljud = !S.ljud;
    this.textContent = S.ljud ? '🔊' : '🔇';
    this.setAttribute('aria-pressed', String(S.ljud));
    this.setAttribute('aria-label', S.ljud ? 'Stäng av ljudet' : 'Sätt på ljudet');
    if (!S.ljud) {
      if (window.__rostStopp) window.__rostStopp();
      if (window.skolappar && window.skolappar.event) window.skolappar.event('sound_off');
    }
  });

  /* tryck och drag på linjen */
  let ner = false;
  const linje = $('#linje');
  function peka(ev) {
    const r = linje.getBoundingClientRect();
    valj(vFor(ev.clientX - r.left));
  }
  linje.addEventListener('pointerdown', function (ev) {
    ner = true;
    try { linje.setPointerCapture(ev.pointerId); } catch (e) {}
    peka(ev);
    ev.preventDefault();
  });
  linje.addEventListener('pointermove', function (ev) {
    if (ner) { peka(ev); ev.preventDefault(); }
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (namn) {
    linje.addEventListener(namn, function () { ner = false; });
  });

  /* tangentbord: piltangenter flyttar Kotten */
  document.addEventListener('keydown', function (ev) {
    if ($('#spel').hidden || S.svarat) return;
    if (ev.key === 'ArrowLeft') { valj(S.mark - niva().steg); ev.preventDefault(); }
    if (ev.key === 'ArrowRight') { valj(S.mark + niva().steg); ev.preventDefault(); }
    if (ev.key === 'Enter' || ev.key === ' ') { kolla(); ev.preventDefault(); }
  });

  window.addEventListener('resize', function () { if (!$('#spel').hidden) layout(); });

  /* testkrok */
  window.__game = {
    S: S, startNiva: startNiva, valj: valj, kolla: kolla, nasta: nasta,
    mal: mal, uppgift: uppgift, niva: niva, xFor: xFor, vFor: vFor
  };
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
})();
