/* NEXUS Easter Egg: Klick aufs Logo wechselt die Akzentfarbe durch die fünf NEXUS-Farben.
   Abklingzeit mit Ring am Logo. Wer während der Abklingzeit drängelt, bekommt einen Spruch.
   Die Wahl wird gemerkt (gilt für Startseite und Karte). pm-kit.js bleibt unverändert:
   die Leiste bekommt die neue Farbe über ihre eigenen CSS-Variablen. */
(function () {
'use strict';
const TONES = [
  { n: 'Magenta', c: '#ff2bd6' },
  { n: 'Cyan', c: '#00f0ff' },
  { n: 'Lime', c: '#a8ff1a' },
  { n: 'Orange', c: '#ff8a1f' },
  { n: 'Violett', c: '#9d5cff' }
];
const KEY = 'nexus2.tone', COOLDOWN = 4000;
const QUIPS = ['Der Kern lädt noch …', 'Geduld, Pilot.', 'Farbreaktor überhitzt!', 'Noch nicht – die Photonen sortieren sich.', 'Okay, okay. Gleich.'];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let idx = 0, readyAt = 0, spam = 0, opts = {};
try { const v = +localStorage.getItem(KEY); if (v >= 0 && v < TONES.length) idx = v; } catch (e) {}

const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };

function apply(i) {
  const t = TONES[i], r = document.documentElement.style;
  r.setProperty('--accent', t.c);
  r.setProperty('--line-strong', rgba(t.c, .5));
  if (opts.mapVar) r.setProperty(opts.mapVar, t.c);   // Karte: UI-Akzent heisst dort --cyan
  if (window.NX_THEME) { NX_THEME.accent = t.c; NX_THEME.lineStrong = rgba(t.c, .5); }
  // peppigminze-Leiste (und ihre Anleitung) mitfärben
  document.querySelectorAll('[style*="--pmk-accent"]').forEach(h => {
    h.style.setProperty('--pmk-accent', t.c);
    h.style.setProperty('--pmk-line-strong', rgba(t.c, .5));
  });
  const meta = document.querySelector('meta[name=theme-color]');
  if (meta && opts.tintMeta) meta.content = t.c;
}

function burst(el, color) {
  if (reduced) return;
  const r = el.getBoundingClientRect(), d = document.createElement('div');
  d.className = 'nx-burst';
  d.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;--c:${color}`;
  document.body.appendChild(d);
  setTimeout(() => d.remove(), 900);
}

function say(msg) { if (opts.toast) opts.toast(msg); }

function click(e, el) {
  e.preventDefault();
  const now = Date.now();
  if (now < readyAt) {
    spam++;
    el.classList.remove('nx-nope'); void el.offsetWidth; el.classList.add('nx-nope');
    const s = Math.ceil((readyAt - now) / 1000);
    say(spam >= 4 ? QUIPS[Math.min(spam - 2, QUIPS.length - 1)] : `Farbwechsel lädt … noch ${s} s`);
    return;
  }
  spam = 0;
  idx = (idx + 1) % TONES.length;
  try { localStorage.setItem(KEY, String(idx)); } catch (err) {}
  apply(idx);
  burst(el, TONES[idx].c);
  say(`Farbe: ${TONES[idx].n}`);
  if (opts.onChange) opts.onChange(TONES[idx]);
  readyAt = now + COOLDOWN;
  el.style.setProperty('--nx-cd', COOLDOWN + 'ms');
  el.classList.remove('nx-cooling'); void el.offsetWidth; el.classList.add('nx-cooling');
  setTimeout(() => el.classList.remove('nx-cooling'), COOLDOWN);
}

const css = `
.nx-egg{position:relative;cursor:pointer;-webkit-tap-highlight-color:transparent}
.nx-egg::after{content:"";position:absolute;left:var(--nx-ring-x,-6px);top:50%;width:28px;height:28px;margin-top:-14px;border-radius:50%;pointer-events:none;opacity:0;
  background:conic-gradient(var(--accent,#ff2bd6) var(--nx-p,0deg),transparent 0);-webkit-mask:radial-gradient(closest-side,transparent 78%,#000 80%);mask:radial-gradient(closest-side,transparent 78%,#000 80%)}
.nx-egg.nx-cooling::after{opacity:.85;animation:nx-cd var(--nx-cd,4000ms) linear forwards}
@property --nx-p{syntax:'<angle>';inherits:false;initial-value:0deg}
@keyframes nx-cd{from{--nx-p:360deg}to{--nx-p:0deg;opacity:.15}}
.nx-egg.nx-nope{animation:nx-nope .35s}
@keyframes nx-nope{20%{transform:translateX(-3px)}40%{transform:translateX(3px)}60%{transform:translateX(-2px)}80%{transform:translateX(2px)}}
.nx-burst{position:fixed;z-index:9999;width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;pointer-events:none;border:2px solid var(--c);box-shadow:0 0 20px var(--c),inset 0 0 14px var(--c);animation:nx-burst .85s cubic-bezier(.16,1,.3,1) forwards}
@keyframes nx-burst{to{transform:scale(22);opacity:0;border-width:.5px}}
@media (prefers-reduced-motion:reduce){.nx-egg.nx-cooling::after{animation:none;opacity:0}.nx-egg.nx-nope{animation:none}}
`;

window.NXEgg = {
  tones: TONES,
  current: () => TONES[idx],
  /* el: das Logo, o: { toast(msg), mapVar:'--cyan', onChange(tone), tintMeta } */
  attach(el, o = {}) {
    opts = o;
    if (!document.getElementById('nx-egg-css')) { const s = document.createElement('style'); s.id = 'nx-egg-css'; s.textContent = css; document.head.appendChild(s); }
    el.classList.add('nx-egg');
    el.setAttribute('title', 'NEXUS');
    el.addEventListener('click', e => click(e, el));
    apply(idx);
    // die Leiste kann nach uns starten: Farbe kurz danach noch einmal setzen
    setTimeout(() => apply(idx), 60); setTimeout(() => apply(idx), 600);
  },
  apply: () => apply(idx)
};
})();
