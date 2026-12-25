// Rewrites the BHAVYA block in README.md with today's Landsat letters.
// Same photos and same rule as the portfolio site (scripts/landsat-day.js,
// copied from bhavya-chanana/portfolio), so both show the same set each day.
const fs = require('fs');
const path = require('path');
const L = require('./landsat-day.js');

const README = path.join(__dirname, '..', 'README.md');
const START = '<!-- LANDSAT:START -->';
const END = '<!-- LANDSAT:END -->';

const today = L.pick(process.env.LANDSAT_DATE ? new Date(process.env.LANDSAT_DATE) : new Date());
const date = new Date(today.istDate + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const dayOf = ((today.day % L.TOTAL) + L.TOTAL) % L.TOTAL + 1;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const imgs = today.letters
  .map((l) => `<img src="${l.src}" width="120" alt="${l.ch}: ${esc(l.place)}" title="${l.ch} · ${esc(l.place)}${l.note ? ' (' + l.note + ')' : ''}">`)
  .join('\n');
const places = today.letters.map((l) => `<b>${l.ch}</b> ${l.place}${l.note ? ' (' + l.note + ')' : ''}`).join(' · ');

const block = `${START}
<p align="center">
${imgs}
</p>

<p align="center"><sub>${date} · day ${dayOf.toLocaleString('en-US')} of ${L.TOTAL.toLocaleString('en-US')} · a new set at midnight IST</sub></p>

<p align="center"><sub>${places}</sub></p>
${END}`;

const md = fs.readFileSync(README, 'utf8');
const a = md.indexOf(START), b = md.indexOf(END);
if (a < 0 || b < 0) throw new Error('README is missing the LANDSAT markers');
const next = md.slice(0, a) + block + md.slice(b + END.length);
if (next !== md) { fs.writeFileSync(README, next); console.log('Updated README for', today.istDate); }
else console.log('README already shows', today.istDate);
