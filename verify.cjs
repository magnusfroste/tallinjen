#!/usr/bin/env node
/* verify.cjs – Tallinjen. Oberoende kontroll: en handskriven facitlista per uppgift
   (räknad för hand, inte ur appens data), plus struktur, frågetext, rösttäckning
   och att appen inte innehåller talsyntes. Kör: node verify.cjs */
const fs = require('fs');
const path = require('path');
global.window = {};
require('./public/data.js');
const D = global.window.TL;
let fel = 0, n = 0;
const ok = (villkor, text) => { n++; if (!villkor) { fel++; console.log('FEL:', text); } };

/* ---- handskrivet facit: målvärdet räknat för hand ---- */
const FACIT = [4, 7, 9, 2, 10, 11, 9, 9, 13, 11, 70, 40, 80, 40, 90];

const alla = [];
D.nivaer.forEach((niv, lv) => niv.uppgifter.forEach((u) => alla.push({ niv, lv, u })));

ok(D.nivaer.length === 3, `tre nivåer (${D.nivaer.length})`);
ok(alla.length === 15, `15 uppgifter (${alla.length})`);
D.nivaer.forEach((niv, lv) => ok(niv.uppgifter.length === 5, `5 uppgifter i nivå ${lv + 1}`));
ok(D.nivaer.every((niv) => niv.max % niv.steg === 0), 'max delbart med steg');
ok(D.nivaer[0].max === 10 && D.nivaer[0].steg === 1, 'nivå 1: 0–10, ett steg');
ok(D.nivaer[1].max === 20 && D.nivaer[1].steg === 1, 'nivå 2: 0–20, ett steg');
ok(D.nivaer[2].max === 100 && D.nivaer[2].steg === 10, 'nivå 3: 0–100, tiotalssteg');

alla.forEach(({ niv, u }, i) => {
  const m = D.mal(u, niv);
  ok(m === FACIT[i], `uppgift ${i + 1}: mål ${m} men facit säger ${FACIT[i]}`);
  ok(m >= 0 && m <= niv.max, `uppgift ${i + 1}: målet ${m} ligger utanför 0–${niv.max}`);
  ok(m % niv.steg === 0, `uppgift ${i + 1}: målet ${m} ligger inte på ett steg`);

  const f = D.fraga(u, niv);
  if (niv.typ === 'placera') {
    ok(f.includes(String(u.mal)), `uppgift ${i + 1}: frågan namnger inte talet`);
    ok(!f.includes('Hoppa'), `uppgift ${i + 1}: nivå 1 ska inte hoppa`);
  } else {
    ok(f.includes('står på ' + u.start + '.'), `uppgift ${i + 1}: frågan anger inte starttalet`);
    ok(f.includes('Hoppa ' + Math.abs(u.delta)), `uppgift ${i + 1}: frågan anger inte antal steg`);
    ok(f.includes(u.delta > 0 ? 'framåt' : 'bakåt'), `uppgift ${i + 1}: frågan anger fel riktning`);
    ok(u.start !== m, `uppgift ${i + 1}: start och mål är samma tal`);
    ok(!f.includes(String(m) + '.'), `uppgift ${i + 1}: frågan avslöjar målet ${m}`);
    ok(u.start >= 0 && u.start <= niv.max, `uppgift ${i + 1}: starttalet ligger utanför linjen`);
  }
  ok(f.length > 8 && f.endsWith('.'), `uppgift ${i + 1}: frågan är inte en mening`);
});

/* nivå 2 ska träna addition och subtraktion, nivå 3 bara tiotal */
ok(D.nivaer[1].uppgifter.some((u) => u.delta > 0) && D.nivaer[1].uppgifter.some((u) => u.delta < 0),
  'nivå 2 har både framåt och bakåt');
ok(D.nivaer[2].uppgifter.every((u) => D.mal(u, D.nivaer[2]) % 10 === 0), 'nivå 3 landar alltid på ett tiotal');

/* rösttäckning: exakt de meningar appen säger ska ha en fil */
const meningar = D.allaMeningar();
const lines = fs.readFileSync(path.join(__dirname, 'public/ljud/lines.js'), 'utf8');
const karta = JSON.parse(lines.replace(/^window\.__ROST = /, '').replace(/;\s*$/, ''));
const saknas = meningar.filter((m) => !karta[m]);
ok(saknas.length === 0, `${saknas.length} meningar saknar mp3: ${saknas.slice(0, 3).join(' | ')}`);
meningar.forEach((m) => {
  const id = karta[m];
  if (id) ok(fs.existsSync(path.join(__dirname, 'public/ljud', id + '.mp3')), `fil saknas för "${m.slice(0, 30)}"`);
});
ok(alla.every(({ niv, u }) => karta[D.fraga(u, niv)]), 'alla 15 uppgiftsmeningar finns i röstlistan');
ok(meningar.length === 24, `24 meningar i röstlistan (${meningar.length})`);

/* ingen talsyntes, kodsnutten med */
const app = fs.readFileSync(path.join(__dirname, 'public/app.js'), 'utf8');
const html = fs.readFileSync(path.join(__dirname, 'public/index.html'), 'utf8');
ok(!/speechSynthesis/.test(app + html), 'ingen talsyntes i koden');
ok(/skolappar\.org\/kotten\.js/.test(html), 'kotten.js finns');
ok(/lang="sv"/.test(html), 'lang="sv"');
ok(/lines\.js[\s\S]*rosten\.js/.test(html), 'lines.js laddas före rosten.js');

console.log(`\n${n} kontroller, ${fel} fel`);
process.exit(fel ? 1 : 0);
