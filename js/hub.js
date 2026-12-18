/* NEXUS Hub — Anmeldung, Netz-Verwaltung, Editor */
(function () {
'use strict';
const { Auth, Nets, Model, Sync, esc, slug, PALETTE } = NX;
const $ = id => document.getElementById(id);
const ICONS = window.NX_ICONS || {};
const svgI = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICONS[k] || ICONS.core}</svg>`;
const ICON_KEYS = Object.keys(ICONS);

/* ---------- kleine Helfer ---------- */
let toastT = 0;
function toast(msg, bad) { const t = $('toast'); t.textContent = msg; t.classList.toggle('bad', !!bad); t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3200); }
function download(name, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
const fileName = s => (slug(s) || 'netz') + '.nexus.json';
const relTime = t => { const d = (Date.now() - t) / 1000; if (d < 60) return 'gerade eben'; if (d < 3600) return 'vor ' + Math.floor(d / 60) + ' Min.'; if (d < 86400) return 'vor ' + Math.floor(d / 3600) + ' Std.'; const n = Math.floor(d / 86400); return n === 1 ? 'gestern' : 'vor ' + n + ' Tagen'; };
function modal(html, onMount) {
  const m = document.createElement('div'); m.className = 'modal'; m.innerHTML = `<div class="card" role="dialog" aria-modal="true">${html}</div>`;
  const close = () => { m.remove(); document.removeEventListener('keydown', key); };
  const key = e => { if (e.key === 'Escape') close(); };
  m.addEventListener('mousedown', e => { if (e.target === m) close(); });
  document.addEventListener('keydown', key);
  document.body.appendChild(m);
  onMount && onMount(m, close);
  const f = m.querySelector('input,button,textarea,select'); f && f.focus();
  return close;
}
/* peppigminze-Leiste: Hub-Link, Anleitung, Vollbild */
const kit = window.PMKit ? PMKit.mount({ id: 'nexus-hub', name: 'NEXUS', theme: window.NX_THEME, container: $('pmSlot'), plain: true, compact: '(max-width: 640px)',
  mode: () => ($('vEdit').hidden ? 'home' : 'menu'), info: window.NX_INFO_HUB, fullscreen: true,
  buttons: { home: ['info', 'fullscreen'], menu: ['info'], play: [] } }) : null;
const tickClock = () => { $('clock').textContent = 'CH ' + new Date().toLocaleTimeString('de-CH', { hour12: false }); };
tickClock(); setInterval(tickClock, 1000);

/* ---------- Router ---------- */
let me = null;
function route() {
  me = Auth.current();
  ['vAuth', 'vDash', 'vEdit'].forEach(v => $(v).hidden = true);
  $('who').hidden = !me;
  if (!me) { $('vAuth').hidden = false; showAuthBox(authMode()); return; }
  $('whoName').textContent = me.display || me.user;
  const m = location.hash.match(/^#edit=(.+)$/);
  if (m && Nets.get(me.user, decodeURIComponent(m[1]))) { openEditor(decodeURIComponent(m[1])); return; }
  renderDash();
}
addEventListener('hashchange', () => {
  if (Ed.dirty && !confirm('Ungespeicherte Änderungen verwerfen?')) { history.replaceState(null, '', '#edit=' + encodeURIComponent(Ed.net.id)); return; }
  Ed.dirty = false; route();
});
addEventListener('beforeunload', e => { if (Ed.dirty) { e.preventDefault(); e.returnValue = ''; } });
$('bLogout').onclick = () => { if (Ed.dirty && !confirm('Ungespeicherte Änderungen verwerfen?')) return; Ed.dirty = false; logoutAll(); };
let cloudReady = Promise.resolve();
async function logoutAll() {
  const cur = Auth.current();
  if (cur && cur.cloud) {
    await cloudReady;
    if (Cloud) { await Sync.flush(cur.user).catch(() => {}); }
    if (Object.keys(Sync.pending(cur.user)).length && !confirm('Einige Änderungen sind noch nicht in der Cloud (offline?). Trotzdem abmelden? Sie gehen dann verloren.')) return;
    NX.ls.keys('u.' + cur.user + '.').forEach(k => NX.ls.del(k));   // Zwischenspeicher weg (geteilte Geräte)
    if (Cloud) await Cloud.signOut().catch(() => {});
  }
  Auth.logout(); history.replaceState(null, '', location.pathname + location.search); route(); toast('Abgemeldet.');
}

/* ---------- Auth ---------- */
let regMode = false;
function setMode(r) {
  regMode = r; $('tLogin').setAttribute('aria-pressed', !r); $('tReg').setAttribute('aria-pressed', r);
  $('lDisp').hidden = !r; $('aGo').textContent = r ? 'Konto erstellen →' : 'Anmelden →';
  $('aPw').autocomplete = r ? 'new-password' : 'current-password'; $('aErr').textContent = '';
}
$('tLogin').onclick = () => setMode(false);
$('tReg').onclick = () => setMode(true);
$('fAuth').onsubmit = async e => {
  e.preventDefault(); $('aErr').textContent = ''; $('aGo').disabled = true;
  try {
    if (regMode) await Auth.register($('aUser').value, $('aPw').value, $('aDisp').value);
    else await Auth.login($('aUser').value, $('aPw').value);
    $('aPw').value = ''; route();
    toast(regMode ? 'Konto erstellt – willkommen!' : 'Angemeldet.');
  } catch (err) { $('aErr').textContent = err.message || String(err); }
  finally { $('aGo').disabled = false; }
};
if (!Object.keys(Auth.accounts()).length) setMode(true);

/* ---------- peppigminze-Konto (pm-cloud.js / Firebase) ---------- */
let Cloud = null, cloudBusy = false;
const EMU = (['127.0.0.1', 'localhost'].includes(location.hostname) && (new URLSearchParams(location.search).has('emu')))
  ? { auth: 'http://127.0.0.1:9099', host: '127.0.0.1', port: 8089 } : null;   // nur lokale Tests
const authMode = () => { try { return localStorage.getItem('nexus2.authmode') || 'cloud'; } catch (e) { return 'cloud'; } };
function showAuthBox(mode) {
  if (mode === 'cloud' && !window.PMCloud) mode = 'local';
  $('cloudBox').hidden = mode !== 'cloud'; $('localBox').hidden = mode === 'cloud';
  try { localStorage.setItem('nexus2.authmode', mode); } catch (e) {}
  setTimeout(() => (mode === 'cloud' ? $('cEmail') : $('aUser')).focus(), 50);
}
$('toLocal').onclick = () => showAuthBox('local');
$('toCloud').onclick = () => showAuthBox('cloud');
let cReg = false;
function setCMode(r) {
  cReg = r; $('cLoginT').setAttribute('aria-pressed', !r); $('cRegT').setAttribute('aria-pressed', r);
  $('cRegFields').hidden = !r; $('cForgot').hidden = r; $('cGo').textContent = r ? 'Konto erstellen →' : 'Anmelden →';
  $('cPw').autocomplete = r ? 'new-password' : 'current-password'; $('cAErr').textContent = '';
}
$('cLoginT').onclick = () => setCMode(false);
$('cRegT').onclick = () => setCMode(true);
$('cHandle').addEventListener('input', () => { $('cHandle').value = $('cHandle').value.toLowerCase().replace(/[^a-z0-9._-]/g, ''); });
$('fCloud').onsubmit = async e => {
  e.preventDefault(); $('cAErr').textContent = '';
  if (!Cloud) { $('cAErr').textContent = 'Die Cloud ist noch nicht verbunden. Einen Moment …'; return; }
  $('cGo').disabled = true; cloudBusy = true;
  try {
    const u = cReg
      ? await Cloud.signUp($('cEmail').value, $('cPw').value, { handle: $('cHandle').value, displayName: $('cDispN').value || $('cHandle').value })
      : await Cloud.signIn($('cEmail').value, $('cPw').value);
    $('cPw').value = '';
    await finishCloudLogin(u, cReg);
  } catch (err) { $('cAErr').textContent = err.message || String(err); }
  finally { $('cGo').disabled = false; cloudBusy = false; }
};
$('cForgot').onclick = async () => {
  $('cAErr').textContent = '';
  if (!Cloud) return;
  if (!$('cEmail').value.trim()) { $('cAErr').textContent = 'Gib oben deine E-Mail ein, dann schicke ich dir den Link.'; $('cEmail').focus(); return; }
  try { await Cloud.resetPassword($('cEmail').value); toast('Falls es dazu ein Konto gibt, ist ein Link zum Zurücksetzen unterwegs.'); }
  catch (err) { $('cAErr').textContent = err.message; }
};
/* Konten aus GAINFORGE haben noch kein peppigminze-Profil → einmal Benutzernamen wählen */
function askHandle(u) {
  return new Promise((resolve, reject) => {
    let done = false;
    const close = modal(`<div class="lbl">peppigminze-Konto</div><h3>Wähle deinen Benutzernamen</h3>
      <p class="muted small">Dein Konto kennt NEXUS schon (z. B. aus GAINFORGE). Für alle peppigminze-Apps fehlt nur noch ein Benutzername – einmalig.</p>
      <div class="g2" style="margin:14px 0 6px"><label class="f">Benutzername<input class="input" id="hH" maxlength="24" autocapitalize="off" spellcheck="false" placeholder="z.B. silvan"></label>
      <label class="f">Anzeigename<input class="input" id="hD" maxlength="40" placeholder="z.B. Silvan"></label></div>
      <div class="err" id="hErr"></div>
      <div class="row" style="justify-content:flex-end"><button class="btn ghost" data-x>Abbrechen</button><button class="btn primary" id="hGo">Weiter →</button></div>`,
    (m, cl) => {
      const h = m.querySelector('#hH');
      h.value = String(u.email || '').split('@')[0].toLowerCase().replace(/[^a-z0-9._-]/g, '').slice(0, 24);
      h.addEventListener('input', () => { h.value = h.value.toLowerCase().replace(/[^a-z0-9._-]/g, ''); });
      m.querySelector('[data-x]').onclick = () => cl();
      m.querySelector('#hGo').onclick = async () => {
        m.querySelector('#hErr').textContent = '';
        try { const p = await Cloud.claimHandle(h.value, m.querySelector('#hD').value || h.value); done = true; cl(); resolve(p); }
        catch (e) { m.querySelector('#hErr').textContent = e.message; }
      };
    });
    const obs = new MutationObserver(() => { if (!document.querySelector('.modal') && !done) { obs.disconnect(); reject(new Error('cancel')); } });
    obs.observe(document.body, { childList: true });
  });
}
async function finishCloudLogin(u, fresh) {
  let profile = await Cloud.profile();
  if (!profile) {
    try { profile = await askHandle(u); }
    catch (e) { await Cloud.signOut(); $('cAErr').textContent = 'Anmeldung abgebrochen – ohne Benutzernamen geht es nicht.'; return; }
  }
  const admin = await Cloud.isAdmin();
  const user = Auth.startCloud(u, profile, admin);
  await Sync.pull(user);
  if (!Nets.list(user).length) Nets.seed(user);
  history.replaceState(null, '', location.pathname + location.search);
  route();
  toast(fresh ? `Willkommen, ${profile.displayName || profile.handle}!` : 'Angemeldet – Netze sind synchronisiert.');
}
async function initCloud() {
  if (!window.PMCloud) { $('cloudState').textContent = 'nicht verfügbar'; return; }
  try { Cloud = await PMCloud.init({ app: 'nexus', emulator: EMU }); }
  catch (e) { $('cloudState').textContent = 'offline'; $('cAErr').textContent = 'Die Cloud ist nicht erreichbar. Du kannst ohne Konto weiterarbeiten.'; return; }
  $('cloudState').textContent = EMU ? 'Emulator' : 'verbunden';
  Sync.attach(Cloud);
  Cloud.onUser(async u => {
    if (cloudBusy) return;
    const cur = Auth.current();
    if (u && cur && cur.cloud && cur.uid === u.uid) { await Sync.pull(cur.user); if (!Nets.list(cur.user).length) Nets.seed(cur.user); if (!$('vDash').hidden) renderDash(); }
    else if (u && !cur) { cloudBusy = true; try { await finishCloudLogin(u); } finally { cloudBusy = false; } }
    else if (!u && cur && cur.cloud) { NX.ls.keys('u.' + cur.user + '.').forEach(k => NX.ls.del(k)); Auth.logout(); route(); }
  });
}
Sync.on((st, info) => {
  const el = document.getElementById('syncPill'); if (!el) return;
  const t = { synced: 'Cloud synchronisiert', syncing: 'synchronisiere …', pending: 'Änderungen warten', error: 'Sync-Fehler', idle: 'Cloud verbunden', off: 'offline' }[st] || st;
  el.lastChild.textContent = t; el.title = info || ''; el.classList.toggle('err', st === 'error');
  el.style.setProperty('--c', st === 'error' ? '#ff8a1f' : st === 'synced' || st === 'idle' ? '#a8ff1a' : '#00f0ff');
});

/* ---------- Mini-Visualisierung für Karten ---------- */
function miniSvg(net) {
  const W = 400, H = 150, cx = W / 2, cy = H / 2 + 4, pos = { core: [cx, cy] };
  const S = net.sectors.length, out = [];
  net.sectors.forEach((s, i) => { const a = (i / Math.max(1, S)) * Math.PI * 2 - Math.PI / 2; pos['cat-' + s.key] = [cx + Math.cos(a) * 120, cy + Math.sin(a) * 46]; });
  const col = {}; net.sectors.forEach(s => col['cat-' + s.key] = s.color);
  const tops = net.nodes.filter(n => !n.parent);
  net.sectors.forEach(s => {
    const kids = tops.filter(n => n.sector === s.key), [hx, hy] = pos['cat-' + s.key];
    kids.forEach((n, j) => { const a = (j / Math.max(1, kids.length)) * Math.PI * 2 + s.key.length; pos[n.id] = [hx + Math.cos(a) * 32, hy + Math.sin(a) * 18]; col[n.id] = s.color; });
  });
  net.nodes.filter(n => n.parent && pos[n.parent]).forEach((n, j) => { const [px, py] = pos[n.parent]; const a = j * 2.4; pos[n.id] = [px + Math.cos(a) * 13, py + Math.sin(a) * 8]; col[n.id] = col[n.parent]; });
  const line = (a, b, c, o, d) => { if (!pos[a] || !pos[b]) return; out.push(`<line x1="${pos[a][0].toFixed(1)}" y1="${pos[a][1].toFixed(1)}" x2="${pos[b][0].toFixed(1)}" y2="${pos[b][1].toFixed(1)}" stroke="${c}" stroke-opacity="${o}" stroke-width=".8"${d ? ' stroke-dasharray="2 3"' : ''}/>`); };
  net.links.forEach(([a, b]) => line(a, b, '#93a3c8', .25, true));
  net.sectors.forEach(s => line('core', 'cat-' + s.key, s.color, .55));
  tops.forEach(n => line('cat-' + n.sector, n.id, col[n.id], .45));
  net.nodes.filter(n => n.parent).forEach(n => line(n.parent, n.id, col[n.id] || '#ff2bd6', .35));
  const dot = (id, r, c) => { if (!pos[id]) return; const [x, y] = pos[id]; out.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r * 2.6}" fill="${c}" opacity=".12"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${c}"/>`); };
  net.nodes.filter(n => n.parent).forEach(n => dot(n.id, 1.3, col[n.id] || '#ff2bd6'));
  tops.forEach(n => dot(n.id, 2.4, col[n.id]));
  net.sectors.forEach(s => dot('cat-' + s.key, 3.6, s.color));
  dot('core', 5, '#cfeeff');
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${out.join('')}</svg>`;
}

/* ---------- Dashboard ---------- */
function renderDash() {
  $('vDash').hidden = false;
  $('dHello').textContent = 'Hallo, ' + (me.display || me.user);
  const list = Nets.list(me.user), active = Nets.activeId(me.user);
  const tot = list.reduce((a, x) => ({ n: a.n + (x.nodes || 0) + (x.sats || 0), l: a.l + (x.links || 0) }), { n: 0, l: 0 });
  $('stats').innerHTML = `<span class="pill" style="--c:#ff2bd6"><span class="d"></span>${list.length} Netz${list.length === 1 ? '' : 'e'}</span><span class="pill" style="--c:#00f0ff"><span class="d"></span>${tot.n} Knoten</span><span class="pill" style="--c:#a8ff1a"><span class="d"></span>${tot.l} Querverbindungen</span><span class="pill" style="--c:#ff8a1f"><span class="d"></span>@${esc(me.cloud ? me.handle : me.user)}</span>${me.cloud ? '<span class="pill syncpill" id="syncPill" style="--c:#00f0ff"><span class="d"></span><span>Cloud</span></span>' : ''}`;
  if (me.cloud) Sync._set(Sync.state, Sync.info);
  $('accKind').textContent = me.cloud ? 'peppigminze-Konto' : 'Nur dieses Gerät';
  $('accKind').style.setProperty('--c', me.cloud ? '#00f0ff' : '#ff8a1f');
  $('accInfo').textContent = me.cloud ? `@${me.handle} · ${me.email}${me.admin ? ' · Admin' : ''}` : `@${me.user} · liegt nur in diesem Browser`;
  $('bTakeLocal').hidden = !(me.cloud && Object.keys(Auth.accounts()).length);
  const TONES = ['#ff2bd6', '#00f0ff', '#a8ff1a', '#ff8a1f', '#9d5cff'];
  $('netGrid').innerHTML = list.map((x, ix) => {
    const net = Nets.get(me.user, x.id); if (!net) return '';
    const isA = x.id === active;
    const tone = TONES[ix % TONES.length];
    return `<article class="card hover net${isA ? ' active' : ''}" data-id="${esc(x.id)}" style="--c:${tone}">
      <div class="stripe"></div>
      <div class="vis">${miniSvg(net)}<div class="badges">${isA ? '<span class="badge" style="--c:#a8ff1a"><span class="d"></span>Aktiv</span>' : '<span></span>'}<span class="badge plain">${net.sectors.length} Sektoren</span></div></div>
      <div class="body"><h3>${esc(net.name)}</h3><p>${esc(net.description || net.root.desc || 'Noch keine Beschreibung.')}</p>
        <div class="meta"><span class="tag"><i style="--c:#00f0ff"></i>${x.nodes} Projekte</span><span class="tag"><i style="--c:#9d5cff"></i>${x.sats} Satelliten</span><span class="tag"><i style="--c:#ff8a1f"></i>${x.links} Links</span></div></div>
      <div class="foot2"><span class="mono faint small">${relTime(x.updated)}</span>
        <div class="tools">
          <button class="btn icon sm ghost tone violet" data-a="edit" title="Bearbeiten" aria-label="${esc(net.name)} bearbeiten">${svgI('tools')}</button>
          <button class="btn icon sm ghost tone cyan" data-a="export" title="Exportieren" aria-label="${esc(net.name)} exportieren"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M12 3v12M7 10l5 5 5-5M4 20h16"/></svg></button>
          <button class="btn icon sm ghost tone lime" data-a="dup" title="Duplizieren" aria-label="${esc(net.name)} duplizieren"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg></button>
          <button class="btn icon sm ghost tone orange" data-a="del" title="Löschen" aria-label="${esc(net.name)} löschen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg></button>
          <a class="btn sm primary mono" style="--c:${tone}" href="map.html?net=${encodeURIComponent(x.id)}" data-a="open">▶ Öffnen</a>
        </div></div>
    </article>`;
  }).join('') + `<button class="card newcard" id="bNew2"><div><div class="plus">＋</div><b>Neues Netz</b><span class="small">Leer, Starter oder Vorlage</span></div></button>`;
  $('bNew2').onclick = newNetDialog;
  $('cDisp').value = me.display || me.user;
}
$('netGrid').addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const id = b.closest('.net').dataset.id, net = Nets.get(me.user, id);
  const a = b.dataset.a;
  if (a === 'open') { Nets.setActive(me.user, id); return; }
  if (a === 'edit') location.hash = 'edit=' + encodeURIComponent(id);
  if (a === 'export') { download(fileName(net.name), Nets.exportData(me.user, id)); toast('Exportiert: ' + net.name); }
  if (a === 'dup') { const c = JSON.parse(JSON.stringify(net)); c.name = net.name + ' (Kopie)'; Nets.create(me.user, c); renderDash(); toast('Dupliziert.'); }
  if (a === 'del') {
    if (!confirm(`„${net.name}“ wirklich löschen? Das lässt sich nicht rückgängig machen (vorher exportieren, falls du es behalten willst).`)) return;
    Nets.remove(me.user, id); if (!Nets.list(me.user).length) Nets.seed(me.user); renderDash(); toast('Gelöscht.');
  }
});

/* ---------- Neues Netz ---------- */
$('bNew').onclick = newNetDialog;
function newNetDialog() {
  const owner = Auth.isOwner(me.user) && window.NX_TEMPLATES && window.NX_TEMPLATES['claude-chat'];
  const opts = [
    ['starter', 'Starter', 'Zwei Sektoren, ein paar Beispiel-Knoten – zum schnellen Loslegen.', 'bolt', '#00f0ff'],
    ['empty', 'Leer', 'Nur der Kern. Du baust alles selbst.', 'core', '#a8ff1a'],
    ...(owner ? [['claude-chat', 'Claude-Chat-Netz', 'Dein Projekt-Graph aus dem Claude-Chat als frische Kopie.', 'chat', '#ff2bd6']] : [])
  ];
  let pick = 'starter';
  modal(`<div class="lbl">Netz</div><h3>Neues Netz</h3><p class="muted small">Gib ihm einen Namen und wähle, womit du startest.</p>
    <label class="f" style="margin-top:14px">Name<input class="input" id="nName" maxlength="60" value="Mein Netz"></label>
    <div class="tpl">${opts.map(o => `<button type="button" data-t="${o[0]}" style="--c:${o[4]}" aria-pressed="${o[0] === pick}"><i>${svgI(o[3])}</i><div><b>${o[1]}</b><span>${o[2]}</span></div></button>`).join('')}</div>
    <div class="row" style="justify-content:flex-end"><button class="btn ghost" data-x>Abbrechen</button><button class="btn primary" id="nGo">Erstellen →</button></div>`,
  (m, close) => {
    m.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { pick = b.dataset.t; m.querySelectorAll('[data-t]').forEach(x => x.setAttribute('aria-pressed', x === b)); if (pick === 'claude-chat') m.querySelector('#nName').value = 'Claude-Chat-Netz'; });
    m.querySelector('[data-x]').onclick = close;
    m.querySelector('#nName').select();
    m.querySelector('#nGo').onclick = () => {
      const root = (me.display || me.user).toUpperCase().slice(0, 20);
      const base = pick === 'empty' ? Model.empty('', root) : pick === 'claude-chat' ? Model.normalize(window.NX_TEMPLATES['claude-chat']).net : Model.starter(root);
      base.name = m.querySelector('#nName').value.trim() || 'Mein Netz';
      const n = Nets.create(me.user, base); close();
      location.hash = 'edit=' + encodeURIComponent(n.id);
    };
  });
}

/* ---------- Import ---------- */
$('bImport').onclick = () => modal(`<div class="lbl">Netz</div><h3>Netz importieren</h3><p class="muted small">Eine <span class="mono">.nexus.json</span>-Datei (Export aus NEXUS) oder JSON einfügen. Auch eine Konto-Sicherung mit mehreren Netzen geht.</p>
  <div class="drop" id="iDrop" tabindex="0" style="margin:14px 0"><b>Datei hierher ziehen</b><span>oder klicken zum Auswählen</span></div>
  <label class="f">…oder JSON einfügen<textarea class="input code" id="iTa" style="min-height:140px" spellcheck="false" placeholder='{ "format": "nexus-net", ... }'></textarea></label>
  <div class="err" id="iErr"></div>
  <div class="row" style="justify-content:flex-end"><button class="btn ghost" data-x>Abbrechen</button><button class="btn primary" id="iGo">Importieren</button></div>`,
(m, close) => {
  const drop = m.querySelector('#iDrop'), fi = $('fileImport');
  const run = txt => { try { const n = importText(txt); close(); renderDash(); if (n === 1 && lastImported) location.hash = 'edit=' + encodeURIComponent(lastImported); } catch (e) { m.querySelector('#iErr').textContent = e.message; } };
  drop.onclick = () => { fi.value = ''; fi.click(); };
  drop.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); drop.click(); } };
  fi.onchange = () => { const f = fi.files[0]; if (f) f.text().then(run); };
  ['dragenter', 'dragover'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', e => { const f = e.dataTransfer.files[0]; if (f) f.text().then(run); });
  m.querySelector('[data-x]').onclick = close;
  m.querySelector('#iGo').onclick = () => run(m.querySelector('#iTa').value);
});
let lastImported = null;
function importText(txt) {
  let data; try { data = JSON.parse(txt); } catch (e) { throw new Error('Das ist kein gültiges JSON.'); }
  const arr = data && data.format === 'nexus-backup' && Array.isArray(data.nets) ? data.nets : Array.isArray(data) ? data : [data];
  if (!arr.length) throw new Error('Keine Netze gefunden.');
  const warn = []; let n = 0;
  arr.forEach(d => { const r = Nets.importData(me.user, d); lastImported = r.net.id; n++; warn.push(...r.warnings); });
  toast(`${n} Netz${n === 1 ? '' : 'e'} importiert${warn.length ? ' · ' + warn.length + ' Hinweis(e): ' + warn[0] : ''}`, false);
  return n;
}

/* ---------- Konto ---------- */
$('cDisp').addEventListener('change', async () => {
  $('cErr').textContent = '';
  try {
    if (me.cloud) { if (!Cloud) throw new Error('Cloud nicht verbunden.'); await Cloud.setDisplayName($('cDisp').value); Auth.updateCloud({ display: $('cDisp').value.trim() || me.handle }); }
    else Auth.setDisplay($('cDisp').value);
    me = Auth.current(); $('whoName').textContent = me.display; renderDash(); toast('Anzeigename gespeichert.');
  } catch (e) { $('cErr').textContent = e.message; }
});
$('bPw').onclick = async () => {
  $('cErr').textContent = '';
  try {
    if (me.cloud) { if (!Cloud) throw new Error('Cloud nicht verbunden.'); if ($('cNew').value.length < 6) throw new Error('Neues Passwort: mindestens 6 Zeichen.'); await Cloud.changePassword($('cOld').value, $('cNew').value); }
    else await Auth.changePassword($('cOld').value, $('cNew').value);
    $('cOld').value = $('cNew').value = ''; toast('Passwort geändert' + (me.cloud ? ' – gilt für alle peppigminze-Apps.' : '.'));
  } catch (e) { $('cErr').textContent = e.message; }
};
/* Netze aus einem lokalen Konto ins peppigminze-Konto übernehmen */
$('bTakeLocal').onclick = () => modal(`<div class="lbl">Übernehmen</div><h3>Netze aus lokalem Konto</h3>
  <p class="muted small">Melde dich mit dem lokalen Konto an, das du vorher auf diesem Gerät benutzt hast. Seine Netze werden als Kopie in dein peppigminze-Konto übernommen.</p>
  <div class="g2" style="margin:14px 0 6px"><label class="f">Lokaler Benutzername<input class="input" id="lU" autocapitalize="off" spellcheck="false" list="lUList"><datalist id="lUList">${Object.keys(Auth.accounts()).map(k => `<option value="${esc(k)}">`).join('')}</datalist></label>
  <label class="f">Passwort<input class="input" id="lP" type="password" autocomplete="off"></label></div>
  <div class="err" id="lErr"></div>
  <div class="row" style="justify-content:flex-end"><button class="btn ghost" data-x>Abbrechen</button><button class="btn primary" id="lGo">Übernehmen →</button></div>`,
(m, close) => {
  m.querySelector('[data-x]').onclick = close;
  m.querySelector('#lGo').onclick = async () => {
    try {
      const lu = await Auth.verifyLocal(m.querySelector('#lU').value, m.querySelector('#lP').value);
      const list = Nets.list(lu); let n = 0;
      list.forEach(x => { const net = Nets.get(lu, x.id); if (net) { Nets.importData(me.user, net); n++; } });
      close(); renderDash(); toast(n ? `${n} Netz${n === 1 ? '' : 'e'} übernommen – wird in die Cloud geladen.` : 'Das lokale Konto hat keine Netze.');
    } catch (e) { m.querySelector('#lErr').textContent = e.message; }
  };
});
$('bBackup').onclick = () => { download('nexus-' + me.user + '-backup.json', { format: 'nexus-backup', version: 1, user: me.user, at: new Date().toISOString(), nets: Nets.list(me.user).map(x => Nets.exportData(me.user, x.id)).filter(Boolean) }); toast('Sicherung heruntergeladen.'); };
$('bDelAcc').onclick = () => {
  if (me.cloud) return deleteCloudAccount();
  const v = prompt(`Konto „${me.user}“ und alle seine Netze in diesem Browser löschen?\nZum Bestätigen den Benutzernamen eintippen:`);
  if (v !== me.user) { if (v !== null) toast('Abgebrochen – Name stimmte nicht.', true); return; }
  Auth.deleteAccount(); location.hash = ''; route(); toast('Konto gelöscht.');
};

function deleteCloudAccount() {
  modal(`<div class="lbl" style="color:#ff8a1f">Konto löschen</div><h3>peppigminze-Konto löschen?</h3>
    <p class="muted small">Gelöscht werden deine NEXUS-Netze in der Cloud, dein Profil, der Benutzername <b>@${esc(me.handle)}</b> und die Anmeldung selbst.
    <b>Achtung:</b> Das Konto gilt für alle peppigminze-Apps – auch in GAINFORGE und SILVAN.OS kannst du dich danach nicht mehr anmelden. Deren Daten löschst du vorher dort.
    Exportiere deine Netze, wenn du sie behalten willst.</p>
    <label class="f" style="margin:14px 0 6px">Passwort zur Bestätigung<input class="input" id="dP" type="password" autocomplete="current-password"></label>
    <div class="err" id="dErr"></div>
    <div class="row" style="justify-content:flex-end"><button class="btn ghost" data-x>Abbrechen</button><button class="btn danger" id="dGo">Endgültig löschen</button></div>`,
  (m, close) => {
    m.querySelector('[data-x]').onclick = close;
    m.querySelector('#dGo').onclick = async () => {
      const b = m.querySelector('#dGo'); b.disabled = true;
      try {
        if (!Cloud) throw new Error('Cloud nicht verbunden.');
        cloudBusy = true;
        await Cloud.deleteAccount(m.querySelector('#dP').value, ['nets']);
        NX.ls.keys('u.' + me.user + '.').forEach(k => NX.ls.del(k));
        Auth.logout(); close(); route(); toast('Konto gelöscht.');
      } catch (e) { m.querySelector('#dErr').textContent = e.message; b.disabled = false; }
      finally { cloudBusy = false; }
    };
  });
}

/* =====================================================================
   EDITOR
   ===================================================================== */
const Ed = { net: null, dirty: false, mode: 'form', open: new Set() };
function openEditor(id) {
  Ed.net = JSON.parse(JSON.stringify(Nets.get(me.user, id)));
  Ed.dirty = false; Ed.open = new Set(); Ed.linkFrom = ''; setEdMode('form');
  $('vEdit').hidden = false; renderEditor();
}
function markDirty() { Ed.dirty = true; updDirty(); }
function updDirty() { const d = document.querySelector('.dirty'); if (d) d.hidden = !Ed.dirty; const s = Model.stats(Ed.net); $('eStats').textContent = `${s.sectors} Sektoren · ${s.nodes} Projekte · ${s.sats} Satelliten · ${s.links} Querverbindungen`; $('eTitle').textContent = Ed.net.name || 'Ohne Namen'; }
document.querySelector('#vEdit .back').onclick = e => { e.preventDefault(); location.hash = ''; };

function setEdMode(m) {
  if (m === 'form' && Ed.mode === 'json' && $('eJsonTa').value && Ed._jsonEdited) { if (!applyJson()) return; }
  Ed.mode = m; $('eForm').hidden = m !== 'form'; $('eJson').hidden = m !== 'json';
  document.querySelectorAll('#eMode button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m));
  if (m === 'json') { $('eJsonTa').value = JSON.stringify(Ed.net, null, 2); Ed._jsonEdited = false; $('eJsonErr').textContent = ''; }
  else renderEditor();
}
document.querySelectorAll('#eMode button').forEach(b => b.onclick = () => setEdMode(b.dataset.m));
$('eJsonTa').addEventListener('input', () => { Ed._jsonEdited = true; markDirty(); });
function applyJson() {
  try { const raw = JSON.parse($('eJsonTa').value); const { net, warnings } = Model.normalize(raw); net.id = Ed.net.id; net.created = Ed.net.created; Ed.net = net; Ed._jsonEdited = false; markDirty();
    $('eJsonErr').textContent = ''; toast('JSON übernommen' + (warnings.length ? ' · ' + warnings[0] : '.')); return true; }
  catch (e) { $('eJsonErr').textContent = e.message; return false; }
}
$('eJsonApply').onclick = () => { if (applyJson()) setEdMode('form'); };

function save() {
  if (Ed.mode === 'json' && Ed._jsonEdited && !applyJson()) return false;
  const { net, warnings } = Model.normalize(Ed.net);
  net.id = Ed.net.id; net.created = Ed.net.created;
  if (!net.name.trim()) net.name = 'Ohne Namen';
  try { Nets.save(me.user, net); } catch (e) { toast(e.message, true); return false; }
  Ed.net = JSON.parse(JSON.stringify(net)); Ed.dirty = false; updDirty();
  toast('Gespeichert' + (warnings.length ? ' · ' + warnings.join(' ') : '.'));
  return true;
}
$('eSave').onclick = () => { if (save() && Ed.mode === 'form') renderEditor(); };
$('eOpen').onclick = () => { if (save()) { Nets.setActive(me.user, Ed.net.id); location.href = 'map.html?net=' + encodeURIComponent(Ed.net.id); } };
document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key === 's' && !$('vEdit').hidden) { e.preventDefault(); $('eSave').click(); } });

/* ---- Formular-Rendering ---- */
const fld = (label, t, i, f, v, opt = {}) => {
  const attrs = `data-t="${t}" data-i="${esc(i)}" data-f="${f}"`;
  const tag = opt.area ? `<textarea class="input" ${attrs} rows="3" maxlength="${opt.max || 1200}" placeholder="${esc(opt.ph || '')}">${esc(v)}</textarea>`
    : `<input class="input sm" ${attrs} value="${esc(v)}" maxlength="${opt.max || 80}" placeholder="${esc(opt.ph || '')}"${opt.type ? ` type="${opt.type}"` : ''}>`;
  return `<label class="f${opt.full ? ' full' : ''}">${label}${tag}</label>`;
};
const iconPick = (t, i, cur, c) => `<div class="f full"><span>Icon</span><div class="iconpick" style="--c:${esc(c || '#ff2bd6')}">${ICON_KEYS.map(k => `<button type="button" data-ic="${k}" data-t="${t}" data-i="${esc(i)}" aria-pressed="${k === cur}" title="${k}">${svgI(k)}</button>`).join('')}</div></div>`;
const chev = '<span class="chev">›</span>';
function nodeOptions(selected, withRoot = true) {
  const n = Ed.net; const o = [];
  if (withRoot) o.push(`<option value="core"${selected === 'core' ? ' selected' : ''}>◉ ${esc(n.root.name)} (Kern)</option>`);
  n.sectors.forEach(s => {
    o.push(`<optgroup label="${esc(s.name)}"><option value="cat-${esc(s.key)}"${selected === 'cat-' + s.key ? ' selected' : ''}>■ ${esc(s.name)} (Sektor)</option>`);
    n.nodes.filter(x => !x.parent && x.sector === s.key).forEach(x => {
      o.push(`<option value="${esc(x.id)}"${selected === x.id ? ' selected' : ''}>${esc(x.name)}</option>`);
      n.nodes.filter(y => y.parent === x.id).forEach(y => o.push(`<option value="${esc(y.id)}"${selected === y.id ? ' selected' : ''}>  · ${esc(y.name)}</option>`));
    });
    o.push('</optgroup>');
  });
  return o.join('');
}
/* Felder eines Elements: erst beim Aufklappen gebaut (grosse Netze bleiben leicht) */
function secBody(s) {
  return `<div class="g4">${fld('Name', 'sector', s.key, 'name', s.name, { max: 30 })}${fld('Status', 'sector', s.key, 'status', s.status, { max: 24, ph: 'AKTIV' })}${fld('Untertitel', 'sector', s.key, 'sub', s.sub, { max: 60, ph: 'Sektor · …' })}
          <label class="f">Farbe<input class="input sm" type="color" data-t="sector" data-i="${esc(s.key)}" data-f="color" value="${esc(s.color)}"></label></div>
        ${fld('Beschreibung', 'sector', s.key, 'desc', s.desc, { area: 1, full: 1 })}
        ${fld('Tags (mit Komma getrennt)', 'sector', s.key, 'tags', (s.tags || []).join(', '), { max: 300, full: 1 })}
        ${iconPick('sector', s.key, s.icon, s.color)}
        <div class="row"><button class="btn sm tone cyan" data-act="addNode" data-i="${esc(s.key)}">＋ Projekt in diesem Sektor</button><span class="sp" style="flex:1"></span>
          <button class="btn sm danger" data-act="delSector" data-i="${esc(s.key)}">Sektor löschen</button></div>`;
}
function nodeBody(x) {
  const n = Ed.net, s = n.sectors.find(z => z.key === x.sector) || {};
  return `<div class="g3">${fld('Name', 'node', x.id, 'name', x.name, { max: 30 })}${fld('Untertitel', 'node', x.id, 'sub', x.sub, { max: 60 })}${fld('Status', 'node', x.id, 'status', x.status, { max: 24, ph: 'IN ARBEIT' })}</div>
        <div class="g2"><label class="f">Sektor<select class="input sm" data-t="node" data-i="${esc(x.id)}" data-f="sector">${n.sectors.map(z => `<option value="${esc(z.key)}"${z.key === x.sector ? ' selected' : ''}>${esc(z.name)}</option>`).join('')}</select></label>
          ${fld('GitHub-Repo (optional, für Live-Commits)', 'node', x.id, 'repo', x.repo || '', { max: 100, ph: 'repo-name' })}</div>
        ${fld('Beschreibung', 'node', x.id, 'desc', x.desc, { area: 1, full: 1 })}
        ${fld('Tags (mit Komma getrennt)', 'node', x.id, 'tags', (x.tags || []).join(', '), { max: 300, full: 1 })}
        ${iconPick('node', x.id, x.icon, s.color)}
        <div class="row"><button class="btn sm tone violet" data-act="addSat" data-i="${esc(x.id)}">＋ Satellit</button><button class="btn sm tone lime" data-act="addLink" data-i="${esc(x.id)}">＋ Verbindung</button><span style="flex:1"></span><button class="btn sm danger" data-act="delNode" data-i="${esc(x.id)}">Löschen</button></div>`;
}
function satBody(y) {
  const tops = Ed.net.nodes.filter(x => !x.parent);
  return `<div class="g3">${fld('Name', 'node', y.id, 'name', y.name, { max: 30 })}${fld('Untertitel', 'node', y.id, 'sub', y.sub, { max: 60 })}
            <label class="f">Hängt an<select class="input sm" data-t="node" data-i="${esc(y.id)}" data-f="parent">${tops.map(z => `<option value="${esc(z.id)}"${z.id === y.parent ? ' selected' : ''}>${esc(z.name)}</option>`).join('')}</select></label></div>
          ${fld('Beschreibung', 'node', y.id, 'desc', y.desc, { area: 1, full: 1 })}
          ${fld('Tags (mit Komma getrennt)', 'node', y.id, 'tags', (y.tags || []).join(', '), { max: 300, full: 1 })}
          <div class="row"><button class="btn sm tone lime" data-act="addLink" data-i="${esc(y.id)}">＋ Verbindung</button><span style="flex:1"></span><button class="btn sm danger" data-act="delNode" data-i="${esc(y.id)}">Löschen</button></div>`;
}
function fillBody(d) {
  const box = d.querySelector(':scope > .in'); if (!box || box.childElementCount) return;
  const [k, id] = [d.dataset.oid.slice(0, 1), d.dataset.oid.slice(2)];
  if (k === 's') { const o = findS(id); if (o) box.innerHTML = secBody(o); }
  else { const o = findN(id); if (o) box.innerHTML = o.parent ? satBody(o) : nodeBody(o); }
}
function renderEditor() {
  const n = Ed.net, open = id => Ed.open.has(id) ? ' open' : '';
  const tops = n.nodes.filter(x => !x.parent);
  const secHtml = n.sectors.map(s => `
    <details class="item" data-oid="s:${esc(s.key)}"${open('s:' + s.key)}><summary><span class="sw" style="color:${esc(s.color)}"></span><span class="nm" data-lbl="sector:${esc(s.key)}">${esc(s.name)}</span><span class="sb">${tops.filter(x => x.sector === s.key).length} Projekte · ${esc(s.status || '')}</span>${chev}</summary>
      <div class="in">${Ed.open.has('s:' + s.key) ? secBody(s) : ''}</div></details>`).join('') || '<div class="empty">Noch keine Sektoren. Sektoren sind die grossen Bereiche rund um deinen Kern (z.B. Gaming, Schule, Arbeit).</div>';

  const nodeItem = x => {
    const sats = n.nodes.filter(y => y.parent === x.id), s = n.sectors.find(z => z.key === x.sector) || {};
    return `<details class="item" data-oid="n:${esc(x.id)}"${open('n:' + x.id)}><summary><span class="sw" style="color:${esc(s.color || '#ff2bd6')}"></span><span class="nm" data-lbl="node:${esc(x.id)}">${esc(x.name)}</span><span class="sb">${esc(x.sub || '')}${sats.length ? ' · ' + sats.length + ' Satelliten' : ''}</span>${chev}</summary>
      <div class="in">${Ed.open.has('n:' + x.id) ? nodeBody(x) : ''}</div></details>` + sats.map(y => `
      <details class="item sat" data-oid="n:${esc(y.id)}"${open('n:' + y.id)}><summary><span class="sw" style="color:${esc(s.color || '#ff2bd6')};width:8px;height:8px"></span><span class="nm" data-lbl="node:${esc(y.id)}">${esc(y.name)}</span><span class="sb">${esc(y.sub || '')}</span>${chev}</summary>
        <div class="in">${Ed.open.has('n:' + y.id) ? satBody(y) : ''}</div></details>`).join('');
  };
  const nodesHtml = n.sectors.map(s => {
    const list = tops.filter(x => x.sector === s.key);
    return `<div class="sechead" style="color:${esc(s.color)}">${esc(s.name)}</div>${list.map(nodeItem).join('') || '<div class="empty">Noch keine Projekte in diesem Sektor.</div>'}
      <button class="btn xs tone" data-act="addNode" data-i="${esc(s.key)}" style="margin:2px 0 6px;--c:${esc(s.color)}">＋ Projekt in ${esc(s.name)}</button>`;
  }).join('') || '<div class="empty">Leg zuerst einen Sektor an – Projekte gehören immer zu einem Sektor.</div>';

  const label = id => { if (id === 'core') return { t: n.root.name, c: '#cfeeff' }; if (id.startsWith('cat-')) { const z = findS(id.slice(4)); return z ? { t: z.name, c: z.color } : { t: id, c: '#93a3c8' }; }
    const x = findN(id); if (!x) return { t: id, c: '#93a3c8' }; const sec = findS(x.sector || (findN(x.parent) || {}).sector) || {}; return { t: x.name, c: sec.color || '#93a3c8' }; };
  const chip = id => { const l = label(id); return `<span class="lnode"><i style="--c:${esc(l.c)}"></i>${esc(l.t)}</span>`; };
  const opts = nodeOptions(Ed.linkFrom || '');
  const linksHtml = `<div class="ladd"><select class="input sm" id="lFrom" aria-label="Von">${opts}</select><span class="x">⟷</span><select class="input sm" id="lTo" aria-label="Nach">${nodeOptions('')}</select><button class="btn sm tone lime" data-act="addLink2">＋ Verbinden</button></div>`
    + (n.links.map(([a, b], i) => `<div class="lrow">${chip(a)}<span class="x">⟷</span>${chip(b)}<button class="btn icon sm ghost tone orange" data-act="delLink" data-i="${i}" aria-label="Verbindung löschen">✕</button></div>`).join('')
    || '<div class="empty">Querverbindungen verknüpfen Knoten über Sektoren hinweg – sie machen das Netz lebendig.</div>');

  $('eForm').innerHTML = `
    <div class="card esec" style="--c:#ff2bd6"><h2>Netz</h2>
      <div class="g2">${fld('Name des Netzes', 'net', '', 'name', n.name, { max: 60 })}${fld('GitHub-Benutzer (optional)', 'net', '', 'ghuser', n.github.user || '', { max: 40, ph: 'z.B. peppigminze' })}</div>
      ${fld('Beschreibung', 'net', '', 'description', n.description, { area: 1, full: 1, max: 400 })}
      <div class="sechead" style="color:#cfeeff">Kern (Mittelpunkt)</div>
      <div class="g3">${fld('Name', 'root', '', 'name', n.root.name, { max: 24 })}${fld('Untertitel', 'root', '', 'sub', n.root.sub, { max: 60 })}${fld('Status', 'root', '', 'status', n.root.status, { max: 24 })}</div>
      ${fld('Beschreibung', 'root', '', 'desc', n.root.desc, { area: 1, full: 1, max: 800 })}
      ${fld('Tags (mit Komma getrennt)', 'root', '', 'tags', (n.root.tags || []).join(', '), { max: 300, full: 1 })}
    </div>
    <div class="card esec" style="--c:#9d5cff"><h2>Sektoren <small>${n.sectors.length}/12</small></h2>${secHtml}
      <button class="btn sm tone violet" data-act="addSector"${n.sectors.length >= 12 ? ' disabled' : ''}>＋ Sektor</button></div>
    <div class="card esec" style="--c:#00f0ff"><h2>Projekte &amp; Satelliten <small>${tops.length} + ${n.nodes.length - tops.length}</small></h2>${nodesHtml}</div>
    <div class="card esec" style="--c:#a8ff1a"><h2>Querverbindungen <small>${n.links.length}</small></h2><div class="links">${linksHtml}</div>
</div>
    <div class="sticky"><span class="dirty" hidden>● ungespeichert</span><button class="btn tone lime" data-act="save">Speichern</button><button class="btn primary" data-act="saveOpen">Speichern &amp; öffnen →</button></div>`;
  updDirty();
}

/* ---- Eingaben ---- */
const findS = k => Ed.net.sectors.find(s => s.key === k);
const findN = id => Ed.net.nodes.find(x => x.id === id);
$('eForm').addEventListener('input', e => {
  const el = e.target, t = el.dataset.t, i = el.dataset.i, f = el.dataset.f; if (!t || !f) return;
  let v = el.value; const n = Ed.net;
  if (f === 'tags') v = v.split(',').map(x => x.trim()).filter(Boolean);
  if (t === 'net') { if (f === 'ghuser') n.github.user = v.replace(/[^A-Za-z0-9-]/g, ''); else n[f] = v; }
  else if (t === 'root') n.root[f] = v;
  else if (t === 'sector') { const s = findS(i); if (s) s[f] = v; if (f === 'color') el.closest('details').querySelector('.sw').style.color = v; }
  else if (t === 'node') { const x = findN(i); if (x) x[f] = v; }
  if (f === 'name') { const l = document.querySelector(`[data-lbl="${t}:${CSS.escape(i)}"]`); if (l) l.textContent = v; }
  markDirty();
});
$('eForm').addEventListener('change', e => {
  const f = e.target.dataset.f;
  if (f === 'sector' || f === 'parent' || f === 'color') { remember(); renderEditor(); }
});
$('eForm').addEventListener('toggle', e => { const d = e.target; if (d.dataset && d.dataset.oid) { if (d.open) { Ed.open.add(d.dataset.oid); fillBody(d); } else Ed.open.delete(d.dataset.oid); } }, true);
function remember() { document.querySelectorAll('#eForm details[open]').forEach(d => Ed.open.add(d.dataset.oid)); }
function uniqueId(base) { let id = slug(base) || 'knoten'; if (id.startsWith('cat-') || id === 'core') id = 'n-' + id; const ids = new Set(Ed.net.nodes.map(x => x.id)); let k = id, j = 2; while (ids.has(k)) k = id + '-' + j++; return k; }
function uniqueKey(base) { const id = slug(base) || 'sektor'; const ks = new Set(Ed.net.sectors.map(s => s.key)); let k = id, j = 2; while (ks.has(k)) k = id + '-' + j++; return k; }

$('eForm').addEventListener('click', e => {
  const ic = e.target.closest('[data-ic]');
  if (ic) { const o = ic.dataset.t === 'sector' ? findS(ic.dataset.i) : findN(ic.dataset.i); if (o) { o.icon = ic.dataset.ic; ic.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === ic)); markDirty(); } return; }
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act, i = b.dataset.i, n = Ed.net;
  remember();
  if (a === 'save') { if (save()) renderEditor(); return; }
  if (a === 'saveOpen') { $('eOpen').click(); return; }
  if (a === 'addSector') {
    const name = 'Sektor ' + (n.sectors.length + 1), key = uniqueKey(name);
    n.sectors.push({ key, name, color: PALETTE[n.sectors.length % PALETTE.length], icon: 'star', sub: 'Sektor', status: 'AKTIV', desc: '', tags: [] });
    Ed.open.add('s:' + key);
  }
  if (a === 'delSector') {
    const s = findS(i), kids = n.nodes.filter(x => x.sector === i);
    if (kids.length && !confirm(`Sektor „${s.name}“ mit ${kids.length} Projekt(en) und deren Satelliten löschen?`)) return;
    const gone = new Set(['cat-' + i, ...kids.map(x => x.id), ...n.nodes.filter(x => kids.some(k => k.id === x.parent)).map(x => x.id)]);
    n.sectors = n.sectors.filter(z => z.key !== i); n.nodes = n.nodes.filter(x => !gone.has(x.id)); n.links = n.links.filter(l => !gone.has(l[0]) && !gone.has(l[1]));
  }
  if (a === 'addNode') { const id = uniqueId('projekt'); n.nodes.push({ id, sector: i, name: 'NEUES PROJEKT', sub: '', status: 'IN ARBEIT', icon: 'star', desc: '', tags: [], repo: '' }); Ed.open.add('n:' + id); }
  if (a === 'addSat') { const id = uniqueId('satellit'); n.nodes.push({ id, parent: i, name: 'SATELLIT', sub: '', status: '', desc: '', tags: [] }); Ed.open.add('n:' + id); }
  if (a === 'delNode') {
    const x = findN(i), sats = n.nodes.filter(y => y.parent === i);
    if (sats.length && !confirm(`„${x.name}“ und ${sats.length} Satellit(en) löschen?`)) return;
    const gone = new Set([i, ...sats.map(y => y.id)]);
    n.nodes = n.nodes.filter(y => !gone.has(y.id)); n.links = n.links.filter(l => !gone.has(l[0]) && !gone.has(l[1]));
  }
  if (a === 'addLink') { Ed.linkFrom = i; renderEditor(); const f = $('lFrom'); f.closest('.esec').scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(() => $('lTo').focus(), 350); return; }
  if (a === 'addLink2') {
    const x = $('lFrom').value, y = $('lTo').value;
    if (x === y) { toast('Wähle zwei verschiedene Knoten.', true); return; }
    if (n.links.some(([p, q]) => (p === x && q === y) || (p === y && q === x))) { toast('Diese Verbindung gibt es schon.', true); return; }
    n.links.push([x, y]); Ed.linkFrom = x; toast('Verbunden.');
  }
  if (a === 'delLink') n.links.splice(+i, 1);
  markDirty(); renderEditor();
});

if (window.NXEgg) NXEgg.attach($('brand'), { toast: m => toast(m) });
const wantLogout = location.hash === '#logout';
if (wantLogout) history.replaceState(null, '', location.pathname + location.search);
route();
cloudReady = initCloud();
if (wantLogout) cloudReady.then(logoutAll);
})();
